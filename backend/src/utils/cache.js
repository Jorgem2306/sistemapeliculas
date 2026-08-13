// ===========================================
// Sistema de Cache en Memoria - CineStream
// Reduce llamadas repetidas a APIs externas
// ===========================================

const NodeCache = require('node-cache');
const { env } = require('../config/env');

// Instancia de cache con TTL configurable
const cache = new NodeCache({
  stdTTL: env.CACHE_TTL,       // Tiempo de vida por defecto (30 min)
  checkperiod: 120,             // Revisar expiración cada 2 minutos
  useClones: false,             // No clonar objetos (mejor rendimiento)
  maxKeys: 500,                 // Máximo de entradas en cache
});

/**
 * Wrapper para obtener datos con cache.
 * Si los datos están en cache, los retorna directamente.
 * Si no, ejecuta la función fetchFn, guarda el resultado y lo retorna.
 * 
 * @param {string} clave - Clave única para identificar los datos en cache
 * @param {Function} fetchFn - Función asíncrona que obtiene los datos frescos
 * @param {number} [ttl] - TTL personalizado en segundos (opcional)
 * @returns {Promise<any>} Los datos (desde cache o frescos)
 */
async function obtenerConCache(clave, fetchFn, ttl = null) {
  // Intentar obtener del cache
  const datosEnCache = cache.get(clave);
  if (datosEnCache !== undefined) {
    return datosEnCache;
  }

  // Si no está en cache, obtener datos frescos
  const datosFrescos = await fetchFn();

  // Guardar en cache
  if (ttl) {
    cache.set(clave, datosFrescos, ttl);
  } else {
    cache.set(clave, datosFrescos);
  }

  return datosFrescos;
}

/**
 * Limpia todo el cache.
 */
function limpiarCache() {
  cache.flushAll();
  console.log('🗑️  Cache limpiado completamente');
}

/**
 * Obtiene estadísticas del cache.
 */
function estadisticasCache() {
  return cache.getStats();
}

module.exports = { obtenerConCache, limpiarCache, estadisticasCache, cache };
