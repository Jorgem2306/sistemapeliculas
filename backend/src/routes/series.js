// ===========================================
// Rutas de Series - CineStream Backend
// Endpoints REST para el catálogo de series TV
// ===========================================

const express = require('express');
const router = express.Router();
const tmdb = require('../services/tmdbService');
const { limitadorBusqueda } = require('../middleware/rateLimit');

// GET /api/series/trending - Series en tendencia
router.get('/trending', async (req, res, next) => {
  try {
    const { time_window = 'day', page = 1 } = req.query;
    const data = await tmdb.obtenerSeriesTendencia(time_window, parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/series/popular - Series populares
router.get('/popular', async (req, res, next) => {
  try {
    const { page = 1 } = req.query;
    const data = await tmdb.obtenerSeriesPopulares(parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/series/airing-today - Series emitiéndose hoy
router.get('/airing-today', async (req, res, next) => {
  try {
    const { page = 1 } = req.query;
    const data = await tmdb.obtenerSeriesAlAire(parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/series/search - Buscar series
router.get('/search', limitadorBusqueda, async (req, res, next) => {
  try {
    const { q, page = 1 } = req.query;
    if (!q) {
      return res.status(400).json({
        success: false,
        error: { message: 'El parámetro "q" es requerido', code: 'MISSING_QUERY' },
      });
    }
    const data = await tmdb.buscar(q, 'tv', parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/series/genres - Géneros de series
router.get('/genres', async (req, res, next) => {
  try {
    const data = await tmdb.obtenerGeneros('tv');
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/series/:id - Detalle de una serie
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await tmdb.obtenerDetalleSerie(parseInt(id));
    res.json({ success: true, data });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({
        success: false,
        error: { message: 'Serie no encontrada', code: 'NOT_FOUND' },
      });
    }
    next(error);
  }
});

// GET /api/series/:id/season/:season - Detalles de temporada
router.get('/:id/season/:season', async (req, res, next) => {
  try {
    const { id, season } = req.params;
    const data = await tmdb.obtenerTemporadaSerie(parseInt(id), parseInt(season));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
