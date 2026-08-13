// ===========================================
// Cliente API - CineStream Frontend
// Wrapper de fetch para comunicación con el backend
// ===========================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * Realiza una petición HTTP al backend.
 * @param {string} endpoint - Ruta del endpoint (ej: '/movies/trending')
 * @param {object} opciones - Opciones adicionales de fetch
 * @returns {Promise<any>} Datos de la respuesta
 */
async function fetchAPI(endpoint, opciones = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...opciones.headers,
    },
    ...opciones,
  };

  try {
    const respuesta = await fetch(url, config);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(datos.error?.message || `Error HTTP ${respuesta.status}`);
    }

    return datos;
  } catch (error) {
    console.error(`Error en API [${endpoint}]:`, error.message);
    throw error;
  }
}

// ============================================
// PELÍCULAS
// ============================================

export const peliculasAPI = {
  trending: (timeWindow = 'day', page = 1) =>
    fetchAPI(`/movies/trending?time_window=${timeWindow}&page=${page}`),
  popular: (page = 1) =>
    fetchAPI(`/movies/popular?page=${page}`),
  enCartelera: (page = 1) =>
    fetchAPI(`/movies/now-playing?page=${page}`),
  mejorValoradas: (page = 1) =>
    fetchAPI(`/movies/top-rated?page=${page}`),
  detalle: (id) =>
    fetchAPI(`/movies/${id}`),
  buscar: (query, page = 1) =>
    fetchAPI(`/movies/search?q=${encodeURIComponent(query)}&page=${page}`),
  generos: () =>
    fetchAPI('/movies/genres'),
  descubrir: (filtros = {}) => {
    const params = new URLSearchParams(filtros).toString();
    return fetchAPI(`/movies/discover?${params}`);
  },
};

// ============================================
// SERIES
// ============================================

export const seriesAPI = {
  trending: (timeWindow = 'day', page = 1) =>
    fetchAPI(`/series/trending?time_window=${timeWindow}&page=${page}`),
  popular: (page = 1) =>
    fetchAPI(`/series/popular?page=${page}`),
  alAireHoy: (page = 1) =>
    fetchAPI(`/series/airing-today?page=${page}`),
  detalle: (id) =>
    fetchAPI(`/series/${id}`),
  temporada: (id, season) =>
    fetchAPI(`/series/${id}/season/${season}`),
  buscar: (query, page = 1) =>
    fetchAPI(`/series/search?q=${encodeURIComponent(query)}&page=${page}`),
  generos: () =>
    fetchAPI('/series/genres'),
};

// ============================================
// ANIME
// ============================================

export const animeAPI = {
  top: (filter = 'bypopularity', page = 1) =>
    fetchAPI(`/anime/top?filter=${filter}&page=${page}`),
  temporada: (page = 1) =>
    fetchAPI(`/anime/seasonal?page=${page}`),
  proximo: (page = 1) =>
    fetchAPI(`/anime/upcoming?page=${page}`),
  detalle: (id) =>
    fetchAPI(`/anime/${id}`),
  episodios: (id, page = 1) =>
    fetchAPI(`/anime/${id}/episodes?page=${page}`),
  buscar: (query, page = 1) =>
    fetchAPI(`/anime/search?q=${encodeURIComponent(query)}&page=${page}`),
  generos: () =>
    fetchAPI('/anime/genres'),
  recomendaciones: (id) =>
    fetchAPI(`/anime/${id}/recommendations`),
};

// ============================================
// SUBTÍTULOS
// ============================================

export const subtitulosAPI = {
  buscar: ({ imdbId, tmdbId, language = 'es', season, episode, type = 'movie' }) => {
    const params = new URLSearchParams();
    if (imdbId) params.set('imdb_id', imdbId);
    if (tmdbId) params.set('tmdb_id', tmdbId);
    params.set('language', language);
    if (season) params.set('season', season);
    if (episode) params.set('episode', episode);
    params.set('type', type);
    return fetchAPI(`/subtitles/search?${params.toString()}`);
  },
  descargar: (fileId) =>
    fetchAPI('/subtitles/download', {
      method: 'POST',
      body: JSON.stringify({ file_id: fileId }),
    }),
};

// ============================================
// PROVEEDORES
// ============================================

export const proveedoresAPI = {
  lista: (incluirAnime = false) =>
    fetchAPI(`/providers/list?anime=${incluirAnime}`),
  idiomas: () =>
    fetchAPI('/providers/languages'),
  embedUrl: ({ id, type = 'movie', season, episode, provider = 'proveedor1', language = 'es-lat' }) => {
    const params = new URLSearchParams({ id, type, provider, language });
    if (season) params.set('season', season);
    if (episode) params.set('episode', episode);
    return fetchAPI(`/providers/embed-url?${params.toString()}`);
  },
};

// ============================================
// BÚSQUEDA GLOBAL
// ============================================

export const busquedaGlobal = (query, page = 1) =>
  fetchAPI(`/search?q=${encodeURIComponent(query)}&page=${page}`);

// ============================================
// USUARIOS
// ============================================

export const usuariosAPI = {
  favoritos: {
    obtener: (userId, type) =>
      fetchAPI(`/users/${userId}/favorites${type ? `?type=${type}` : ''}`),
    agregar: (userId, data) =>
      fetchAPI(`/users/${userId}/favorites`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    eliminar: (userId, favoriteId) =>
      fetchAPI(`/users/${userId}/favorites/${favoriteId}`, { method: 'DELETE' }),
  },
  historial: {
    obtener: (userId, page = 1, limit = 20) =>
      fetchAPI(`/users/${userId}/history?page=${page}&limit=${limit}`),
    agregar: (userId, data) =>
      fetchAPI(`/users/${userId}/history`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  preferencias: {
    obtener: (userId) =>
      fetchAPI(`/users/${userId}/preferences`),
    actualizar: (userId, data) =>
      fetchAPI(`/users/${userId}/preferences`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
  },
};
