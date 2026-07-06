const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { success, error } = require('../utils/response');
const { verifyPassword } = require('../utils/password');

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return error(res, 'Email dan password wajib diisi', 422);

    const user = await userModel.findByEmail(email);
    if (!user || !(await verifyPassword(password, user.password))) {
      return error(res, 'Email atau password salah', 401);
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'change_this_secret', {
      expiresIn: '8h'
    });

    return success(res, { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } }, 'Login berhasil');
  } catch (err) {
    return error(res, err.message);
  }
}

function logout(req, res) {
  return success(res, null, 'Logout berhasil');
}

module.exports = { login, logout };
