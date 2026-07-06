const crudController = require('./crudControllerFactory');
const damageModel = require('../models/damageModel');

module.exports = crudController(damageModel, 'kerusakan', (body) => {
  if (!body.code || !body.name || !body.cause || !body.solution) {
    return 'Kode, nama, penyebab, dan solusi wajib diisi';
  }
  return null;
});
