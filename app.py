from flask import Flask, render_template, request, jsonify
import os
import json
import hashlib

# psycopg2 is only needed for cloud sync (Neon). Keep it optional so the app
# still runs locally without a database configured.
try:
    import psycopg2
except ImportError:  # pragma: no cover
    psycopg2 = None

# Absolute folders so Flask finds them regardless of the working directory
# (important on Vercel's serverless runtime). Static assets live under
# templates/ so the existing Vercel `includeFiles: templates/**` ships them.
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, 'templates'),
    static_folder=os.path.join(BASE_DIR, 'templates', 'static'),
    static_url_path='/static',
)

# Neon / Postgres connection string (set in Vercel env vars). Use the *pooled*
# connection string from Neon for serverless.
DATABASE_URL = os.environ.get('DATABASE_URL')

# Bump to bust browser caches of the static assets after a deploy.
ASSET_VERSION = '2.1.0'

# What can be synced, and the table each kind lives in. 'ranges' keeps the
# original table so data saved by the previous version is still found.
SYNC_TABLES = {
    'ranges': 'ranges',
    'festivals': 'festivals',
    'notes': 'notes',
}


# ---------------------------------------------------------------------------
# Cloud sync helpers (Neon Postgres)
# ---------------------------------------------------------------------------

def _db_conn():
    """Open a short-lived Postgres connection. Raises RuntimeError if sync
    is not configured (no DATABASE_URL) or the driver is missing."""
    if not DATABASE_URL:
        raise RuntimeError('Cloud sync is not configured on the server.')
    if psycopg2 is None:
        raise RuntimeError('Database driver (psycopg2) is not installed.')
    return psycopg2.connect(DATABASE_URL)


def _ensure_table(cur, table):
    # `table` only ever comes from SYNC_TABLES, never from the request.
    cur.execute(f"""
        CREATE TABLE IF NOT EXISTS {table} (
            user_key   TEXT PRIMARY KEY,
            data       JSONB NOT NULL,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
    """)


def _user_key(passphrase):
    """Derive a storage key from the passphrase. The raw passphrase is never
    stored — only this hash is used as the row key."""
    return hashlib.sha256(('pkr-sync:' + passphrase).encode('utf-8')).hexdigest()


def _sync_args(data):
    """Validate passphrase + kind. Returns (passphrase, table) or raises
    ValueError with a user-facing message."""
    pw = (data.get('passphrase') or '').strip()
    if len(pw) < 4:
        raise ValueError('Passphrase too short (min 4 characters).')
    kind = data.get('kind') or 'ranges'
    table = SYNC_TABLES.get(kind)
    if not table:
        raise ValueError(f'Unknown sync kind: {kind}')
    return pw, table


@app.route('/')
def index():
    return render_template('index.html', v=ASSET_VERSION)


@app.route('/api/sync/pull', methods=['POST'])
def sync_pull():
    """Return the whole saved blob (ranges or festivals) for a passphrase."""
    try:
        pw, table = _sync_args(request.json or {})
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    try:
        conn = _db_conn()
    except RuntimeError as e:
        return jsonify({'error': str(e)}), 503
    try:
        with conn:
            with conn.cursor() as cur:
                _ensure_table(cur, table)
                cur.execute(
                    f"SELECT data, updated_at FROM {table} WHERE user_key = %s",
                    (_user_key(pw),))
                row = cur.fetchone()
        if not row:
            return jsonify({'found': False, 'data': {}, 'updated_at': None})
        blob = row[0]
        if isinstance(blob, str):
            blob = json.loads(blob)
        return jsonify({'found': True, 'data': blob,
                        'updated_at': row[1].isoformat()})
    except Exception as e:
        return jsonify({'error': f'Sync failed: {e}'}), 500
    finally:
        conn.close()


@app.route('/api/sync/push', methods=['POST'])
def sync_push():
    """Upsert the whole saved blob (ranges or festivals) for a passphrase."""
    data = request.json or {}
    try:
        pw, table = _sync_args(data)
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    blob = data.get('data')
    if not isinstance(blob, dict):
        return jsonify({'error': 'Invalid payload.'}), 400
    try:
        conn = _db_conn()
    except RuntimeError as e:
        return jsonify({'error': str(e)}), 503
    try:
        with conn:
            with conn.cursor() as cur:
                _ensure_table(cur, table)
                cur.execute(f"""
                    INSERT INTO {table} (user_key, data, updated_at)
                    VALUES (%s, %s, now())
                    ON CONFLICT (user_key)
                    DO UPDATE SET data = EXCLUDED.data, updated_at = now()
                    RETURNING updated_at
                """, (_user_key(pw), json.dumps(blob)))
                ts = cur.fetchone()[0]
        return jsonify({'ok': True, 'updated_at': ts.isoformat()})
    except Exception as e:
        return jsonify({'error': f'Sync failed: {e}'}), 500
    finally:
        conn.close()


if __name__ == '__main__':
    print("Poker app running at http://localhost:8080")
    app.run(debug=True, port=8080)
