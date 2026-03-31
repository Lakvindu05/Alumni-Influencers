const db = require('../config/db');

async function findByEmail(email) {
  const [rows] = await db.query(
    'SELECT * FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0];
}

async function createUser({ email, passwordHash, firstName, lastName }) {
  const [result] = await db.query(
    `INSERT INTO users (email, password_hash, first_name, last_name)
     VALUES (?, ?, ?, ?)`,
    [email, passwordHash, firstName, lastName]
  );

  return result.insertId;
}

async function findById(id) {
  const [rows] = await db.query(
    'SELECT id, email, first_name, last_name, is_verified, created_on, modified_on FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0];
}

module.exports = {
  findByEmail,
  createUser,
  findById
};