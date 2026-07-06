const pool = require('../config/database');

async function diagnose(selectedSymptomIds) {
  const [rules] = await pool.query(`
    SELECT er.id, er.code, er.rule_name, d.id AS damage_id, d.code AS damage_code,
           d.name AS damage_name, d.cause, d.solution
    FROM expert_rules er
    JOIN damages d ON d.id = er.damage_id
  `);

  let best = null;
  for (const rule of rules) {
    const [details] = await pool.query('SELECT symptom_id FROM expert_rule_details WHERE rule_id = ?', [rule.id]);
    const ruleSymptomIds = details.map((detail) => detail.symptom_id);
    const matched = ruleSymptomIds.filter((id) => selectedSymptomIds.includes(id));
    const score = ruleSymptomIds.length ? (matched.length / ruleSymptomIds.length) * 100 : 0;

    const result = { ...rule, score: Math.round(score), matched_count: matched.length, total_symptoms: ruleSymptomIds.length };
    if (!best || result.score > best.score) best = result;
  }

  return best;
}

module.exports = { diagnose };
