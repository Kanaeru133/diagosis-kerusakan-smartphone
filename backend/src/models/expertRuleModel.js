const pool = require('../config/database');

async function all() {
  const [rules] = await pool.query(`
    SELECT er.*, d.name AS damage_name
    FROM expert_rules er
    JOIN damages d ON d.id = er.damage_id
    ORDER BY er.id DESC
  `);
  return attachSymptoms(rules);
}

async function find(id) {
  const [rows] = await pool.query('SELECT * FROM expert_rules WHERE id = ? LIMIT 1', [id]);
  if (!rows[0]) return null;
  return (await attachSymptoms(rows))[0];
}

async function create(payload) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      'INSERT INTO expert_rules (code, damage_id, rule_name) VALUES (?, ?, ?)',
      [payload.code, payload.damage_id, payload.rule_name]
    );
    await saveDetails(conn, result.insertId, payload.symptom_ids || []);
    await conn.commit();
    return find(result.insertId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function update(id, payload) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('UPDATE expert_rules SET code = ?, damage_id = ?, rule_name = ? WHERE id = ?', [
      payload.code,
      payload.damage_id,
      payload.rule_name,
      id
    ]);
    if (Array.isArray(payload.symptom_ids)) {
      await conn.query('DELETE FROM expert_rule_details WHERE rule_id = ?', [id]);
      await saveDetails(conn, id, payload.symptom_ids);
    }
    await conn.commit();
    return find(id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM expert_rules WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function saveDetails(conn, ruleId, symptomIds) {
  for (const symptomId of symptomIds) {
    await conn.query('INSERT INTO expert_rule_details (rule_id, symptom_id) VALUES (?, ?)', [ruleId, symptomId]);
  }
}

async function attachSymptoms(rules) {
  for (const rule of rules) {
    const [symptoms] = await pool.query(
      `SELECT s.id, s.code, s.name
       FROM expert_rule_details erd
       JOIN symptoms s ON s.id = erd.symptom_id
       WHERE erd.rule_id = ?
       ORDER BY s.code`,
      [rule.id]
    );
    rule.symptoms = symptoms;
    rule.symptom_ids = symptoms.map((symptom) => symptom.id);
  }
  return rules;
}

module.exports = { all, find, create, update, remove };
