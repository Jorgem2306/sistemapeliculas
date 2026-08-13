// ===========================================
// Utilidades Generales - CineStream Frontend
// ===========================================

/**
 * Formatea una fecha ISO a formato legible en español.
 * @param {string} fecha - Fecha ISO (ej: '2024-03-15')
 * @returns {string} Fecha formateada (ej: '15 de marzo de 2024')
 */
export function formatearFecha(fecha) {
  if (!fecha) return 'Fecha desconocida';
  return new Date(fecha).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Formatea minutos a formato legible (ej: '2h 15min').
 * @param {number} minutos - Duración en minutos
 * @returns {string} Duración formateada
 */
export function formatearDuracion(minutos) {
  if (!minutos) return '';
  const horas = Math.floor(minutos / 60);
  const mins = minutos % 60;
  if (horas === 0) return `${mins}min`;
  if (mins === 0) return `${horas}h`;
  return `${horas}h ${mins}min`;
}

/**
 * Trunca texto a una longitud máxima con puntos suspensivos.
 * @param {string} texto - Texto original
 * @param {number} maxLength - Longitud máxima
 * @returns {string} Texto truncado
 */
export function truncarTexto(texto, maxLength = 150) {
  if (!texto) return '';
  if (texto.length <= maxLength) return texto;
  return texto.substring(0, maxLength).trim() + '...';
}

/**
 * Formatea un número grande (ej: 1500000 → '1.5M').
 * @param {number} num - Número a formatear
 * @returns {string} Número formateado
 */
export function formatearNumero(num) {
  if (!num) return '0';
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

/**
 * Formatea la calificación (0-10) a porcentaje o estrellas.
 * @param {number} rating - Calificación de 0 a 10
 * @returns {string} Calificación formateada
 */
export function formatearRating(rating) {
  if (!rating) return 'N/A';
  return rating.toFixed(1);
}

/**
 * Obtiene el color CSS según la calificación.
 * @param {number} rating - Calificación de 0 a 10
 * @returns {string} Clase de color Tailwind
 */
export function colorRating(rating) {
  if (rating >= 8) return 'text-emerald-400';
  if (rating >= 6) return 'text-amber-400';
  if (rating >= 4) return 'text-orange-400';
  return 'text-red-400';
}

/**
 * Genera un slug a partir de un texto.
 * @param {string} texto - Texto original
 * @returns {string} Slug
 */
export function generarSlug(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Obtiene el año de una fecha.
 * @param {string} fecha - Fecha ISO
 * @returns {string} Año
 */
export function obtenerAnio(fecha) {
  if (!fecha) return '';
  return new Date(fecha).getFullYear().toString();
}

/**
 * Genera un ID de usuario temporal (para demo sin auth).
 * En producción se reemplazaría por el ID del usuario autenticado.
 */
export function obtenerUserId() {
  if (typeof window === 'undefined') return 'demo-user';
  let userId = localStorage.getItem('cinestream_user_id');
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('cinestream_user_id', userId);
  }
  return userId;
}
