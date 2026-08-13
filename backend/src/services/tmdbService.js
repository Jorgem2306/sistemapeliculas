// ===========================================
// Servicio TMDB - CineStream Backend
// Conexión con The Movie Database API v3
// Para películas y series de TV
// ===========================================

const axios = require('axios');
const { env } = require('../config/env');
const { obtenerConCache } = require('../utils/cache');

// Cliente HTTP configurado para TMDB
const tmdbApi = axios.create({
  baseURL: env.TMDB_BASE_URL,
  params: {
    api_key: env.TMDB_API_KEY,
    language: 'es-MX', // Respuestas en español por defecto
  },
  timeout: 10000, // 10 segundos de timeout
});

// ============================================
// PELÍCULAS
// ============================================

/**
 * Obtiene películas en tendencia (trending).
 * @param {string} ventanaTiempo - 'day' o 'week'
 * @param {number} pagina - Número de página
 */
async function obtenerPeliculasTendencia(ventanaTiempo = 'day', pagina = 1) {
  return obtenerConCache(
    `peliculas_tendencia_${ventanaTiempo}_${pagina}`,
    async () => {
      const { data } = await tmdbApi.get(`/trending/movie/${ventanaTiempo}`, {
        params: { page: pagina },
      });
      return data;
    },
    900 // Cache 15 minutos para trending
  );
}

/**
 * Obtiene películas populares.
 * @param {number} pagina - Número de página
 */
async function obtenerPeliculasPopulares(pagina = 1) {
  return obtenerConCache(
    `peliculas_populares_${pagina}`,
    async () => {
      const { data } = await tmdbApi.get('/movie/popular', {
        params: { page: pagina },
      });
      return data;
    }
  );
}

/**
 * Obtiene películas en cartelera (estrenos recientes).
 * @param {number} pagina - Número de página
 */
async function obtenerPeliculasEnCartelera(pagina = 1) {
  return obtenerConCache(
    `peliculas_cartelera_${pagina}`,
    async () => {
      const { data } = await tmdbApi.get('/movie/now_playing', {
        params: { page: pagina, region: 'MX' },
      });
      return data;
    },
    900
  );
}

/**
 * Obtiene películas mejor valoradas.
 * @param {number} pagina - Número de página
 */
async function obtenerPeliculasMejorValoradas(pagina = 1) {
  return obtenerConCache(
    `peliculas_mejor_valoradas_${pagina}`,
    async () => {
      const { data } = await tmdbApi.get('/movie/top_rated', {
        params: { page: pagina },
      });
      return data;
    }
  );
}

/**
 * Obtiene detalles completos de una película.
 * Usa append_to_response para obtener todo en una sola llamada.
 * @param {number} id - ID de TMDB de la película
 */
async function obtenerDetallePelicula(id) {
  return obtenerConCache(
    `pelicula_detalle_${id}`,
    async () => {
      const { data } = await tmdbApi.get(`/movie/${id}`, {
        params: {
          append_to_response: 'credits,videos,images,external_ids,recommendations,similar',
        },
      });
      return data;
    },
    3600 // Cache 1 hora para detalles
  );
}

// ============================================
// SERIES DE TV
// ============================================

/**
 * Obtiene series en tendencia.
 * @param {string} ventanaTiempo - 'day' o 'week'
 * @param {number} pagina - Número de página
 */
async function obtenerSeriesTendencia(ventanaTiempo = 'day', pagina = 1) {
  return obtenerConCache(
    `series_tendencia_${ventanaTiempo}_${pagina}`,
    async () => {
      const { data } = await tmdbApi.get(`/trending/tv/${ventanaTiempo}`, {
        params: { page: pagina },
      });
      return data;
    },
    900
  );
}

/**
 * Obtiene series populares.
 * @param {number} pagina - Número de página
 */
async function obtenerSeriesPopulares(pagina = 1) {
  return obtenerConCache(
    `series_populares_${pagina}`,
    async () => {
      const { data } = await tmdbApi.get('/tv/popular', {
        params: { page: pagina },
      });
      return data;
    }
  );
}

