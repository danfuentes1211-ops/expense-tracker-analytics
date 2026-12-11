import app from './app.js'
import { env } from './config/env.js'
import { testConnection } from './config/db.js'

async function start() {
  try {
    await testConnection()
    console.log('[db] Conexion a MySQL establecida')
  } catch (err) {
    console.error('[db] No se pudo conectar a MySQL:', err.message)
    process.exit(1)
  }

  app.listen(env.port, () => {
    console.log(`[api] Express escuchando en http://localhost:${env.port}/api`)
  })
}

start()
