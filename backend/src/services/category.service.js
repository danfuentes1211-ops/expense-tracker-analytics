import { pool } from '../config/db.js'

const COLUMNS = 'id, user_id, name, type, monthly_limit, created_at'

export async function listByUser(userId) {
  const [rows] = await pool.query(
    `SELECT ${COLUMNS} FROM categories WHERE user_id = ? ORDER BY name ASC`,
    [userId],
  )
  return rows
}

export async function getById(userId, id) {
  const [rows] = await pool.query(
    `SELECT ${COLUMNS} FROM categories WHERE id = ? AND user_id = ? LIMIT 1`,
    [id, userId],
  )
  return rows[0] ?? null
}

export async function create(userId, { name, type, monthlyLimit }) {
  const [result] = await pool.query(
    'INSERT INTO categories (user_id, name, type, monthly_limit) VALUES (?, ?, ?, ?)',
    [userId, name, type, monthlyLimit ?? null],
  )
  return getById(userId, result.insertId)
}

export async function update(userId, id, { name, type, monthlyLimit }) {
  await pool.query(
    'UPDATE categories SET name = ?, type = ?, monthly_limit = ? WHERE id = ? AND user_id = ?',
    [name, type, monthlyLimit ?? null, id, userId],
  )
  return getById(userId, id)
}

export async function remove(userId, id) {
  const [result] = await pool.query(
    'DELETE FROM categories WHERE id = ? AND user_id = ?',
    [id, userId],
  )
  return result.affectedRows > 0
}
