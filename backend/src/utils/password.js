const crypto = require('crypto');
const bcrypt = require('bcryptjs');

async function verifyPassword(plain, storedHash) {
  if (!storedHash) return false;
  if (storedHash.startsWith('sha256$')) {
    return sha256(plain) === storedHash;
  }
  return bcrypt.compare(plain, storedHash);
}

function sha256(plain) {
  return `sha256$${crypto.createHash('sha256').update(plain).digest('hex')}`;
}

module.exports = { verifyPassword, sha256 };
