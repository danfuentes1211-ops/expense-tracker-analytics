import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export function authRequired(req, res, next) {
  const header = req.headers.authorization ?? ''
  const [scheme, token] = header.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Token no proporcionado' })
  }

  try {
    req.user = jwt.verify(token, env.jwt.secret)
    return next()
  } catch {
    return res.status(401).json({ error: 'Token invalido o expirado' })
  }
}
