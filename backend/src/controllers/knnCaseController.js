const crudController = require('./crudControllerFactory');
const knnCaseModel = require('../models/knnCaseModel');

module.exports = crudController(knnCaseModel, 'dataset KNN', (body) => {
  if (!body.code || !body.damage_id) return 'Kode kasus dan kerusakan wajib diisi';
  if (!Array.isArray(body.symptom_ids) || body.symptom_ids.length === 0) return 'Kasus KNN harus memiliki minimal 1 gejala';
  return null;
});
