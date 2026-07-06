const pool = require('../config/database');

function createBaseModel(table, allowedFields) {
  return {
    async all() {
      const [rows] = await pool.query(`SELECT * FROM ${table} ORDER BY id ASC`);
      return rows;
    },

    async find(id) {
      const [rows] = await pool.query(`SELECT * FROM ${table} WHERE id = ? LIMIT 1`, [id]);
      return rows[0] || null;
    },

    async create(payload) {
      const data = pick(payload, allowedFields);
      const [result] = await pool.query(`INSERT INTO ${table} SET ?`, [data]);
      return this.find(result.insertId);
    },

    async update(id, payload) {
      const data = pick(payload, allowedFields);
      if (!Object.keys(data).length) return this.find(id);
      await pool.query(`UPDATE ${table} SET ? WHERE id = ?`, [data, id]);
      return this.find(id);
    },

    async remove(id) {
      const [result] = await pool.query(`DELETE FROM ${table} WHERE id = ?`, [id]);
      return result.affectedRows > 0;
    }
  };
}

function pick(payload, allowedFields) {
  return allowedFields.reduce((data, field) => {
    if (Object.prototype.hasOwnProperty.call(payload, field)) data[field] = payload[field];
    return data;
  }, {});
}

module.exports = createBaseModel;
