import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import * as authService from '../services/auth.service.js'

const SALT_ROUNDS = 10

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn },
  )
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {}

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email y password son obligatorios' })
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'La password debe tener al menos 6 caracteres' })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const existing = await authService.findByEmail(normalizedEmail)
    if (existing) {
      return res.status(409).json({ error: 'El email ya esta registrado' })
    }

    const passwordHash = await bcrypt.hash(String(password), SALT_ROUNDS)
    const user = await authService.createUser({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
    })

    return res.status(201).json({ user, token: signToken(user) })
  } catch (err) {
    return next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {}

    if (!email || !password) {
      return res.status(400).json({ error: 'email y password son obligatorios' })
    }

    const user = await authService.findByEmail(String(email).trim().toLowerCase())
    if (!user) {
      return res.status(401).json({ error: 'Credenciales invalidas' })
    }

    const passwordOk = await bcrypt.compare(String(password), user.password_hash)
    if (!passwordOk) {
      return res.status(401).json({ error: 'Credenciales invalidas' })
    }

    const publicUser = { id: user.id, name: user.name, email: user.email }
    return res.json({ user: publicUser, token: signToken(publicUser) })
  } catch (err) {
    return next(err)
  }
}

export async function me(req, res, next) {
  try {
    const user = await authService.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }
    return res.json({ user })
  } catch (err) {
    return next(err)
  }
}
