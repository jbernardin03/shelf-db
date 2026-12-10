const { pool } = require('../db');

async function listByUser(userId) {
  const { rows } = await pool.query(
    'SELECT * FROM books WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return rows;
}

async function create(userId, { title, author, cover_url, status, notes }) {
  const { rows } = await pool.query(
    `INSERT INTO books (user_id, title, author, cover_url, status, notes)
     VALUES ($1, $2, $3, $4, COALESCE($5, 'want_to_read'), COALESCE($6, ''))
     RETURNING *`,
    [userId, title, author || null, cover_url || null, status || null, notes ?? null]
  );
  return rows[0];
}

async function update(id, userId, { status, notes }) {
  const { rows } = await pool.query(
    `UPDATE books
     SET status = COALESCE($1, status), notes = COALESCE($2, notes)
     WHERE id = $3 AND user_id = $4
     RETURNING *`,
    [status ?? null, notes ?? null, id, userId]
  );
  return rows[0];
}

async function remove(id, userId) {
  const { rowCount } = await pool.query(
    'DELETE FROM books WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return rowCount > 0;
}

module.exports = { listByUser, create, update, remove };
