// ===========================================
// Rutas de Películas - CineStream Backend
// Endpoints REST para el catálogo de películas
// ===========================================

const express = require('express');
const router = express.Router();
const tmdb = require('../services/tmdbService');
const { limitadorBusqueda } = require('../middleware/rateLimit');

// GET /api/movies/trending - Películas en tendencia
router.get('/trending', async (req, res, next) => {
  try {
    const { time_window = 'day', page = 1 } = req.query;
    const data = await tmdb.obtenerPeliculasTendencia(time_window, parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/movies/popular - Películas populares
router.get('/popular', async (req, res, next) => {
  try {
    const { page = 1 } = req.query;
    const data = await tmdb.obtenerPeliculasPopulares(parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/movies/now-playing - Películas en cartelera
router.get('/now-playing', async (req, res, next) => {
  try {
    const { page = 1 } = req.query;
    const data = await tmdb.obtenerPeliculasEnCartelera(parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/movies/top-rated - Películas mejor valoradas
router.get('/top-rated', async (req, res, next) => {
  try {
    const { page = 1 } = req.query;
    const data = await tmdb.obtenerPeliculasMejorValoradas(parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/movies/search - Buscar películas
router.get('/search', limitadorBusqueda, async (req, res, next) => {
  try {
    const { q, page = 1 } = req.query;
    if (!q) {
      return res.status(400).json({
        success: false,
        error: { message: 'El parámetro "q" es requerido', code: 'MISSING_QUERY' },
      });
    }
    const data = await tmdb.buscar(q, 'movie', parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/movies/genres - Géneros de películas
router.get('/genres', async (req, res, next) => {
  try {
    const data = await tmdb.obtenerGeneros('movie');
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/movies/discover - Descubrir películas por filtros
router.get('/discover', async (req, res, next) => {
  try {
    const { page = 1, genre, year, sort_by } = req.query;
    const filtros = {};
    if (genre) filtros.with_genres = genre;
    if (year) filtros.primary_release_year = year;
    if (sort_by) filtros.sort_by = sort_by;

    const data = await tmdb.descubrir('movie', filtros, parseInt(page));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/movies/:id - Detalle de una película
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await tmdb.obtenerDetallePelicula(parseInt(id));
    res.json({ success: true, data });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({
        success: false,
        error: { message: 'Película no encontrada', code: 'NOT_FOUND' },
      });
    }
    next(error);
  }
});

module.exports = router;
