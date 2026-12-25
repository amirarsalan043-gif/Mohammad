// Cloudflare Worker + D1 (SQLite) Multi-User & Friends Social Backend API
// Supports:
// - Username + PIN/Password Sign Up & Log In (no email required)
// - Auto-generated unique Athlete User ID (`GYM-XXXXXX`)
// - Friend Requests (Send by User ID or @username, Accept, Decline, Cancel, Remove)
// - Friends-only Workout Activity Feed (exercises + exact weights today & past days) + Comparison Data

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

async function generateUniqueUserCode(db) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    const num = 100000 + (arr[0] % 900000);
    const code = `GYM-${num}`;
    const exists = await db
      .prepare(`SELECT id FROM users WHERE user_code = ?1 LIMIT 1`)
      .bind(code)
      .first();
    if (!exists) return code;
  }
  return `GYM-${Date.now().toString().slice(-6)}`;
}

async function ensureUserHasCode(db, userId, currentCode) {
  if (currentCode) return currentCode;
  const code = await generateUniqueUserCode(db);
  await db.prepare(`UPDATE users SET user_code = ?1 WHERE id = ?2`).bind(code, userId).run();
  return code;
}

async function ensureSchema(db) {
  if (!schemaInitPromise) {
    schemaInitPromise = (async () => {
      await db.batch([
        db.prepare(
          `CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_code TEXT UNIQUE,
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
            exercises_json TEXT,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          )`
        ),
        db.prepare(
          `CREATE INDEX IF NOT EXISTS idx_workout_logs_user_date ON workout_logs(user_id, workout_date DESC)`
        ),
        db.prepare(
          `CREATE TABLE IF NOT EXISTS friendships (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            requester_id INTEGER NOT NULL,
            addressee_id INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            UNIQUE(requester_id, addressee_id),
            FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (addressee_id) REFERENCES users(id) ON DELETE CASCADE
          )`
        ),
        db.prepare(
          `CREATE INDEX IF NOT EXISTS idx_friendships_requester ON friendships(requester_id, status)`
        ),
        db.prepare(
          `CREATE INDEX IF NOT EXISTS idx_friendships_addressee ON friendships(addressee_id, status)`
        )
      ]);

      // Safe column upgrades for any tables created in the earlier deploy
      await db.prepare(`ALTER TABLE users ADD COLUMN user_code TEXT`).run().catch(() => {});
      await db
        .prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_user_code ON users(user_code)`)
        .run()
        .catch(() => {});
      await db
        .prepare(`ALTER TABLE workout_logs ADD COLUMN exercises_json TEXT`)
        .run()
        .catch(() => {});
    })().catch((err) => {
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
      `SELECT u.id, u.user_code, u.username, u.display_name, s.state_json, s.version, s.updated_at
       FROM sessions sess
       JOIN users u ON u.id = sess.user_id
       LEFT JOIN user_states s ON s.user_id = u.id
       WHERE sess.token_hash = ?1 AND sess.expires_at > datetime('now')
       LIMIT 1`
    )
    .bind(tokenHash)
    .first();

  if (!row) return null;
  const userCode = await ensureUserHasCode(db, row.id, row.user_code);
  return { ...row, user_code: userCode, tokenHash };
}

async function syncRecentHistoryToSql(db, userId, stateObj) {
  const history = Array.isArray(stateObj?.history) ? stateObj.history.slice(0, 12) : [];
  if (!history.length) return;

  const stmts = history
    .filter((h) => h && h.id && h.date)
    .map((h) =>
      db
        .prepare(
          `INSERT INTO workout_logs
            (id, user_id, workout_date, day_id, day_title, duration_sec, done_sets, total_volume, pain, exercises_json)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
           ON CONFLICT(id) DO UPDATE SET
             exercises_json = COALESCE(excluded.exercises_json, workout_logs.exercises_json),
             done_sets = excluded.done_sets,
             total_volume = excluded.total_volume`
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
          Number(h.pain) || 0,
          Array.isArray(h.exercises) ? JSON.stringify(h.exercises) : null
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

  // GET /api/health
  if (path === '/api/health' && request.method === 'GET') {
    const stats = await env.DB.prepare(
      `SELECT
        (SELECT COUNT(*) FROM users) AS usersCount,
        (SELECT COUNT(*) FROM friendships WHERE status = 'accepted') AS friendshipsCount,
        (SELECT COUNT(*) FROM workout_logs) AS workoutsLogged`
    ).first();
    return jsonResponse({
      ok: true,
      engine: 'Cloudflare D1 (SQLite)',
      usersCount: Number(stats?.usersCount || 0),
      friendshipsCount: Number(stats?.friendshipsCount || 0),
      workoutsLogged: Number(stats?.workoutsLogged || 0)
    });
  }

  // POST /api/auth/register — create account (Username + PIN/Password only, auto-generates User ID!)
  if (path === '/api/auth/register' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const creds = normalizeCredentials(body);
    if (creds.error) return jsonResponse({ ok: false, error: creds.error }, 400);

    const existing = await env.DB.prepare(`SELECT id FROM users WHERE username = ?1 LIMIT 1`)
      .bind(creds.username)
      .first();
    if (existing) {
      return jsonResponse(
        { ok: false, error: 'That username is already taken — switch to Log In!' },
        409
      );
    }

    const salt = randomHex(16);
    const hash = await hashPin(creds.pin, salt);
    const userCode = await generateUniqueUserCode(env.DB);

    const insertRes = await env.DB.prepare(
      `INSERT INTO users (user_code, username, display_name, pin_salt, pin_hash)
       VALUES (?1, ?2, ?3, ?4, ?5)`
    )
      .bind(userCode, creds.username, creds.displayName, salt, hash)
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
      user: {
        id: userId,
        userCode,
        username: creds.username,
        displayName: creds.displayName
      },
      state: initialObj,
      version: 1,
      updatedAt: new Date().toISOString()
    });
  }

  // POST /api/auth/login — sign into existing account (ensures User ID exists)
  if (path === '/api/auth/login' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const creds = normalizeCredentials(body);
    if (creds.error) return jsonResponse({ ok: false, error: creds.error }, 400);

    const userRow = await env.DB.prepare(
      `SELECT u.id, u.user_code, u.username, u.display_name, u.pin_salt, u.pin_hash,
              s.state_json, s.version, s.updated_at
       FROM users u
       LEFT JOIN user_states s ON s.user_id = u.id
       WHERE u.username = ?1
       LIMIT 1`
    )
      .bind(creds.username)
      .first();

    if (!userRow) {
      return jsonResponse({ ok: false, error: 'Username not found — tap Sign Up first' }, 404);
    }

    const computed = await hashPin(creds.pin, userRow.pin_salt);
    if (!timingSafeEqualHex(computed, userRow.pin_hash)) {
      return jsonResponse({ ok: false, error: 'Incorrect PIN / password' }, 401);
    }

    const userCode = await ensureUserHasCode(env.DB, userRow.id, userRow.user_code);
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
        userCode,
        username: userRow.username,
        displayName: userRow.display_name
      },
      state: parsedState,
      version: Number(userRow.version || 1),
      updatedAt: userRow.updated_at || new Date().toISOString()
    });
  }

  // POST /api/auth/logout
  if (path === '/api/auth/logout' && request.method === 'POST') {
    const authUser = await getAuthenticatedUser(request, env.DB);
    if (authUser) {
      await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?1`)
        .bind(authUser.tokenHash)
        .run();
    }
    return jsonResponse({ ok: true });
  }

  // GET /api/state
  if (path === '/api/state' && request.method === 'GET') {
    const authUser = await getAuthenticatedUser(request, env.DB);
    if (!authUser) return jsonResponse({ ok: false, error: 'Session expired — please sign in' }, 401);

    const incomingRow = await env.DB.prepare(
      `SELECT COUNT(*) AS cnt FROM friendships WHERE addressee_id = ?1 AND status = 'pending'`
    )
      .bind(authUser.id)
      .first();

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
        userCode: authUser.user_code,
        username: authUser.username,
        displayName: authUser.display_name
      },
      incomingRequestsCount: Number(incomingRow?.cnt || 0),
      state: parsedState,
      version: Number(authUser.version || 1),
      updatedAt: authUser.updated_at || null
    });
  }

  // PUT /api/state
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
      userCode: authUser.user_code,
      version: Number(meta?.version || 1),
      updatedAt: meta?.updated_at || new Date().toISOString()
    });
  }

  // GET /api/friends — list accepted friends, incoming requests & outgoing pending requests
  if (path === '/api/friends' && request.method === 'GET') {
    const authUser = await getAuthenticatedUser(request, env.DB);
    if (!authUser) return jsonResponse({ ok: false, error: 'Please sign in first' }, 401);

    const { results } = await env.DB.prepare(
      `SELECT f.id AS friendshipId,
              f.requester_id AS requesterId,
              f.addressee_id AS addresseeId,
              f.status,
              f.created_at AS createdAt,
              f.updated_at AS updatedAt,
              u.id AS userId,
              u.user_code AS userCode,
              u.username,
              u.display_name AS displayName,
              u.last_active_at AS lastActiveAt,
              (SELECT COUNT(*) FROM workout_logs w WHERE w.user_id = u.id) AS sessionsCount
       FROM friendships f
       JOIN users u ON u.id = CASE WHEN f.requester_id = ?1 THEN f.addressee_id ELSE f.requester_id END
       WHERE f.requester_id = ?1 OR f.addressee_id = ?1
       ORDER BY f.updated_at DESC`
    )
      .bind(authUser.id)
      .all();

    const friends = [];
    const incoming = [];
    const outgoing = [];

    for (const row of results || []) {
      const code = await ensureUserHasCode(env.DB, row.userId, row.userCode);
      const item = {
        friendshipId: Number(row.friendshipId),
        userId: Number(row.userId),
        userCode: code,
        username: row.username,
        displayName: row.displayName,
        lastActiveAt: row.lastActiveAt,
        sessionsCount: Number(row.sessionsCount || 0),
        createdAt: row.createdAt
      };
      if (row.status === 'accepted') {
        friends.push(item);
      } else if (Number(row.addresseeId) === Number(authUser.id)) {
        incoming.push(item);
      } else {
        outgoing.push(item);
      }
    }

    return jsonResponse({
      ok: true,
      me: {
        id: Number(authUser.id),
        userCode: authUser.user_code,
        username: authUser.username,
        displayName: authUser.display_name
      },
      friends,
      incoming,
      outgoing
    });
  }

  // POST /api/friends/request — send friend request by User ID (`GYM-482910` / `482910`) or `@username`
  if (path === '/api/friends/request' && request.method === 'POST') {
    const authUser = await getAuthenticatedUser(request, env.DB);
    if (!authUser) return jsonResponse({ ok: false, error: 'Please sign in first' }, 401);

    const body = await request.json().catch(() => ({}));
    const rawTarget = String(body?.target || '').trim().replace(/^[@#]+/, '');
    if (!rawTarget) {
      return jsonResponse({ ok: false, error: 'Enter a User ID (e.g. GYM-123456) or username' }, 400);
    }

    const upperCode = rawTarget.toUpperCase();
    const prefixedCode = /^\d{6}$/.test(rawTarget) ? `GYM-${rawTarget}` : upperCode;
    const lowerUsername = rawTarget.toLowerCase();

    const targetUser = await env.DB.prepare(
      `SELECT id, user_code, username, display_name
       FROM users
       WHERE UPPER(user_code) = ?1 OR UPPER(user_code) = ?2 OR LOWER(username) = ?3
       LIMIT 1`
    )
      .bind(upperCode, prefixedCode, lowerUsername)
      .first();

    if (!targetUser) {
      return jsonResponse(
        { ok: false, error: `No athlete found with ID or username "${rawTarget}"` },
        404
      );
    }

    if (Number(targetUser.id) === Number(authUser.id)) {
      return jsonResponse({ ok: false, error: 'That is your own User ID!' }, 400);
    }

    const existing = await env.DB.prepare(
      `SELECT id, requester_id, addressee_id, status
       FROM friendships
       WHERE (requester_id = ?1 AND addressee_id = ?2)
          OR (requester_id = ?2 AND addressee_id = ?1)
       LIMIT 1`
    )
      .bind(authUser.id, targetUser.id)
      .first();

    if (existing) {
      if (existing.status === 'accepted') {
        return jsonResponse(
          { ok: false, error: `You and @${targetUser.username} are already friends!` },
          409
        );
      }
      if (Number(existing.requester_id) === Number(authUser.id)) {
        return jsonResponse(
          { ok: false, error: `Friend request already sent to @${targetUser.username}` },
          409
        );
      }
      // They already sent a pending request to us -> accept immediately!
      await env.DB.prepare(
        `UPDATE friendships SET status = 'accepted', updated_at = datetime('now') WHERE id = ?1`
      )
        .bind(existing.id)
        .run();

      return jsonResponse({
        ok: true,
        autoAccepted: true,
        message: `@${targetUser.username} already requested you — you are now friends!`
      });
    }

    await env.DB.prepare(
      `INSERT INTO friendships (requester_id, addressee_id, status)
       VALUES (?1, ?2, 'pending')`
    )
      .bind(authUser.id, targetUser.id)
      .run();

    const targetCode = await ensureUserHasCode(env.DB, targetUser.id, targetUser.user_code);
    return jsonResponse({
      ok: true,
      autoAccepted: false,
      message: `Friend request sent to @${targetUser.username} (${targetCode})!`
    });
  }

  // POST /api/friends/respond — accept, decline, cancel, or remove a friendship
  if (path === '/api/friends/respond' && request.method === 'POST') {
    const authUser = await getAuthenticatedUser(request, env.DB);
    if (!authUser) return jsonResponse({ ok: false, error: 'Please sign in first' }, 401);

    const body = await request.json().catch(() => ({}));
    const friendshipId = Number(body?.friendshipId);
    const action = String(body?.action || '');

    if (!friendshipId || !['accept', 'decline', 'cancel', 'remove'].includes(action)) {
      return jsonResponse({ ok: false, error: 'Invalid friend request action' }, 400);
    }

    const row = await env.DB.prepare(
      `SELECT id, requester_id, addressee_id, status FROM friendships WHERE id = ?1 LIMIT 1`
    )
      .bind(friendshipId)
      .first();

    if (!row) {
      return jsonResponse({ ok: false, error: 'Friend request no longer exists' }, 404);
    }

    const isRequester = Number(row.requester_id) === Number(authUser.id);
    const isAddressee = Number(row.addressee_id) === Number(authUser.id);
    if (!isRequester && !isAddressee) {
      return jsonResponse({ ok: false, error: 'Not authorized' }, 403);
    }

    if (action === 'accept') {
      if (!isAddressee) {
        return jsonResponse({ ok: false, error: 'Only the recipient can accept a request' }, 403);
      }
      await env.DB.prepare(
        `UPDATE friendships SET status = 'accepted', updated_at = datetime('now') WHERE id = ?1`
      )
        .bind(friendshipId)
        .run();
      return jsonResponse({ ok: true, status: 'accepted' });
    }

    await env.DB.prepare(`DELETE FROM friendships WHERE id = ?1`).bind(friendshipId).run();
    return jsonResponse({ ok: true, status: 'removed' });
  }

  // GET /api/friends/activity?userId=... — strictly friends-only detailed workout activity & weights
  if (path === '/api/friends/activity' && request.method === 'GET') {
    const authUser = await getAuthenticatedUser(request, env.DB);
    if (!authUser) return jsonResponse({ ok: false, error: 'Please sign in first' }, 401);

    const friendId = Number(url.searchParams.get('userId'));
    if (!friendId) return jsonResponse({ ok: false, error: 'Missing friend userId' }, 400);

    const friendship = await env.DB.prepare(
      `SELECT id FROM friendships
       WHERE status = 'accepted'
         AND ((requester_id = ?1 AND addressee_id = ?2)
           OR (requester_id = ?2 AND addressee_id = ?1))
       LIMIT 1`
    )
      .bind(authUser.id, friendId)
      .first();

    if (!friendship) {
      return jsonResponse(
        { ok: false, error: 'You can only view workout activity after becoming friends' },
        403
      );
    }

    const friendRow = await env.DB.prepare(
      `SELECT u.id, u.user_code, u.username, u.display_name, u.last_active_at,
              s.state_json, s.updated_at
       FROM users u
       LEFT JOIN user_states s ON s.user_id = u.id
       WHERE u.id = ?1
       LIMIT 1`
    )
      .bind(friendId)
      .first();

    if (!friendRow) {
      return jsonResponse({ ok: false, error: 'Friend account not found' }, 404);
    }

    const friendCode = await ensureUserHasCode(env.DB, friendRow.id, friendRow.user_code);
    const { results: logRows } = await env.DB.prepare(
      `SELECT workout_date AS date, day_id AS dayId, day_title AS dayTitle,
              duration_sec AS durationSec, done_sets AS doneSets,
              total_volume AS totalVolume, pain, exercises_json AS exercisesJson,
              created_at AS createdAt
       FROM workout_logs
       WHERE user_id = ?1
       ORDER BY workout_date DESC, created_at DESC
       LIMIT 30`
    )
      .bind(friendId)
      .all();

    let friendState = {};
    try {
      friendState = friendRow.state_json ? JSON.parse(friendRow.state_json) : {};
    } catch {
      friendState = {};
    }

    return jsonResponse({
      ok: true,
      friend: {
        id: Number(friendRow.id),
        userCode: friendCode,
        username: friendRow.username,
        displayName: friendRow.display_name,
        lastActiveAt: friendRow.last_active_at,
        updatedAt: friendRow.updated_at
      },
      state: friendState,
      logs: (logRows || []).map((l) => {
        let exercises = [];
        try {
          exercises = l.exercisesJson ? JSON.parse(l.exercisesJson) : [];
        } catch {
          exercises = [];
        }
        return { ...l, exercises };
      })
    });
  }

  // GET /api/roster
  if (path === '/api/roster' && request.method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT u.username, u.user_code AS userCode, u.display_name AS displayName,
              u.last_active_at AS lastActiveAt,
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
