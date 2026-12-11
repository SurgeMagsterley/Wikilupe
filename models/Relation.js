const db = require('../config/database');

async function listByCharacter(characterId) {
  const result = await db.query(`
    SELECT r.*,
           rc.name AS related_name,
           rc.role AS related_role,
           u.username AS related_username,
           (SELECT i.filename FROM character_images i
             WHERE i.character_id = rc.id
             ORDER BY i.is_primary DESC, i.position ASC, i.id ASC LIMIT 1) AS related_cover
    FROM relations r
    LEFT JOIN characters rc ON rc.id = r.related_character_id
    LEFT JOIN users u ON u.id = rc.user_id
    WHERE r.character_id = $1
    ORDER BY r.id ASC
  `, [characterId]);
  return result.rows;
}

async function findById(id) {
  const result = await db.query('SELECT * FROM relations WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function add(characterId, relationType, relatedCharacterId, externalName, impression) {
  await db.query(`
    INSERT INTO relations (character_id, related_character_id, external_name, impression, relation_type)
    VALUES ($1, $2, $3, $4, $5)
  `, [characterId, relatedCharacterId || null, externalName || null, impression || '', relationType]);
}

async function updateImpression(id, characterId, impression) {
  const result = await db.query(`
    UPDATE relations
    SET impression = $1
    WHERE id = $2 AND character_id = $3
    RETURNING id
  `, [impression || '', id, characterId]);
  return result.rows[0] || null;
}

async function remove(id, characterId) {
  await db.query('DELETE FROM relations WHERE id = $1 AND character_id = $2', [id, characterId]);
}

async function count() {
  const result = await db.query('SELECT COUNT(*) AS total FROM relations');
  return parseInt(result.rows[0].total, 10);
}

module.exports = {
  listByCharacter,
  findById,
  add,
  updateImpression,
  remove,
  count
};
