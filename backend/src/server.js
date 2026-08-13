// ===========================================
// Servidor Principal - CineStream Backend
// Express API REST
// ===========================================

const express = require('express');
const helmet = require('helmet');
const { env, validarEntorno } = require('./config/env');
const configurarCors = require('./middleware/cors');
const { limitadorGeneral } = require('./middleware/rateLimit');
const { manejarErrores, rutaNoEncontrada } = require('./middleware/errorHandler');

// Importar rutas
const movieRoutes = require('./routes/movies');
const seriesRoutes = require('./routes/series');
const animeRoutes = require('./routes/anime');
const subtitleRoutes = require('./routes/subtitles');
const providerRoutes = require('./routes/providers');
const userRoutes = require('./routes/users');

// Validar variables de entorno al arrancar
validarEntorno();

// Crear aplicación Express
const app = express();

// ============================================
// MIDDLEWARE GLOBAL
// ============================================

// Seguridad HTTP headers
app.use(helmet({
  crossOriginEmbedderPolicy: false, // Permitir iframes embebidos
  contentSecurityPolicy: false,      // Desactivar CSP para iframes de video
}));

// CORS
app.use(configurarCors);

// Parseo de JSON y URL-encoded
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting global
app.use(limitadorGeneral);

// ============================================
// RUTAS
// ============================================

// Ruta de estado/health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🎬 CineStream API está funcionando',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Montar rutas de la API
app.use('/api/movies', movieRoutes);
app.use('/api/series', seriesRoutes);
app.use('/api/anime', animeRoutes);
app.use('/api/subtitles', subtitleRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/users', userRoutes);

// Búsqueda global (multi-tipo)
const tmdb = require('./services/tmdbService');
const jikan = require('./services/jikanService');

app.get('/api/search', async (req, res, next) => {
  try {
    const { q, page = 1 } = req.query;
    if (!q) {
      return res.status(400).json({
        success: false,
        error: { message: 'El parámetro "q" es requerido', code: 'MISSING_QUERY' },
      });
    }

    // Buscar en paralelo en TMDB y Jikan
    const [tmdbResultados, animeResultados] = await Promise.allSettled([
      tmdb.buscar(q, 'multi', parseInt(page)),
      jikan.buscarAnime(q, 1, 10),
    ]);

    res.json({
      success: true,
      data: {
        tmdb: tmdbResultados.status === 'fulfilled' ? tmdbResultados.value : { results: [] },
        anime: animeResultados.status === 'fulfilled' ? animeResultados.value : { data: [] },
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// MANEJO DE ERRORES
// ============================================

// Ruta no encontrada (404)
app.use(rutaNoEncontrada);

// Manejador global de errores
app.use(manejarErrores);

// ============================================
// ARRANCAR SERVIDOR
// ============================================

const PORT = env.PORT;

app.listen(PORT, () => {
  console.log('\n🎬 ═══════════════════════════════════════');
  console.log('   CineStream API Server');
  console.log('   ═══════════════════════════════════════');
  console.log(`   🚀 Servidor:    http://localhost:${PORT}`);
  console.log(`   📡 API Base:    http://localhost:${PORT}/api`);
  console.log(`   🏥 Health:      http://localhost:${PORT}/api/health`);
  console.log(`   🌐 Frontend:    ${env.FRONTEND_URL}`);
  console.log(`   📦 Entorno:     ${env.NODE_ENV}`);
  console.log('   ═══════════════════════════════════════\n');
});

module.exports = app;
