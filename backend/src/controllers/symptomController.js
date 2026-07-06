const crudController = require('./crudControllerFactory');
const symptomModel = require('../models/symptomModel');

module.exports = crudController(symptomModel, 'gejala', (body) => {
  if (!body.code || !body.name) return 'Kode dan nama gejala wajib diisi';
  return null;
});
