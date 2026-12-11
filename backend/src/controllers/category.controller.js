import * as categoryService from '../services/category.service.js'

const TYPES = ['income', 'expense']

function parseBody(body = {}) {
  return {
    name: typeof body.name === 'string' ? body.name.trim() : '',
    type: body.type,
    monthlyLimit: body.monthly_limit ?? body.monthlyLimit ?? null,
  }
}

function isValidLimit(value) {
  if (value === null || value === undefined) return true
  const number = Number(value)
  return Number.isFinite(number) && number >= 0
}

export async function list(req, res, next) {
  try {
    const categories = await categoryService.listByUser(req.user.id)
    return res.json({ categories })
  } catch (err) {
    return next(err)
  }
}

export async function get(req, res, next) {
  try {
    const category = await categoryService.getById(req.user.id, Number(req.params.id))
    if (!category) {
      return res.status(404).json({ error: 'Categoria no encontrada' })
    }
    return res.json({ category })
  } catch (err) {
    return next(err)
  }
}

export async function create(req, res, next) {
  try {
    const { name, type, monthlyLimit } = parseBody(req.body)

    if (!name || !TYPES.includes(type)) {
      return res.status(400).json({ error: "name y type ('income'|'expense') son obligatorios" })
    }
    if (!isValidLimit(monthlyLimit)) {
      return res.status(400).json({ error: 'monthly_limit debe ser un numero mayor o igual a 0' })
    }

    const category = await categoryService.create(req.user.id, { name, type, monthlyLimit })
    return res.status(201).json({ category })
  } catch (err) {
    return next(err)
  }
}

export async function update(req, res, next) {
  try {
    const id = Number(req.params.id)
    const existing = await categoryService.getById(req.user.id, id)
    if (!existing) {
      return res.status(404).json({ error: 'Categoria no encontrada' })
    }

    const merged = { ...existing, ...req.body }
    const { name, type, monthlyLimit } = parseBody(merged)

    if (!name || !TYPES.includes(type)) {
      return res.status(400).json({ error: "name y type ('income'|'expense') son obligatorios" })
    }
    if (!isValidLimit(monthlyLimit)) {
      return res.status(400).json({ error: 'monthly_limit debe ser un numero mayor o igual a 0' })
    }

    const category = await categoryService.update(req.user.id, id, { name, type, monthlyLimit })
    return res.json({ category })
  } catch (err) {
    return next(err)
  }
}

export async function remove(req, res, next) {
  try {
    const removed = await categoryService.remove(req.user.id, Number(req.params.id))
    if (!removed) {
      return res.status(404).json({ error: 'Categoria no encontrada' })
    }
    return res.json({ deleted: true })
  } catch (err) {
    return next(err)
  }
}
