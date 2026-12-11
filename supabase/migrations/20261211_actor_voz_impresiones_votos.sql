-- =========================================================
-- WikiLupe · Migración 2026-12-11
-- Cambios aditivos: actor de voz, impresiones en relaciones y votos.
-- Ejecutar una sola vez en Supabase → SQL Editor → Run.
-- =========================================================

BEGIN;

-- 1) Actor de voz referente del personaje (máximo 50 caracteres en la app).
ALTER TABLE characters
  ADD COLUMN IF NOT EXISTS voice_actor TEXT NOT NULL DEFAULT '';

-- 2) Pequeña impresión del personaje sobre cada integrante del árbol
--    de relaciones (máximo 30 caracteres en la app).
ALTER TABLE relations
  ADD COLUMN IF NOT EXISTS impression TEXT NOT NULL DEFAULT '';

-- 3) Likes y dislikes por personaje. Un voto por usuario y personaje.
CREATE TABLE IF NOT EXISTS character_votes (
  id SERIAL PRIMARY KEY,
  character_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  value SMALLINT NOT NULL CHECK (value IN (1, -1)),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE (character_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_character_votes_character
  ON character_votes (character_id);

COMMIT;
