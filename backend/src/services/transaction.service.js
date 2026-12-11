import { pool } from '../config/db.js'

const BASE_SELECT = `
  SELECT t.id, t.user_id, t.category_id, c.name AS category_name,
         t.amount, t.type, t.description, t.transaction_date, t.created_at
  FROM transactions t
  JOIN categories c ON c.id = t.category_id`

export async function listByUser(userId, filters = {}) {
  const where = ['t.user_id = ?']
  const params = [userId]

  if (filters.from) {
    where.push('t.transaction_date >= ?')
    params.push(filters.from)
  }
  if (filters.to) {
    where.push('t.transaction_date <= ?')
    params.push(filters.to)
  }
  if (filters.categoryId) {
    where.push('t.category_id = ?')
    params.push(filters.categoryId)
  }
  if (filters.type) {
    where.push('t.type = ?')
    params.push(filters.type)
  }

  const [rows] = await pool.query(
    `${BASE_SELECT} WHERE ${where.join(' AND ')} ORDER BY t.transaction_date DESC, t.id DESC`,
    params,
  )
  return rows
}

export async function getById(userId, id) {
  const [rows] = await pool.query(
    `${BASE_SELECT} WHERE t.id = ? AND t.user_id = ? LIMIT 1`,
    [id, userId],
  )
  return rows[0] ?? null
}

export async function create(userId, data) {
  const [result] = await pool.query(
    `INSERT INTO transactions (user_id, category_id, amount, type, description, transaction_date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, data.categoryId, data.amount, data.type, data.description ?? null, data.transactionDate],
  )
  return getById(userId, result.insertId)
}

export async function update(userId, id, data) {
  await pool.query(
    `UPDATE transactions
     SET category_id = ?, amount = ?, type = ?, description = ?, transaction_date = ?
     WHERE id = ? AND user_id = ?`,
    [data.categoryId, data.amount, data.type, data.description ?? null, data.transactionDate, id, userId],
  )
  return getById(userId, id)
}

export async function remove(userId, id) {
  const [result] = await pool.query(
    'DELETE FROM transactions WHERE id = ? AND user_id = ?',
    [id, userId],
  )
  return result.affectedRows > 0
}
