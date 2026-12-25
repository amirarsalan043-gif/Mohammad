// Cloudflare Worker + D1 (SQLite) Multi-User Backend API
// Serves `/api/*` for concurrent users on both `mohammad.arsalansohrabi043.workers.dev`
// and GitHub Pages (`amirarsalan043-gif.github.io/Mohammad/`), and serves static `./dist` assets.

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400'
};

let schemaInitPromise = null;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS
    }
  });
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const clean = String(hex || '');
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function sha256Hex(text) {
  const buf = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return bytesToHex(new Uint8Array(digest));
}

async function hashPin(pin, saltHex) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(pin)),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function randomHex(byteLength = 32) {
  const arr = new Uint8Array(byteLength);
  crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

async function ensureSchema(db) {
  if (!schemaInitPromise) {
    schemaInitPromise = db
      .batch([
        db.prepare(
          `CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE COLLATE NOCASE,
            display_name TEXT NOT NULL,
            pin_salt TEXT NOT NULL,
            pin_hash TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            last_active_at TEXT NOT NULL DEFAULT (datetime('now'))
          )`
        ),
        db.prepare(
          `CREATE TABLE IF NOT EXISTS sessions (
            token_hash TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            expires_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          )`
        ),
        db.prepare(`CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)`),
        db.prepare(
          `CREATE TABLE IF NOT EXISTS user_states (
            user_id INTEGER PRIMARY KEY,
            state_json TEXT NOT NULL,
            version INTEGER NOT NULL DEFAULT 1,
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          )`
        ),
        db.prepare(
          `CREATE TABLE IF NOT EXISTS workout_logs (
            id TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            workout_date TEXT NOT NULL,
            day_id TEXT NOT NULL,
            day_title TEXT NOT NULL,
            duration_sec INTEGER NOT NULL DEFAULT 0,
            done_sets INTEGER NOT NULL DEFAULT 0,
            total_volume INTEGER NOT NULL DEFAULT 0,
            pain INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          )`
        ),
        db.prepare(
          `CREATE INDEX IF NOT EXISTS idx_workout_logs_user_date ON workout_logs(user_id, workout_date DESC)`
        )
      ])
      .catch((err) => {
        schemaInitPromise = null;
        throw err;
      });
  }
  await schemaInitPromise;
}

function normalizeCredentials(body) {
  const rawName = String(body?.username || '').trim();
  const username = rawName.toLowerCase();
  const pin = String(body?.pin || '').trim();

  if (!/^[a-z0-9_.-]{2,24}$/.test(username)) {
    return {
      error: 'Username must be 2–24 characters (letters, numbers, _, -, .)'
    };
  }
  if (pin.length < 4 || pin.length > 64) {
    return {
      error: 'PIN / password must be at least 4 characters'
    };
  }
  return { username, displayName: rawName, pin };
}

async function createSession(db, userId) {
  const rawToken = randomHex(32);
  const tokenHash = await sha256Hex(rawToken);
  await db
    .prepare(
      `INSERT INTO sessions (token_hash, user_id, expires_at)
       VALUES (?1, ?2, datetime('now', '+90 days'))`
    )
    .bind(tokenHash, userId)
    .run();
  return rawToken;
}

async function getAuthenticatedUser(request, db) {
  const auth = request.headers.get('Authorization') || '';
  const match = auth.match(/^Bearer\s+([a-f0-9]{32,128})$/i);
  if (!match) return null;

  const tokenHash = await sha256Hex(match[1]);
  const row = await db
    .prepare(
      `SELECT u.id, u.username, u.display_name, s.state_json, s.version, s.updated_at
       FROM sessions sess
       JOIN users u ON u.id = sess.user_id
       LEFT JOIN user_states s ON s.user_id = u.id
       WHERE sess.token_hash = ?1 AND sess.expires_at > datetime('now')
       LIMIT 1`
    )
    .bind(tokenHash)
    .first();

  if (!row) return null;
  return { ...row, tokenHash };
}

async function syncRecentHistoryToSql(db, userId, stateObj) {
  const history = Array.isArray(stateObj?.history) ? stateObj.history.slice(0, 8) : [];
  if (!history.length) return;

  const stmts = history
    .filter((h) => h && h.id && h.date)
    .map((h) =>
      db
        .prepare(
          `INSERT OR IGNORE INTO workout_logs
            (id, user_id, workout_date, day_id, day_title, duration_sec, done_sets, total_volume, pain)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
        )
        .bind(
          `${userId}:${String(h.id)}`,
          userId,
          String(h.date),
          String(h.dayId || 'gym'),
          String(h.dayTitle || 'Workout'),
          Number(h.durationSec) || 0,
          Number(h.doneSets) || 0,
          Number(h.totalVolume) || 0,
          Number(h.pain) || 0
        )
    );

  if (stmts.length) {
    await db.batch(stmts);
  }
}

async function handleApi(request, env, url) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'D1 SQLite database binding (DB) is missing' }, 500);
  }

  await ensureSchema(env.DB);
  const path = url.pathname;

  // GET /api/health — quick live status & multi-user stats
  if (path === '/api/health' && request.method === 'GET') {
    const stats = await env.DB.prepare(
      `SELECT
        (SELECT COUNT(*) FROM users) AS usersCount,
        (SELECT COUNT(*) FROM workout_logs) AS workoutsLogged`
    ).first();
    return jsonResponse({
      ok: true,
      engine: 'Cloudflare D1 (SQLite)',
      usersCount: Number(stats?.usersCount || 0),
      workoutsLogged: Number(stats?.workoutsLogged || 0)
    });
  }

  // POST /api/auth/register — create a new user account in SQLite
  if (path === '/api/auth/register' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const creds = normalizeCredentials(body);
    if (creds.error) return jsonResponse({ ok: false, error: creds.error }, 400);

    const existing = await env.DB.prepare(`SELECT id FROM users WHERE username = ?1 LIMIT 1`)
      .bind(creds.username)
      .first();
    if (existing) {
      return jsonResponse(
        { ok: false, error: 'That username already exists — switch to Sign In!' },
        409
      );
    }

    const salt = randomHex(16);
    const hash = await hashPin(creds.pin, salt);

    const insertRes = await env.DB.prepare(
      `INSERT INTO users (username, display_name, pin_salt, pin_hash)
       VALUES (?1, ?2, ?3, ?4)`
    )
      .bind(creds.username, creds.displayName, salt, hash)
      .run();

    const userId = Number(insertRes?.meta?.last_row_id);
    const initialObj =
      body?.initialState && typeof body.initialState === 'object' ? body.initialState : {};
    const stateJson = JSON.stringify(initialObj);
    if (stateJson.length > 450000) {
      return jsonResponse({ ok: false, error: 'State payload too large' }, 413);
    }

    await env.DB.prepare(
      `INSERT INTO user_states (user_id, state_json, version, updated_at)
       VALUES (?1, ?2, 1, datetime('now'))`
    )
      .bind(userId, stateJson)
      .run();

    await syncRecentHistoryToSql(env.DB, userId, initialObj);
    const token = await createSession(env.DB, userId);

    return jsonResponse({
      ok: true,
      token,
      user: { id: userId, username: creds.username, displayName: creds.displayName },
      state: initialObj,
      version: 1,
      updatedAt: new Date().toISOString()
    });
  }

  // POST /api/auth/login — sign into an existing SQLite user profile
  if (path === '/api/auth/login' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const creds = normalizeCredentials(body);
    if (creds.error) return jsonResponse({ ok: false, error: creds.error }, 400);

    const userRow = await env.DB.prepare(
      `SELECT u.id, u.username, u.display_name, u.pin_salt, u.pin_hash,
              s.state_json, s.version, s.updated_at
       FROM users u
       LEFT JOIN user_states s ON s.user_id = u.id
       WHERE u.username = ?1
       LIMIT 1`
    )
      .bind(creds.username)
      .first();

    if (!userRow) {
      return jsonResponse({ ok: false, error: 'Username not found — create an account first' }, 404);
    }

    const computed = await hashPin(creds.pin, userRow.pin_salt);
    if (!timingSafeEqualHex(computed, userRow.pin_hash)) {
      return jsonResponse({ ok: false, error: 'Incorrect PIN / password' }, 401);
    }

    await env.DB.prepare(`UPDATE users SET last_active_at = datetime('now') WHERE id = ?1`)
      .bind(userRow.id)
      .run();

    const token = await createSession(env.DB, userRow.id);
    let parsedState = {};
    try {
      parsedState = userRow.state_json ? JSON.parse(userRow.state_json) : {};
    } catch {
      parsedState = {};
    }

    return jsonResponse({
      ok: true,
      token,
      user: {
        id: Number(userRow.id),
        username: userRow.username,
        displayName: userRow.display_name
      },
      state: parsedState,
      version: Number(userRow.version || 1),
      updatedAt: userRow.updated_at || new Date().toISOString()
    });
  }

  // POST /api/auth/logout — revoke session token
  if (path === '/api/auth/logout' && request.method === 'POST') {
    const authUser = await getAuthenticatedUser(request, env.DB);
    if (authUser) {
      await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?1`)
        .bind(authUser.tokenHash)
        .run();
    }
    return jsonResponse({ ok: true });
  }

  // GET /api/state — pull current user's latest training state from SQLite
  if (path === '/api/state' && request.method === 'GET') {
    const authUser = await getAuthenticatedUser(request, env.DB);
    if (!authUser) return jsonResponse({ ok: false, error: 'Session expired — please sign in' }, 401);

    let parsedState = {};
    try {
      parsedState = authUser.state_json ? JSON.parse(authUser.state_json) : {};
    } catch {
      parsedState = {};
    }

    return jsonResponse({
      ok: true,
      user: {
        id: Number(authUser.id),
        username: authUser.username,
        displayName: authUser.display_name
      },
      state: parsedState,
      version: Number(authUser.version || 1),
      updatedAt: authUser.updated_at || null
    });
  }

  // PUT /api/state — save current user's training state & workout logs to SQLite
  if (path === '/api/state' && request.method === 'PUT') {
    const authUser = await getAuthenticatedUser(request, env.DB);
    if (!authUser) return jsonResponse({ ok: false, error: 'Session expired — please sign in' }, 401);

    const body = await request.json().catch(() => null);
    if (!body || typeof body.state !== 'object' || body.state === null) {
      return jsonResponse({ ok: false, error: 'Invalid state payload' }, 400);
    }

    const stateJson = JSON.stringify(body.state);
    if (stateJson.length > 450000) {
      return jsonResponse({ ok: false, error: 'State payload too large' }, 413);
    }

    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO user_states (user_id, state_json, version, updated_at)
         VALUES (?1, ?2, 1, datetime('now'))
         ON CONFLICT(user_id) DO UPDATE SET
           state_json = excluded.state_json,
           version = user_states.version + 1,
           updated_at = datetime('now')`
      ).bind(authUser.id, stateJson),
      env.DB.prepare(`UPDATE users SET last_active_at = datetime('now') WHERE id = ?1`).bind(
        authUser.id
      )
    ]);

    await syncRecentHistoryToSql(env.DB, authUser.id, body.state);

    const meta = await env.DB.prepare(
      `SELECT version, updated_at FROM user_states WHERE user_id = ?1 LIMIT 1`
    )
      .bind(authUser.id)
      .first();

    return jsonResponse({
      ok: true,
      version: Number(meta?.version || 1),
      updatedAt: meta?.updated_at || new Date().toISOString()
    });
  }

  // GET /api/roster — lightweight gym roster summary (usernames & total logged sessions, no private weights)
  if (path === '/api/roster' && request.method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT u.username, u.display_name AS displayName, u.last_active_at AS lastActiveAt,
              COUNT(w.id) AS sessionsCount
       FROM users u
       LEFT JOIN workout_logs w ON w.user_id = u.id
       GROUP BY u.id
       ORDER BY u.last_active_at DESC
       LIMIT 25`
    ).all();

    return jsonResponse({ ok: true, athletes: results || [] });
  }

  return jsonResponse({ ok: false, error: 'API route not found' }, 404);
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (url.pathname.startsWith('/api/')) {
        return await handleApi(request, env, url);
      }
      if (env.ASSETS) {
        const assetRes = await env.ASSETS.fetch(request);
        if (assetRes.status !== 404) return assetRes;
        return await env.ASSETS.fetch(new URL('/index.html', request.url));
      }
      return new Response('Worker running', { status: 200 });
    } catch (err) {
      return jsonResponse(
        { ok: false, error: err?.message || 'Unexpected server error' },
        500
      );
    }
  }
};
