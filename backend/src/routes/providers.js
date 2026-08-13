// ===========================================
// Rutas de Proveedores - CineStream Backend
// Endpoints para generar URLs de embed de video
// ===========================================

const express = require('express');
const router = express.Router();
const providerService = require('../services/providerService');

// GET /api/providers/list - Lista de proveedores disponibles
router.get('/list', (req, res) => {
  const { anime = 'false' } = req.query;
  const proveedores = providerService.obtenerProveedores(anime === 'true');
  res.json({ success: true, data: proveedores });
});

// GET /api/providers/languages - Idiomas disponibles
router.get('/languages', (req, res) => {
  const idiomas = providerService.obtenerIdiomasDisponibles();
  res.json({ success: true, data: idiomas });
});

// GET /api/providers/embed-url - Generar URL de embed
router.get('/embed-url', (req, res, next) => {
  try {
    const { id, type = 'movie', season, episode, provider = 'proveedor1', language = 'es-lat' } = req.query;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: { message: 'Se requiere el parámetro "id"', code: 'MISSING_ID' },
      });
    }

    let url;
    if (type === 'movie') {
      url = providerService.generarUrlPelicula(id, provider, language);
    } else if (type === 'series' || type === 'tv') {
      if (!season || !episode) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Para series se requieren los parámetros "season" y "episode"',
            code: 'MISSING_SEASON_EPISODE',
          },
        });
      }
      url = providerService.generarUrlSerie(id, parseInt(season), parseInt(episode), provider, language);
    } else {
      return res.status(400).json({
        success: false,
        error: { message: 'Tipo no válido. Usa "movie" o "series"', code: 'INVALID_TYPE' },
      });
    }

    res.json({
      success: true,
      data: {
        embedUrl: url,
        provider,
        language,
        type,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