/**
 * Obtiene series emitiéndose hoy.
 * @param {number} pagina - Número de página
 */
async function obtenerSeriesAlAire(pagina = 1) {
  return obtenerConCache(
    `series_al_aire_${pagina}`,
    async () => {
      const { data } = await tmdbApi.get('/tv/airing_today', {
        params: { page: pagina },
      });
      return data;
    },
    900
  );
}

/**
 * Obtiene detalles completos de una serie.
 * @param {number} id - ID de TMDB de la serie
 */
async function obtenerDetalleSerie(id) {
  return obtenerConCache(
    `serie_detalle_${id}`,
    async () => {
      const { data } = await tmdbApi.get(`/tv/${id}`, {
        params: {
          append_to_response: 'credits,videos,images,external_ids,recommendations,similar',
        },
      });
      return data;
    },
    3600
  );
}

/**
 * Obtiene detalles de una temporada específica de una serie.
 * @param {number} serieId - ID de la serie
 * @param {number} temporada - Número de temporada
 */
async function obtenerTemporadaSerie(serieId, temporada) {
  return obtenerConCache(
    `serie_temporada_${serieId}_${temporada}`,
    async () => {
      const { data } = await tmdbApi.get(`/tv/${serieId}/season/${temporada}`);
      return data;
    },
    3600
  );
}

// ============================================
// BÚSQUEDA Y GÉNEROS
// ============================================

/**
 * Busca películas y/o series por texto.
 * @param {string} consulta - Texto de búsqueda
 * @param {string} tipo - 'movie', 'tv' o 'multi'
 * @param {number} pagina - Número de página
 */
async function buscar(consulta, tipo = 'multi', pagina = 1) {
  const { data } = await tmdbApi.get(`/search/${tipo}`, {
    params: { query: consulta, page: pagina },
  });
  return data;
}

/**
 * Obtiene la lista de géneros para películas o series.
 * @param {string} tipo - 'movie' o 'tv'
 */
async function obtenerGeneros(tipo = 'movie') {
  return obtenerConCache(
    `generos_${tipo}`,
    async () => {
      const { data } = await tmdbApi.get(`/genre/${tipo}/list`);
      return data.genres;
    },
    86400 // Cache 24 horas para géneros (rara vez cambian)
  );
}

/**
 * Descubre contenido por género y filtros.
 * @param {string} tipo - 'movie' o 'tv'
 * @param {object} filtros - Filtros adicionales (with_genres, year, etc.)
 * @param {number} pagina - Número de página
 */
async function descubrir(tipo = 'movie', filtros = {}, pagina = 1) {
  return obtenerConCache(
    `descubrir_${tipo}_${JSON.stringify(filtros)}_${pagina}`,
    async () => {
      const { data } = await tmdbApi.get(`/discover/${tipo}`, {
        params: {
          page: pagina,
          sort_by: 'popularity.desc',
          ...filtros,
        },
      });
      return data;
    }
  );
}

/**
 * Obtiene los IDs externos de un contenido (IMDb, etc).
 * @param {string} tipo - 'movie' o 'tv'
 * @param {number} id - ID de TMDB
 */
async function obtenerIdsExternos(tipo, id) {
  return obtenerConCache(
    `ids_externos_${tipo}_${id}`,
    async () => {
      const { data } = await tmdbApi.get(`/${tipo}/${id}/external_ids`);
      return data;
    },
    86400
  );
}

module.exports = {
  // Películas
  obtenerPeliculasTendencia,
  obtenerPeliculasPopulares,
  obtenerPeliculasEnCartelera,
  obtenerPeliculasMejorValoradas,
  obtenerDetallePelicula,
  // Series
  obtenerSeriesTendencia,
  obtenerSeriesPopulares,
  obtenerSeriesAlAire,
  obtenerDetalleSerie,
  obtenerTemporadaSerie,
  // Búsqueda y géneros
  buscar,
  obtenerGeneros,
  descubrir,
  obtenerIdsExternos,
};
