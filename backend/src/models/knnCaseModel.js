const pool = require('../config/database');

async function all() {
  const [cases] = await pool.query(`
    SELECT kc.*, d.name AS damage_name
    FROM knn_cases kc
    JOIN damages d ON d.id = kc.damage_id
    ORDER BY kc.id DESC
  `);
  return attachSymptoms(cases);
}

async function find(id) {
  const [rows] = await pool.query('SELECT * FROM knn_cases WHERE id = ? LIMIT 1', [id]);
  if (!rows[0]) return null;
  return (await attachSymptoms(rows))[0];
}

async function create(payload) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      'INSERT INTO knn_cases (code, damage_id, description) VALUES (?, ?, ?)',
      [payload.code, payload.damage_id, payload.description || null]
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
    await conn.query('UPDATE knn_cases SET code = ?, damage_id = ?, description = ? WHERE id = ?', [
      payload.code,
      payload.damage_id,
      payload.description || null,
      id
    ]);
    if (Array.isArray(payload.symptom_ids)) {
      await conn.query('DELETE FROM knn_case_details WHERE case_id = ?', [id]);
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
  const [result] = await pool.query('DELETE FROM knn_cases WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function saveDetails(conn, caseId, symptomIds) {
  for (const symptomId of symptomIds) {
    await conn.query('INSERT INTO knn_case_details (case_id, symptom_id, value) VALUES (?, ?, 1)', [caseId, symptomId]);
  }
}

async function attachSymptoms(cases) {
  for (const item of cases) {
    const [symptoms] = await pool.query(
      `SELECT s.id, s.code, s.name, kcd.value
       FROM knn_case_details kcd
       JOIN symptoms s ON s.id = kcd.symptom_id
       WHERE kcd.case_id = ? AND kcd.value = 1
       ORDER BY s.code`,
      [item.id]
    );
    item.symptoms = symptoms;
    item.symptom_ids = symptoms.map((symptom) => symptom.id);
  }
  return cases;
}

module.exports = { all, find, create, update, remove };
