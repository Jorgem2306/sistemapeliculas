// ===========================================
// Rutas de Subtítulos - CineStream Backend
// Endpoints para búsqueda y descarga de subtítulos
// ===========================================

const express = require('express');
const router = express.Router();
const subtitleService = require('../services/subtitleService');

// GET /api/subtitles/search - Buscar subtítulos
router.get('/search', async (req, res, next) => {
  try {
    const { imdb_id, tmdb_id, language = 'es', season, episode, type = 'movie' } = req.query;

    if (!imdb_id && !tmdb_id) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Se requiere imdb_id o tmdb_id',
          code: 'MISSING_ID',
        },
      });
    }

    const data = await subtitleService.buscarSubtitulos({
      imdbId: imdb_id,
      tmdbId: tmdb_id ? parseInt(tmdb_id) : undefined,
      idioma: language,
      temporada: season ? parseInt(season) : undefined,
      episodio: episode ? parseInt(episode) : undefined,
      tipo: type,
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// POST /api/subtitles/download - Obtener enlace de descarga
router.post('/download', async (req, res, next) => {
  try {
    const { file_id } = req.body;

    if (!file_id) {
      return res.status(400).json({
        success: false,
        error: { message: 'Se requiere file_id', code: 'MISSING_FILE_ID' },
      });
    }

    const data = await subtitleService.obtenerEnlaceDescarga(parseInt(file_id));
    res.json({ success: true, data });
  } catch (error) {
    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        error: {
          message: 'Límite de descargas alcanzado. Intenta más tarde.',
          code: 'DOWNLOAD_LIMIT',
        },
      });
    }
    next(error);
  }
});

// GET /api/subtitles/languages - Idiomas disponibles
router.get('/languages', async (req, res, next) => {
  try {
    const data = await subtitleService.obtenerIdiomasDisponibles();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
