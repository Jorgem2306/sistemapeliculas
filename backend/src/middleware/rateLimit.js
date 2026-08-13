// ===========================================
// Middleware de Rate Limiting - CineStream
// Previene abuso de la API limitando peticiones por IP
// ===========================================

const rateLimit = require('express-rate-limit');

// Límite general: 100 peticiones por minuto por IP
const limitadorGeneral = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 100,
  message: {
    success: false,
    error: {
      message: 'Demasiadas peticiones. Intenta de nuevo en un minuto.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Límite para búsquedas: 30 peticiones por minuto por IP
const limitadorBusqueda = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: {
    success: false,
    error: {
      message: 'Demasiadas búsquedas. Intenta de nuevo en un minuto.',
      code: 'SEARCH_RATE_LIMIT_EXCEEDED',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { limitadorGeneral, limitadorBusqueda };
