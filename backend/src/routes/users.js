// ===========================================
// Rutas de Usuarios - CineStream Backend
// Endpoints para favoritos, historial y preferencias
// ===========================================

const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// ============================================
// FAVORITOS
// ============================================

// GET /api/users/:userId/favorites - Obtener favoritos del usuario
router.get('/:userId/favorites', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { type } = req.query; // Filtro opcional por tipo

    const where = { userId };
    if (type) where.contentType = type;

    const favoritos = await prisma.favorite.findMany({
      where,
      orderBy: { addedAt: 'desc' },
    });

    res.json({ success: true, data: favoritos });
  } catch (error) {
    next(error);
  }
});

// POST /api/users/:userId/favorites - Agregar a favoritos
router.post('/:userId/favorites', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { contentId, contentType, tmdbId, malId, title, posterPath } = req.body;

    if (!contentId || !contentType || !title) {
      return res.status(400).json({
        success: false,
        error: { message: 'contentId, contentType y title son requeridos', code: 'MISSING_FIELDS' },
      });
    }

    // Verificar si ya existe (upsert)
    const favorito = await prisma.favorite.upsert({
      where: {
        userId_contentId_contentType: { userId, contentId, contentType },
      },
      update: {}, // Si ya existe, no actualizar nada
      create: {
        userId,
        contentId,
        contentType,
        tmdbId: tmdbId ? parseInt(tmdbId) : null,
        malId: malId ? parseInt(malId) : null,
        title,
        posterPath,
      },
    });

    res.status(201).json({ success: true, data: favorito });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/users/:userId/favorites/:contentId - Eliminar de favoritos
router.delete('/:userId/favorites/:favoriteId', async (req, res, next) => {
  try {
    const { favoriteId } = req.params;

    await prisma.favorite.delete({
      where: { id: favoriteId },
    });

    res.json({ success: true, message: 'Eliminado de favoritos' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: { message: 'Favorito no encontrado', code: 'NOT_FOUND' },
      });
    }
    next(error);
  }
});

// ============================================
// HISTORIAL DE REPRODUCCIÓN
// ============================================

// GET /api/users/:userId/history - Obtener historial
router.get('/:userId/history', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { limit = 20, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const historial = await prisma.watchHistory.findMany({
      where: { userId },
      orderBy: { watchedAt: 'desc' },
      take: parseInt(limit),
      skip,
    });

    const total = await prisma.watchHistory.count({ where: { userId } });

    res.json({
      success: true,
      data: historial,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/users/:userId/history - Agregar al historial
router.post('/:userId/history', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { contentId, contentType, tmdbId, malId, title, posterPath, season, episode, progress } = req.body;

    if (!contentId || !contentType || !title) {
      return res.status(400).json({
        success: false,
        error: { message: 'contentId, contentType y title son requeridos', code: 'MISSING_FIELDS' },
      });
    }

    const entrada = await prisma.watchHistory.create({
      data: {
        userId,
        contentId,
        contentType,
        tmdbId: tmdbId ? parseInt(tmdbId) : null,
        malId: malId ? parseInt(malId) : null,
        title,
        posterPath,
        season: season ? parseInt(season) : null,
        episode: episode ? parseInt(episode) : null,
        progress: progress ? parseFloat(progress) : 0,
      },
    });

    res.status(201).json({ success: true, data: entrada });
  } catch (error) {
    next(error);
  }
});

// ============================================
// PREFERENCIAS DE IDIOMA
// ============================================

// GET /api/users/:userId/preferences - Obtener preferencias
router.get('/:userId/preferences', async (req, res, next) => {
  try {
    const { userId } = req.params;

    const preferencias = await prisma.languagePreference.findUnique({
      where: { userId },
    });

    res.json({ success: true, data: preferencias });
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/:userId/preferences - Actualizar preferencias
router.put('/:userId/preferences', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { preferredAudio, preferredSubtitle } = req.body;

    const preferencias = await prisma.languagePreference.upsert({
      where: { userId },
      update: {
        ...(preferredAudio && { preferredAudio }),
        ...(preferredSubtitle && { preferredSubtitle }),
      },
      create: {
        userId,
        preferredAudio: preferredAudio || 'es-lat',
        preferredSubtitle: preferredSubtitle || 'none',
      },
    });

    res.json({ success: true, data: preferencias });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
