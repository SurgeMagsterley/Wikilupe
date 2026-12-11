const db = require('../config/database');

async function summary(characterId, userId) {
  const [totals, mine] = await Promise.all([
    db.query(`
      SELECT
        COUNT(*) FILTER (WHERE value = 1)::int AS likes,
        COUNT(*) FILTER (WHERE value = -1)::int AS dislikes
      FROM character_votes
      WHERE character_id = $1
    `, [characterId]),
    userId
      ? db.query(
        'SELECT value FROM character_votes WHERE character_id = $1 AND user_id = $2',
        [characterId, userId]
      )
      : Promise.resolve({ rows: [] })
  ]);

  return {
    likes: totals.rows[0] ? totals.rows[0].likes : 0,
    dislikes: totals.rows[0] ? totals.rows[0].dislikes : 0,
    myVote: mine.rows[0] ? mine.rows[0].value : 0
  };
}

/**
 * Guarda el voto del usuario. Si vuelve a pulsar el mismo botón, se quita.
 */
async function vote(characterId, userId, value) {
  const existing = await db.query(
    'SELECT value FROM character_votes WHERE character_id = $1 AND user_id = $2',
    [characterId, userId]
  );

  if (existing.rows[0] && existing.rows[0].value === value) {
    await db.query(
      'DELETE FROM character_votes WHERE character_id = $1 AND user_id = $2',
      [characterId, userId]
    );
    return 0;
  }

  await db.query(`
    INSERT INTO character_votes (character_id, user_id, value)
    VALUES ($1, $2, $3)
    ON CONFLICT (character_id, user_id)
    DO UPDATE SET value = EXCLUDED.value
  `, [characterId, userId, value]);

  return value;
}

module.exports = {
  summary,
  vote
};
