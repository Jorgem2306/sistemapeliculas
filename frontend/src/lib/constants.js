// ===========================================
// Constantes Globales - CineStream Frontend
// ===========================================

// URL base para imágenes de TMDB
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

// Tamaños de imagen de TMDB
export const IMAGE_SIZES = {
  poster: {
    small: '/w185',
    medium: '/w342',
    large: '/w500',
    original: '/original',
  },
  backdrop: {
    small: '/w300',
    medium: '/w780',
    large: '/w1280',
    original: '/original',
  },
  profile: {
    small: '/w45',
    medium: '/w185',
    large: '/h632',
  },
};

/**
 * Construye la URL completa de una imagen de TMDB.
 * @param {string} path - Ruta de la imagen (ej: '/abc123.jpg')
 * @param {string} size - Tamaño (ej: '/w500')
 * @returns {string} URL completa o placeholder
 */
export function getImageUrl(path, size = '/w500') {
  if (!path) return '/placeholder-poster.png';
  return `${TMDB_IMAGE_BASE}${size}${path}`;
}

// Tipos de contenido
export const CONTENT_TYPES = {
  MOVIE: 'movie',
  SERIES: 'series',
  ANIME: 'anime',
};

// Opciones de idioma para el reproductor
export const LANGUAGE_OPTIONS = [
  { code: 'es-lat', name: 'Español Latino', flag: '🇲🇽', short: 'LAT' },
  { code: 'es-es', name: 'Castellano', flag: '🇪🇸', short: 'ESP' },
  { code: 'sub', name: 'Subtitulado', flag: '🌐', short: 'SUB' },
  { code: 'en', name: 'Inglés', flag: '🇺🇸', short: 'ENG' },
];

// Géneros principales con iconos
export const GENRE_ICONS = {
  28: '💥',     // Acción
  12: '🗺️',    // Aventura
  16: '🎨',     // Animación
  35: '😂',     // Comedia
  80: '🔪',     // Crimen
  99: '📹',     // Documental
  18: '🎭',     // Drama
  10751: '👨‍👩‍👧', // Familia
  14: '🧙',     // Fantasía
  36: '📜',     // Historia
  27: '👻',     // Terror
  10402: '🎵',  // Música
  9648: '🔍',   // Misterio
  10749: '💕',  // Romance
  878: '🚀',    // Ciencia ficción
  10770: '📺',  // TV Movie
  53: '😰',     // Thriller
  10752: '⚔️',  // Bélica
  37: '🤠',     // Western
};

// Navegación principal
export const NAV_LINKS = [
  { href: '/', label: 'Inicio', icon: 'Home' },
  { href: '/search?type=movie', label: 'Películas', icon: 'Film' },
  { href: '/search?type=series', label: 'Series', icon: 'Tv' },
  { href: '/search?type=anime', label: 'Anime', icon: 'Sparkles' },
  { href: '/favorites', label: 'Favoritos', icon: 'Heart' },
];
