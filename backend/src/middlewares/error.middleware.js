export function notFound(req, res) {
  res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  })
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || 500
  let message = err.message || 'Error interno del servidor'

  if (err.code === 'ER_DUP_ENTRY') {
    status = 409
    message = 'El recurso ya existe (valor duplicado)'
  } else if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    status = 409
    message = 'No se puede eliminar: tiene registros relacionados'
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    status = 400
    message = 'Referencia invalida: el registro relacionado no existe'
  }

  if (status >= 500) {
    console.error('[error]', err)
  }

  res.status(status).json({ error: message })
}
