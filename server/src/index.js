import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import express from 'express';
import mysql from 'mysql2/promise';

const app = express();
const port = Number(process.env.PORT ?? 3001);
const allowedOrigins = new Set(
  (process.env.CLIENT_ORIGIN ?? 'http://localhost:8080,http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
);
const pool = mysql.createPool({
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  database: process.env.DB_NAME ?? 'ashen_oath',
  user: process.env.DB_USER ?? 'ashen_oath',
  password: process.env.DB_PASSWORD ?? 'change-me',
  waitForConnections: true,
  connectionLimit: 10,
});

app.disable('x-powered-by');
app.use((request, response, next) => {
  const origin = request.get('origin');
  if (origin && !allowedOrigins.has(origin)) {
    response.status(403).json({ error: 'Origin non autorisée.' });
    return;
  }
  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Vary', 'Origin');
    response.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  }
  if (request.method === 'OPTIONS') {
    response.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json({ limit: '64kb', strict: true }));

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

const getPlayerId = async (request) => {
  const authorization = request.get('authorization') ?? '';
  const match = /^Bearer ([A-Za-z0-9_-]{40,100})$/.exec(authorization);
  if (!match) return null;

  const tokenHash = hashToken(match[1]);
  const [rows] = await pool.execute(
    'SELECT id, token_hash FROM players WHERE token_hash = ? LIMIT 1',
    [tokenHash],
  );
  const player = rows[0];
  if (!player) return null;

  const storedHash = Buffer.from(player.token_hash, 'hex');
  const suppliedHash = Buffer.from(tokenHash, 'hex');
  return storedHash.length === suppliedHash.length && timingSafeEqual(storedHash, suppliedHash)
    ? player.id
    : null;
};

const validProgress = (progress) => {
  if (!progress || typeof progress !== 'object' || Array.isArray(progress)) return false;
  const keys = ['defeatedBosses', 'activatedAltars', 'discoveredPassages', 'visitedRooms'];
  return keys.every((key) => Array.isArray(progress[key])
    && progress[key].length <= 100
    && progress[key].every((item) => typeof item === 'string' && item.length <= 100));
};

const validSave = (save) => {
  if (!save || typeof save !== 'object' || Array.isArray(save)) return false;
  const checkpointMatch = typeof save.checkpointId === 'string'
    ? /^world-([1-5])-checkpoint-[1-4]$/.exec(save.checkpointId)
    : null;
  return Number.isInteger(save.worldIndex)
    && save.worldIndex >= 0
    && save.worldIndex < 5
    && checkpointMatch !== null
    && Number(checkpointMatch[1]) === save.worldIndex + 1
    && Number.isFinite(save.checkpointX)
    && save.checkpointX >= 0
    && save.checkpointX <= 20000
    && Number.isFinite(save.checkpointY)
    && save.checkpointY >= 0
    && save.checkpointY <= 2000
    && validProgress(save.progress);
};

app.get('/health', async (_request, response) => {
  try {
    await pool.query('SELECT 1');
    response.json({ status: 'ok' });
  } catch (error) {
    console.error('MySQL health check failed:', error);
    response.status(503).json({ status: 'unavailable' });
  }
});

app.post('/api/players', async (_request, response, next) => {
  try {
    const id = randomUUID();
    const token = randomBytes(32).toString('base64url');
    await pool.execute('INSERT INTO players (id, token_hash) VALUES (?, ?)', [id, hashToken(token)]);
    response.status(201).json({ id, token });
  } catch (error) {
    next(error);
  }
});

app.get('/api/saves', async (request, response, next) => {
  try {
    const playerId = await getPlayerId(request);
    if (!playerId) {
      response.status(401).json({ error: 'Profil de sauvegarde invalide.' });
      return;
    }

    const [rows] = await pool.execute(
      'SELECT world_index, checkpoint_id, checkpoint_x, checkpoint_y, progress_json, updated_at FROM game_saves WHERE player_id = ?',
      [playerId],
    );
    const row = rows[0];
    if (!row) {
      response.json({ save: null });
      return;
    }
    response.json({
      save: {
        worldIndex: row.world_index,
        checkpointId: row.checkpoint_id,
        checkpointX: Number(row.checkpoint_x),
        checkpointY: Number(row.checkpoint_y),
        progress: row.progress_json,
        savedAt: new Date(row.updated_at).toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

app.put('/api/saves', async (request, response, next) => {
  try {
    const playerId = await getPlayerId(request);
    if (!playerId) {
      response.status(401).json({ error: 'Profil de sauvegarde invalide.' });
      return;
    }
    const save = request.body?.save;
    if (!validSave(save)) {
      response.status(400).json({ error: 'Données de sauvegarde invalides.' });
      return;
    }

    await pool.execute(
      `INSERT INTO game_saves
        (player_id, world_index, checkpoint_id, checkpoint_x, checkpoint_y, progress_json)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         world_index = VALUES(world_index),
         checkpoint_id = VALUES(checkpoint_id),
         checkpoint_x = VALUES(checkpoint_x),
         checkpoint_y = VALUES(checkpoint_y),
         progress_json = VALUES(progress_json),
         updated_at = CURRENT_TIMESTAMP`,
      [
        playerId,
        save.worldIndex,
        save.checkpointId,
        save.checkpointX,
        save.checkpointY,
        JSON.stringify(save.progress),
      ],
    );
    response.json({ saved: true });
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error('Save API request failed:', error);
  response.status(500).json({ error: 'Erreur interne du serveur.' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Save API listening on port ${port}`);
});
