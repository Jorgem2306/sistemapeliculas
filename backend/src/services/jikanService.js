// ===========================================
// Servicio Jikan - CineStream Backend
// Conexión con Jikan API v4 (MyAnimeList no oficial)
// Para catálogo de anime
// ===========================================

const axios = require('axios');
const { obtenerConCache } = require('../utils/cache');

// Cliente HTTP configurado para Jikan API
// No requiere API key (API pública)
const jikanApi = axios.create({
  baseURL: 'https://api.jikan.moe/v4',
  timeout: 15000, // 15 segundos (Jikan puede ser lento)
});

// Cola de peticiones para respetar el rate limit de Jikan (3 req/seg)
let ultimaPeticion = 0;
const INTERVALO_MINIMO = 350; // ms entre peticiones

/**
 * Ejecuta una petición respetando el rate limit de Jikan.
 * @param {Function} peticionFn - Función que realiza la petición
 */
async function ejecutarConRateLimit(peticionFn) {
  const ahora = Date.now();
  const tiempoEspera = Math.max(0, INTERVALO_MINIMO - (ahora - ultimaPeticion));

  if (tiempoEspera > 0) {
    await new Promise(resolve => setTimeout(resolve, tiempoEspera));
  }

  ultimaPeticion = Date.now();
  return peticionFn();
}

// ============================================
// ANIME
// ============================================

/**
 * Obtiene los animes top (por score).
 * @param {string} filtro - 'airing', 'upcoming', 'bypopularity', 'favorite'
 * @param {number} pagina - Número de página
 * @param {number} limite - Resultados por página (máx 25)
 */
async function obtenerTopAnime(filtro = 'bypopularity', pagina = 1, limite = 20) {
  return obtenerConCache(
    `anime_top_${filtro}_${pagina}_${limite}`,
    async () => {
      const { data } = await ejecutarConRateLimit(() =>
        jikanApi.get('/top/anime', {
          params: { filter: filtro, page: pagina, limit: limite },
        })
      );
      return data;
    },
    1800 // Cache 30 minutos
  );
}

/**
 * Obtiene anime de la temporada actual.
 * @param {number} pagina - Número de página
 * @param {number} limite - Resultados por página
 */
async function obtenerAnimeTemporada(pagina = 1, limite = 20) {
  return obtenerConCache(
    `anime_temporada_actual_${pagina}_${limite}`,
    async () => {
      const { data } = await ejecutarConRateLimit(() =>
        jikanApi.get('/seasons/now', {
          params: { page: pagina, limit: limite },
        })
      );
      return data;
    },
    1800
  );
}

/**
 * Obtiene anime de una temporada específica.
 * @param {number} anio - Año
 * @param {string} temporada - 'winter', 'spring', 'summer', 'fall'
 * @param {number} pagina - Número de página
 */
async function obtenerAnimePorTemporada(anio, temporada, pagina = 1) {
  return obtenerConCache(
    `anime_temporada_${anio}_${temporada}_${pagina}`,
    async () => {
      const { data } = await ejecutarConRateLimit(() =>
        jikanApi.get(`/seasons/${anio}/${temporada}`, {
          params: { page: pagina },
        })
      );
      return data;
    },
    3600
  );
}

/**
 * Obtiene anime próximo a estrenar.
 * @param {number} pagina - Número de página
 */
async function obtenerAnimeProximo(pagina = 1) {
  return obtenerConCache(
    `anime_proximo_${pagina}`,
    async () => {
      const { data } = await ejecutarConRateLimit(() =>
        jikanApi.get('/seasons/upcoming', {
          params: { page: pagina },
        })
      );
      return data;
    },
    1800
  );
}

/**
 * Obtiene detalles completos de un anime por su ID de MAL.
 * @param {number} id - ID de MyAnimeList
 */
async function obtenerDetalleAnime(id) {
  return obtenerConCache(
    `anime_detalle_${id}`,
    async () => {
      const { data } = await ejecutarConRateLimit(() =>
        jikanApi.get(`/anime/${id}/full`)
      );
      return data;
    },
    3600
  );
}

/**
 * Obtiene los episodios de un anime.
 * @param {number} id - ID de MAL
 * @param {number} pagina - Número de página
 */
async function obtenerEpisodiosAnime(id, pagina = 1) {
  return obtenerConCache(
    `anime_episodios_${id}_${pagina}`,
    async () => {
      const { data } = await ejecutarConRateLimit(() =>
        jikanApi.get(`/anime/${id}/episodes`, {
          params: { page: pagina },
        })
      );
      return data;
    },
    3600
  );
}

/**
 * Busca anime por texto.
 * @param {string} consulta - Texto de búsqueda
 * @param {number} pagina - Número de página
 * @param {number} limite - Resultados por página
 * @param {object} filtros - Filtros adicionales (type, status, rating)
 */
async function buscarAnime(consulta, pagina = 1, limite = 20, filtros = {}) {
  const { data } = await ejecutarConRateLimit(() =>
    jikanApi.get('/anime', {
      params: {
        q: consulta,
        page: pagina,
        limit: limite,
        order_by: 'score',
        sort: 'desc',
        ...filtros,
      },
    })
  );
  return data;
}

/**
 * Obtiene los géneros disponibles de anime.
 */
async function obtenerGenerosAnime() {
  return obtenerConCache(
    'anime_generos',
    async () => {
      const { data } = await ejecutarConRateLimit(() =>
        jikanApi.get('/genres/anime')
      );
      return data;
    },
    86400 // Cache 24 horas
  );
}

/**
 * Obtiene recomendaciones basadas en un anime.
 * @param {number} id - ID de MAL
 */
async function obtenerRecomendacionesAnime(id) {
  return obtenerConCache(
    `anime_recomendaciones_${id}`,
    async () => {
      const { data } = await ejecutarConRateLimit(() =>
        jikanApi.get(`/anime/${id}/recommendations`)
      );
      return data;
    },
    3600
  );
}

module.exports = {
  obtenerTopAnime,
  obtenerAnimeTemporada,
  obtenerAnimePorTemporada,
  obtenerAnimeProximo,
  obtenerDetalleAnime,
  obtenerEpisodiosAnime,
  buscarAnime,
  obtenerGenerosAnime,
  obtenerRecomendacionesAnime,
};
