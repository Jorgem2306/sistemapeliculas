// ===========================================
// Rutas de Anime - CineStream Backend
// Endpoints REST para el catálogo de anime (Jikan)
// ===========================================

const express = require('express');
const router = express.Router();
const jikan = require('../services/jikanService');
const { limitadorBusqueda } = require('../middleware/rateLimit');

// GET /api/anime/top - Top anime por popularidad
router.get('/top', async (req, res, next) => {
  try {
    const { filter = 'bypopularity', page = 1, limit = 20 } = req.query;
    const data = await jikan.obtenerTopAnime(filter, parseInt(page), parseInt(limit));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/anime/seasonal - Anime de la temporada actual
router.get('/seasonal', async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const data = await jikan.obtenerAnimeTemporada(parseInt(page), parseInt(limit));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/anime/season/:year/:season - Anime de temporada específica
router.get('/season/:year/:season', async (req, res, next) => {
  try {
    const { year, season } = req.params;
    const { page = 1 } = req.query;
    const data = await jikan.obtenerAnimePorTemporada(parseInt(year), season, parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/anime/upcoming - Anime próximo a estrenar
router.get('/upcoming', async (req, res, next) => {
  try {
    const { page = 1 } = req.query;
    const data = await jikan.obtenerAnimeProximo(parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/anime/search - Buscar anime
router.get('/search', limitadorBusqueda, async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20, type, status, rating } = req.query;
    if (!q) {
      return res.status(400).json({
        success: false,
        error: { message: 'El parámetro "q" es requerido', code: 'MISSING_QUERY' },
      });
    }
    const filtros = {};
    if (type) filtros.type = type;
    if (status) filtros.status = status;
    if (rating) filtros.rating = rating;

    const data = await jikan.buscarAnime(q, parseInt(page), parseInt(limit), filtros);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/anime/genres - Géneros de anime
router.get('/genres', async (req, res, next) => {
  try {
    const data = await jikan.obtenerGenerosAnime();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/anime/:id - Detalle de un anime
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await jikan.obtenerDetalleAnime(parseInt(id));
    res.json({ success: true, data });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({
        success: false,
        error: { message: 'Anime no encontrado', code: 'NOT_FOUND' },
      });
    }
    next(error);
  }
});

// GET /api/anime/:id/episodes - Episodios de un anime
router.get('/:id/episodes', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page = 1 } = req.query;
    const data = await jikan.obtenerEpisodiosAnime(parseInt(id), parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/anime/:id/recommendations - Recomendaciones
router.get('/:id/recommendations', async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await jikan.obtenerRecomendacionesAnime(parseInt(id));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
