// ===========================================
// Servicio de Subtítulos - CineStream Backend
// Conexión con OpenSubtitles REST API v1
// Búsqueda y descarga de subtítulos .vtt
// ===========================================

const axios = require('axios');
const { env } = require('../config/env');
const { obtenerConCache } = require('../utils/cache');

// Cliente HTTP configurado para OpenSubtitles
const opensubsApi = axios.create({
  baseURL: env.OPENSUBTITLES_BASE_URL,
  headers: {
    'Api-Key': env.OPENSUBTITLES_API_KEY,
    'Content-Type': 'application/json',
    'User-Agent': 'CineStream v1.0',
  },
  timeout: 10000,
});

// Mapeo de códigos de idioma simplificados a ISO 639-1
const IDIOMAS = {
  'es': 'es',        // Español (genérico)
  'es-lat': 'es',    // Español Latino (se filtra igual por 'es')
  'es-es': 'es',     // Castellano
  'en': 'en',        // Inglés
  'pt': 'pt-BR',     // Portugués brasileño
  'fr': 'fr',        // Francés
  'it': 'it',        // Italiano
  'de': 'de',        // Alemán
  'ja': 'ja',        // Japonés
  'ko': 'ko',        // Coreano
};

/**
 * Busca subtítulos disponibles para un contenido.
 * @param {object} params - Parámetros de búsqueda
 * @param {string} [params.imdbId] - ID de IMDb (ej: 'tt0133093')
 * @param {number} [params.tmdbId] - ID de TMDB
 * @param {string} [params.idioma] - Código de idioma (es, en, pt, etc.)
 * @param {number} [params.temporada] - Número de temporada (para series)
 * @param {number} [params.episodio] - Número de episodio (para series)
 * @param {string} [params.tipo] - 'movie' o 'episode'
 */
async function buscarSubtitulos({ imdbId, tmdbId, idioma = 'es', temporada, episodio, tipo = 'movie' }) {
  const idiomaISO = IDIOMAS[idioma] || idioma;
  const claveCache = `subtitulos_${imdbId || tmdbId}_${idiomaISO}_${temporada}_${episodio}`;

  return obtenerConCache(
    claveCache,
    async () => {
      const params = {
        languages: idiomaISO,
        order_by: 'download_count',
        order_direction: 'desc',
      };

      // Agregar identificador (preferir IMDb ID si disponible)
      if (imdbId) {
        params.imdb_id = imdbId.replace('tt', ''); // OpenSubtitles espera solo números
      } else if (tmdbId) {
        params.tmdb_id = tmdbId;
      }

      // Agregar temporada/episodio si aplica
      if (temporada) params.season_number = temporada;
      if (episodio) params.episode_number = episodio;
      if (tipo) params.type = tipo;

      const { data } = await opensubsApi.get('/subtitles', { params });

      // Formatear respuesta para el frontend
      return {
        total: data.total_count || 0,
        subtitulos: (data.data || []).map(sub => ({
          id: sub.id,
          fileId: sub.attributes?.files?.[0]?.file_id,
          idioma: sub.attributes?.language,
          formato: sub.attributes?.format || 'srt',
          descargas: sub.attributes?.download_count,
          calificacion: sub.attributes?.ratings,
          nombre: sub.attributes?.release || sub.attributes?.files?.[0]?.file_name,
          fps: sub.attributes?.fps,
          escuchaSorda: sub.attributes?.hearing_impaired,
        })),
      };
    },
    1800 // Cache 30 minutos
  );
}

/**
 * Obtiene el enlace de descarga de un subtítulo específico.
 * Requiere autenticación de usuario (JWT) para descargas ilimitadas,
 * pero funciona con modo anónimo para 5 descargas/día.
 * @param {number} fileId - ID del archivo de subtítulo
 */
async function obtenerEnlaceDescarga(fileId) {
  try {
    const { data } = await opensubsApi.post('/download', {
      file_id: fileId,
      sub_format: 'webvtt', // Solicitar formato .vtt directamente
    });

    return {
      enlace: data.link,
      nombre: data.file_name,
      intentosRestantes: data.remaining,
    };
  } catch (error) {
    // Si falla la descarga en VTT, intentar SRT
    if (error.response?.status === 406) {
      const { data } = await opensubsApi.post('/download', {
        file_id: fileId,
      });
      return {
        enlace: data.link,
        nombre: data.file_name,
        intentosRestantes: data.remaining,
        formato: 'srt', // El frontend necesitará convertir a VTT
      };
    }
    throw error;
  }
}

/**
 * Obtiene los idiomas disponibles en OpenSubtitles.
 */
async function obtenerIdiomasDisponibles() {
  return obtenerConCache(
    'subtitulos_idiomas',
    async () => {
      const { data } = await opensubsApi.get('/infos/languages');
      return data.data;
    },
    86400 // Cache 24 horas
  );
}

module.exports = {
  buscarSubtitulos,
  obtenerEnlaceDescarga,
  obtenerIdiomasDisponibles,
  IDIOMAS,
};
