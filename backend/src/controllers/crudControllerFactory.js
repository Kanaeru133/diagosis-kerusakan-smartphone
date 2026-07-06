const { success, error } = require('../utils/response');

function crudController(model, label, validate = () => null) {
  return {
    async index(req, res) {
      try {
        return success(res, await model.all(), `Data ${label} berhasil dimuat`);
      } catch (err) {
        return error(res, err.message);
      }
    },

    async show(req, res) {
      try {
        const data = await model.find(req.params.id);
        return data ? success(res, data) : error(res, `Data ${label} tidak ditemukan`, 404);
      } catch (err) {
        return error(res, err.message);
      }
    },

    async store(req, res) {
      try {
        const validationError = validate(req.body);
        if (validationError) return error(res, validationError, 422);
        return success(res, await model.create(req.body), `Data ${label} berhasil dibuat`, 201);
      } catch (err) {
        return error(res, err.message);
      }
    },

    async update(req, res) {
      try {
        const validationError = validate(req.body);
        if (validationError) return error(res, validationError, 422);
        return success(res, await model.update(req.params.id, req.body), `Data ${label} berhasil diperbarui`);
      } catch (err) {
        return error(res, err.message);
      }
    },

    async destroy(req, res) {
      try {
        const removed = await model.remove(req.params.id);
        return removed ? success(res, null, `Data ${label} berhasil dihapus`) : error(res, `Data ${label} tidak ditemukan`, 404);
      } catch (err) {
        return error(res, err.message);
      }
    }
  };
}

module.exports = crudController;
