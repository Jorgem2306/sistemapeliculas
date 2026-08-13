// ===========================================
// Middleware de Manejo de Errores - CineStream
// Captura y formatea todos los errores de forma centralizada
// ===========================================

/**
 * Middleware de manejo de errores global.
 * Captura errores lanzados en cualquier ruta o middleware anterior.
 */
function manejarErrores(err, req, res, next) {
  // Log del error en consola para debugging
  console.error(`❌ Error [${req.method} ${req.path}]:`, err.message);

  // Determinar código de estado HTTP
  const statusCode = err.statusCode || err.status || 500;

  // Estructura de respuesta de error
  const respuesta = {
    success: false,
    error: {
      message: err.message || 'Error interno del servidor',
      code: err.code || 'INTERNAL_ERROR',
    },
  };

  // En desarrollo, incluir stack trace
  if (process.env.NODE_ENV === 'development') {
    respuesta.error.stack = err.stack;
  }

  res.status(statusCode).json(respuesta);
}

/**
 * Middleware para rutas no encontradas (404).
 */
function rutaNoEncontrada(req, res) {
  res.status(404).json({
    success: false,
    error: {
      message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
      code: 'NOT_FOUND',
    },
  });
}

module.exports = { manejarErrores, rutaNoEncontrada };
