CREATE TABLE IF NOT EXISTS player_saves (
    player_id TEXT PRIMARY KEY,
    save_data JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
