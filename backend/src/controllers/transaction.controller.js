import * as transactionService from '../services/transaction.service.js'
import * as categoryService from '../services/category.service.js'

const TYPES = ['income', 'expense']

function parseBody(body = {}) {
  return {
    categoryId: Number(body.category_id ?? body.categoryId),
    amount: Number(body.amount),
    type: body.type,
    description: body.description ?? null,
    transactionDate: body.transaction_date ?? body.transactionDate,
  }
}

async function buildValidPayload(userId, rawBody, res) {
  const parsed = parseBody(rawBody)

  if (!Number.isInteger(parsed.categoryId) || parsed.categoryId <= 0) {
    res.status(400).json({ error: 'category_id es obligatorio y debe ser un entero' })
    return null
  }

  const category = await categoryService.getById(userId, parsed.categoryId)
  if (!category) {
    res.status(404).json({ error: 'Categoria no encontrada para este usuario' })
    return null
  }

  const type = parsed.type ?? category.type
  if (!TYPES.includes(type)) {
    res.status(400).json({ error: "type debe ser 'income' o 'expense'" })
    return null
  }

  if (!Number.isFinite(parsed.amount) || parsed.amount <= 0) {
    res.status(400).json({ error: 'amount debe ser un numero mayor a 0' })
    return null
  }

  if (!parsed.transactionDate || Number.isNaN(Date.parse(parsed.transactionDate))) {
    res.status(400).json({ error: 'transaction_date es obligatorio (formato YYYY-MM-DD)' })
    return null
  }

  return { ...parsed, type }
}

export async function list(req, res, next) {
  try {
    const transactions = await transactionService.listByUser(req.user.id, {
      from: req.query.from,
      to: req.query.to,
      categoryId: req.query.category_id ? Number(req.query.category_id) : undefined,
      type: req.query.type,
    })
    return res.json({ transactions })
  } catch (err) {
    return next(err)
  }
}

export async function get(req, res, next) {
  try {
    const transaction = await transactionService.getById(req.user.id, Number(req.params.id))
    if (!transaction) {
      return res.status(404).json({ error: 'Transaccion no encontrada' })
    }
    return res.json({ transaction })
  } catch (err) {
    return next(err)
  }
}

export async function create(req, res, next) {
  try {
    const payload = await buildValidPayload(req.user.id, req.body, res)
    if (!payload) return

    const transaction = await transactionService.create(req.user.id, payload)
    return res.status(201).json({ transaction })
  } catch (err) {
    return next(err)
  }
}

export async function update(req, res, next) {
  try {
    const id = Number(req.params.id)
    const existing = await transactionService.getById(req.user.id, id)
    if (!existing) {
      return res.status(404).json({ error: 'Transaccion no encontrada' })
    }

    const merged = { ...existing, ...req.body }
    const payload = await buildValidPayload(req.user.id, merged, res)
    if (!payload) return

    const transaction = await transactionService.update(req.user.id, id, payload)
    return res.json({ transaction })
  } catch (err) {
    return next(err)
  }
}

export async function remove(req, res, next) {
  try {
    const removed = await transactionService.remove(req.user.id, Number(req.params.id))
    if (!removed) {
      return res.status(404).json({ error: 'Transaccion no encontrada' })
    }
    return res.json({ deleted: true })
  } catch (err) {
    return next(err)
  }
}
