const crudController = require('./crudControllerFactory');
const expertRuleModel = require('../models/expertRuleModel');

module.exports = crudController(expertRuleModel, 'rule sistem pakar', (body) => {
  if (!body.code || !body.damage_id || !body.rule_name) return 'Kode, kerusakan, dan nama rule wajib diisi';
  if (!Array.isArray(body.symptom_ids) || body.symptom_ids.length === 0) return 'Rule harus memiliki minimal 1 gejala';
  return null;
});
