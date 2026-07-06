const diagnosisService = require('../services/diagnosisService');
const diagnosisModel = require('../models/diagnosisModel');
const { success, error } = require('../utils/response');

async function diagnose(req, res) {
  try {
    const result = await diagnosisService.runDiagnosis(req.body);
    return success(res, result, 'Diagnosa berhasil diproses', 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

async function histories(req, res) {
  try {
    return success(res, await diagnosisModel.all(), 'Riwayat diagnosa berhasil dimuat');
  } catch (err) {
    return error(res, err.message);
  }
}

async function detail(req, res) {
  try {
    const data = await diagnosisModel.find(req.params.id);
    return data ? success(res, data) : error(res, 'Riwayat diagnosa tidak ditemukan', 404);
  } catch (err) {
    return error(res, err.message);
  }
}

module.exports = { diagnose, histories, detail };
