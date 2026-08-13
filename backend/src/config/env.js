// ===========================================
// Configuración de Variables de Entorno
// CineStream Backend
// ===========================================

require('dotenv').config();

const env = {
  // Servidor
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',

  // TMDB
  TMDB_API_KEY: process.env.TMDB_API_KEY,
  TMDB_BASE_URL: process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3',
  TMDB_IMAGE_BASE_URL: process.env.TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p',

  // OpenSubtitles
  OPENSUBTITLES_API_KEY: process.env.OPENSUBTITLES_API_KEY,
  OPENSUBTITLES_BASE_URL: process.env.OPENSUBTITLES_BASE_URL || 'https://api.opensubtitles.com/api/v1',

  // Frontend
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Cache
  CACHE_TTL: parseInt(process.env.CACHE_TTL) || 1800, // 30 minutos
};

/**
 * Valida que las variables de entorno críticas estén definidas.
 * Muestra advertencias para claves no configuradas.
 */
function validarEntorno() {
  const advertencias = [];

  if (!env.TMDB_API_KEY || env.TMDB_API_KEY === 'TU_CLAVE_TMDB_AQUI') {
    advertencias.push('⚠️  TMDB_API_KEY no configurada. Las rutas de películas/series no funcionarán.');
  }

  if (!env.OPENSUBTITLES_API_KEY || env.OPENSUBTITLES_API_KEY === 'TU_CLAVE_OPENSUBTITLES_AQUI') {
    advertencias.push('⚠️  OPENSUBTITLES_API_KEY no configurada. Los subtítulos no funcionarán.');
  }

  if (advertencias.length > 0) {
    console.log('\n🔧 Configuración incompleta:');
    advertencias.forEach(a => console.log(`   ${a}`));
    console.log('   Edita el archivo .env para configurar las claves.\n');
  }
}

module.exports = { env, validarEntorno };
