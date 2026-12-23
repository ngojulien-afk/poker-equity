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
ASSET_VERSION = '2.3.0'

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


# ---------------------------------------------------------------------------
# Hand history screenshots → structured hand (Claude vision)
#
# Needs two environment variables on the server:
#   ANTHROPIC_API_KEY     – the Anthropic API key that pays for the reading
#   HH_IMPORT_PASSPHRASE  – the same passphrase as the app's cloud sync; only a
#                           request carrying it may spend the key (the app is
#                           public, so the endpoint must not be open).
# ---------------------------------------------------------------------------

HH_MODEL = 'claude-opus-5-6'
HH_MAX_IMAGE_BYTES = 3_500_000          # Vercel caps request bodies at 4.5 MB

_num_or_null = {'type': ['number', 'null']}
HH_SCHEMA = {
    'type': 'object',
    'additionalProperties': False,
    'required': ['site', 'event', 'hand_id', 'small_blind', 'big_blind', 'ante_total', 'ante_per_player',
                 'players', 'board', 'actions', 'showdown', 'winners', 'pots_shown', 'warnings'],
    'properties': {
        'site': {'type': 'string'},
        'event': {'type': 'string'},
        'hand_id': {'type': 'string'},
        'small_blind': _num_or_null,
        'big_blind': _num_or_null,
        'ante_total': _num_or_null,
        'ante_per_player': _num_or_null,
        'players': {'type': 'array', 'items': {
            'type': 'object', 'additionalProperties': False,
            'required': ['name', 'position', 'stack_shown', 'is_hero', 'cards'],
            'properties': {
                'name': {'type': 'string'},
                'position': {'type': 'string'},
                'stack_shown': _num_or_null,
                'is_hero': {'type': 'boolean'},
                'cards': {'type': 'array', 'items': {'type': 'string'}},
            }}},
        'board': {'type': 'array', 'items': {'type': 'string'}},
        'actions': {'type': 'array', 'items': {
            'type': 'object', 'additionalProperties': False,
            'required': ['street', 'player', 'action', 'amount_shown', 'street_total_after'],
            'properties': {
                'street': {'type': 'string', 'enum': ['preflop', 'flop', 'turn', 'river']},
                'player': {'type': 'string'},
                'action': {'type': 'string', 'enum': ['fold', 'check', 'call', 'bet', 'raise', 'allin']},
                'amount_shown': _num_or_null,
                'street_total_after': _num_or_null,
            }}},
        'showdown': {'type': 'array', 'items': {
            'type': 'object', 'additionalProperties': False, 'required': ['player', 'cards'],
            'properties': {'player': {'type': 'string'}, 'cards': {'type': 'array', 'items': {'type': 'string'}}}}},
        'winners': {'type': 'array', 'items': {
            'type': 'object', 'additionalProperties': False, 'required': ['player', 'amount'],
            'properties': {'player': {'type': 'string'}, 'amount': _num_or_null}}},
        'pots_shown': {'type': 'array', 'items': {
            'type': 'object', 'additionalProperties': False, 'required': ['street', 'amount'],
            'properties': {'street': {'type': 'string', 'enum': ['preflop', 'flop', 'turn', 'river']},
                           'amount': _num_or_null}}},
        'warnings': {'type': 'array', 'items': {'type': 'string'}},
    },
}

HH_SYSTEM = """You transcribe screenshots of online poker hand histories into structured data.

The screenshots usually come from the Natural8 / GGPoker client replayer:
- The top half shows the table: each player's name, stack, avatar; the board; hole cards that were shown.
  Stacks shown there are what each player has LEFT at the end of the hand, before the pot is pushed.
- The bottom half has one column per street (Blindes & Antes, Pré-Flop, Flop, Turn, River). The number
  under each street title is the pot at the START of that street.
- Each action is a speech bubble next to the player's avatar and position badge (UTG, UTG1, MP, HJ, CO,
  BTN, SB, BB). The hero's own actions are the YELLOW bubbles with no avatar.
- French labels: "Passe" = fold, "Parole" = check, "Paye X" = call (X = chips added by this call),
  "Mise X" = bet X, "Relance à X" = raise to X (X = the player's total on this street), "Tapis" = all-in,
  "Tous les antes X" = all antes together (X is the TOTAL, not per player), "SB X" / "BB X" = blinds.
- Bubbles like "10s" with a small number are time-bank usage: ignore them.
- A bubble showing two cards is the player showing their hand at showdown. "Gagne X" = wins X.

Rules:
- Cards as two characters: rank (A K Q J T 9 … 2, T for ten) + suit (s h d c). Read suits by symbol
  and colour carefully (hearts and diamonds are red, spades and clubs black or dark).
- players: every player at the table in the screenshot, with the position written on their badge
  (the hero's position is the one not used by anybody else if not written). is_hero is true only for
  the hero. Hero's hole cards go in their cards; others' cards only if shown.
- actions: in the exact order they happened, street by street. amount_shown = the number in the bubble
  (null for fold/check). street_total_after = that player's total chips put in on this street after the
  action, blinds included, antes excluded (for "Relance à X" it is X; for "Paye X" it is what they had
  in before plus X). Compute it; do not leave it null for call, bet, raise or all-in.
- Put every number as a plain number (75,000 → 75000).
- Check your work: the pot at the start of each street must equal antes + blinds + all chips put in on
  earlier streets. If something is unreadable or does not add up, still give your best reading and
  describe the problem in warnings (in French, short)."""


