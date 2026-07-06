const pool = require('../config/database');

async function create(payload) {
  const [result] = await pool.query(
    `INSERT INTO diagnosis_histories
     (user_name, selected_symptoms, expert_result, knn_result, final_damage_id, confidence_score, recommendation)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.user_name || 'Pengguna',
      JSON.stringify(payload.selected_symptoms),
      JSON.stringify(payload.expert_result),
      JSON.stringify(payload.knn_result),
      payload.final_damage_id,
      payload.confidence_score,
      payload.recommendation
    ]
  );
  return find(result.insertId);
}

async function all() {
  const [rows] = await pool.query(`
    SELECT dh.*, d.name AS final_damage_name
    FROM diagnosis_histories dh
    LEFT JOIN damages d ON d.id = dh.final_damage_id
    ORDER BY dh.id DESC
  `);
  return rows.map(parseJsonFields);
}

async function find(id) {
  const [rows] = await pool.query(`
    SELECT dh.*, d.name AS final_damage_name, d.cause, d.solution
    FROM diagnosis_histories dh
    LEFT JOIN damages d ON d.id = dh.final_damage_id
    WHERE dh.id = ?
    LIMIT 1
  `, [id]);
  return rows[0] ? parseJsonFields(rows[0]) : null;
}

function parseJsonFields(row) {
  return {
    ...row,
    selected_symptoms: safeParse(row.selected_symptoms, []),
    expert_result: safeParse(row.expert_result, null),
    knn_result: safeParse(row.knn_result, null)
  };
}

function safeParse(value, fallback) {
  try {
    return typeof value === 'string' ? JSON.parse(value) : value;
  } catch {
    return fallback;
  }
}

module.exports = { create, all, find };
