import express from 'express';
import pg from 'pg';
import { isValidSave } from './saveValidation.js';

const { Pool } = pg;
const app = express();
const port = Number(process.env.PORT ?? 3000);
const pool = new Pool({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  database: process.env.DB_NAME ?? 'ashen_oath',
  user: process.env.DB_USER ?? 'ashen_oath',
  password: process.env.DB_PASSWORD ?? 'ashen-oath-dev',
});

app.use(express.json({ limit: '16kb' }));

app.get('/health', async (_request, response) => {
  try {
    await pool.query('SELECT 1');
    response.json({ status: 'ok' });
  } catch (error) {
    console.error('Healthcheck PostgreSQL échoué.', error);
    response.status(503).json({ error: 'database_unavailable' });
  }
});

app.get('/api/saves/local-player', async (_request, response) => {
  try {
    const result = await pool.query(
      'SELECT save_data FROM player_saves WHERE player_id = $1',
      ['local-player'],
    );
    if (result.rowCount === 0) {
      response.status(404).json({ error: 'save_not_found' });
      return;
    }
    response.json(result.rows[0].save_data);
  } catch (error) {
    console.error('Lecture de la sauvegarde impossible.', error);
    response.status(500).json({ error: 'save_read_failed' });
  }
});

app.put('/api/saves/local-player', async (request, response) => {
  if (!isValidSave(request.body)) {
    response.status(400).json({ error: 'invalid_save' });
    return;
  }

  try {
    await pool.query(
      `INSERT INTO player_saves (player_id, save_data, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (player_id)
       DO UPDATE SET save_data = EXCLUDED.save_data, updated_at = NOW()`,
      ['local-player', JSON.stringify(request.body)],
    );
    response.status(204).end();
  } catch (error) {
    console.error('Écriture de la sauvegarde impossible.', error);
    response.status(500).json({ error: 'save_write_failed' });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`API de sauvegarde prête sur le port ${port}.`);
});
