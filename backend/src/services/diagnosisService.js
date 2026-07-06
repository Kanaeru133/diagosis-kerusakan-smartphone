const pool = require('../config/database');
const expertSystemService = require('./expertSystemService');
const knnService = require('./knnService');
const diagnosisModel = require('../models/diagnosisModel');

async function runDiagnosis({ user_name, symptom_ids }) {
  if (!Array.isArray(symptom_ids) || symptom_ids.length < 2) {
    const err = new Error('Pilih minimal 2 gejala untuk melakukan diagnosa.');
    err.statusCode = 422;
    throw err;
  }

  const selectedIds = symptom_ids.map(Number);
  const [selectedSymptoms] = await pool.query(
    `SELECT id, code, name, weight FROM symptoms WHERE id IN (${selectedIds.map(() => '?').join(',')}) ORDER BY code`,
    selectedIds
  );

  const expert = await expertSystemService.diagnose(selectedIds);
  const knn = await knnService.diagnose(selectedIds);
  const final = await mergeResults(expert, knn);

  const history = await diagnosisModel.create({
    user_name,
    selected_symptoms: selectedSymptoms,
    expert_result: expert,
    knn_result: { ...knn, neighbors: (knn?.neighbors || []).slice(0, 5) },
    final_damage_id: final.damage.id,
    confidence_score: final.confidence_score,
    recommendation: final.recommendation
  });

  return {
    history_id: history.id,
    selected_symptoms: selectedSymptoms,
    expert_result: expert,
    knn_result: knn,
    final_result: final
  };
}

async function mergeResults(expert, knn) {
  if (!expert && !knn) {
    const err = new Error('Dataset diagnosa belum tersedia.');
    err.statusCode = 500;
    throw err;
  }

  const sameDamage = expert && knn && expert.damage_id === knn.damage_id;
  const expertScore = expert?.score || 0;
  const knnScore = knn?.score || 0;
  const chosenId = sameDamage || expertScore >= knnScore ? expert?.damage_id : knn?.damage_id;
  const finalScore = Math.min(99, Math.round(0.6 * expertScore + 0.4 * knnScore + (sameDamage ? 8 : 0)));

  const [rows] = await pool.query('SELECT * FROM damages WHERE id = ? LIMIT 1', [chosenId]);
  const damage = rows[0];

  return {
    damage,
    confidence_score: finalScore,
    recommendation: damage.solution,
    conclusion: sameDamage
      ? `Berdasarkan kecocokan aturan dan kemiripan kasus, perangkat kemungkinan mengalami ${damage.name}.`
      : `Hasil akhir dipilih berdasarkan skor tertinggi dari kombinasi sistem pakar dan KNN, yaitu ${damage.name}.`
  };
}

module.exports = { runDiagnosis };