@app.route('/api/hh/parse', methods=['POST'])
def hh_parse():
    """Read a hand-history screenshot with Claude and return the hand as JSON."""
    import base64
    import hmac
    data = request.json or {}
    expected = os.environ.get('HH_IMPORT_PASSPHRASE', '')
    if not os.environ.get('ANTHROPIC_API_KEY') or not expected:
        return jsonify({'error': "La lecture des screenshots n'est pas configurée sur le serveur "
                                 "(ANTHROPIC_API_KEY et HH_IMPORT_PASSPHRASE)."}), 503
    if not hmac.compare_digest((data.get('passphrase') or '').strip().encode(), expected.strip().encode()):
        return jsonify({'error': "Phrase secrète incorrecte : utilise celle de la synchro (Réglages)."}), 403

    image = data.get('image') or ''
    media_type = 'image/jpeg'
    if image.startswith('data:'):
        head, _, image = image.partition(',')
        media_type = head[5:].split(';')[0] or media_type
    if media_type not in ('image/jpeg', 'image/png', 'image/webp', 'image/gif'):
        return jsonify({'error': 'Format d’image non pris en charge.'}), 400
    try:
        raw = base64.b64decode(image, validate=True)
    except Exception:
        return jsonify({'error': 'Image illisible.'}), 400
    if not raw or len(raw) > HH_MAX_IMAGE_BYTES:
        return jsonify({'error': 'Image trop grande ou vide.'}), 400

    nick = (data.get('nick') or '').strip()[:60]
    hint = (f'The hero\'s nickname is "{nick}" (it may appear truncated, e.g. "{nick[:10]}..").'
            if nick else 'The hero is the player whose actions are in yellow bubbles.')

    try:
        import anthropic
    except ImportError:
        return jsonify({'error': 'Le module anthropic n’est pas installé sur le serveur.'}), 503

    client = anthropic.Anthropic(timeout=90.0, max_retries=1)
    try:
        resp = client.beta.messages.create(
            model=HH_MODEL,
            max_tokens=16000,
            betas=['server-side-fallback-2026-07-01'],
            fallbacks='default',
            output_config={'effort': 'medium',
                           'format': {'type': 'json_schema', 'schema': HH_SCHEMA}},
            system=HH_SYSTEM,
            messages=[{'role': 'user', 'content': [
                {'type': 'image', 'source': {'type': 'base64', 'media_type': media_type,
                                             'data': base64.standard_b64encode(raw).decode('ascii')}},
                {'type': 'text', 'text': f'Transcribe this hand. {hint}'},
            ]}],
        )
    except anthropic.AuthenticationError:
        return jsonify({'error': 'Clé API Anthropic invalide (ANTHROPIC_API_KEY).'}), 502
    except anthropic.RateLimitError:
        return jsonify({'error': 'Trop de demandes, réessaie dans une minute.'}), 429
    except anthropic.APIStatusError as e:
        return jsonify({'error': f'Erreur du service de lecture ({e.status_code}).'}), 502
    except anthropic.APIConnectionError:
        return jsonify({'error': 'Service de lecture injoignable, réessaie.'}), 502

    if resp.stop_reason == 'refusal':
        return jsonify({'error': 'La lecture a été refusée pour cette image.'}), 422
    if resp.stop_reason != 'end_turn':      # max_tokens, schema_enforcement_failed…
        return jsonify({'error': 'Lecture incomplète, réessaie.'}), 502
    text = next((b.text for b in reversed(resp.content) if b.type == 'text'), '')
    try:
        hand = json.loads(text)
    except ValueError:
        return jsonify({'error': 'Lecture incomplète, réessaie.'}), 502
    return jsonify({'ok': True, 'hand': hand})


if __name__ == '__main__':
    print("Poker app running at http://localhost:8080")
    app.run(debug=True, port=8080)
