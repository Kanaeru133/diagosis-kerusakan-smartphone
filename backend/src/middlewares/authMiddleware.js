const jwt = require('jsonwebtoken');
const { error } = require('../utils/response');

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) return error(res, 'Token autentikasi tidak ditemukan', 401);

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'change_this_secret');
    return next();
  } catch (err) {
    return error(res, 'Token tidak valid atau kedaluwarsa', 401);
  }
}

module.exports = authMiddleware;
