const pool = require('../config/database');

async function diagnose(selectedSymptomIds, k = Number(process.env.KNN_K || 3)) {
  const [symptoms] = await pool.query('SELECT id FROM symptoms ORDER BY id ASC');
  const allSymptomIds = symptoms.map((symptom) => symptom.id);
  const inputVector = vectorize(allSymptomIds, selectedSymptomIds);

  const [cases] = await pool.query(`
    SELECT kc.id, kc.code, kc.damage_id, d.code AS damage_code, d.name AS damage_name, d.cause, d.solution
    FROM knn_cases kc
    JOIN damages d ON d.id = kc.damage_id
  `);

  const distances = [];
  for (const item of cases) {
    const [details] = await pool.query('SELECT symptom_id FROM knn_case_details WHERE case_id = ? AND value = 1', [item.id]);
    const caseVector = vectorize(allSymptomIds, details.map((detail) => detail.symptom_id));
    distances.push({ ...item, distance: hammingDistance(inputVector, caseVector) });
  }

  const neighbors = distances.sort((a, b) => a.distance - b.distance).slice(0, k);
  const votes = new Map();
  for (const neighbor of neighbors) {
    const current = votes.get(neighbor.damage_id) || { ...neighbor, votes: 0, distance_total: 0 };
    current.votes += 1;
    current.distance_total += neighbor.distance;
    votes.set(neighbor.damage_id, current);
  }

  const winner = [...votes.values()].sort((a, b) => b.votes - a.votes || a.distance_total - b.distance_total)[0] || null;
  if (!winner) return null;

  const score = Math.max(0, Math.round((winner.votes / Math.max(k, 1)) * 100 - winner.distance_total));
  return {
    damage_id: winner.damage_id,
    damage_code: winner.damage_code,
    damage_name: winner.damage_name,
    cause: winner.cause,
    solution: winner.solution,
    score,
    k,
    neighbors
  };
}

function vectorize(allSymptomIds, activeIds) {
  return allSymptomIds.map((id) => (activeIds.includes(id) ? 1 : 0));
}

function hammingDistance(a, b) {
  return a.reduce((total, value, index) => total + (value === b[index] ? 0 : 1), 0);
}

module.exports = { diagnose };
