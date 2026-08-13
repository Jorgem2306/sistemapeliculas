// ===========================================
// Servicio de Proveedores de Video - CineStream
// Genera URLs de embed (iFrame) dinámicamente
// según TMDB/IMDb ID e idioma seleccionado
// ===========================================

/**
 * Configuración de proveedores de embed.
 * Cada proveedor tiene su formato de URL para películas y series.
 * Los dominios se pueden actualizar fácilmente aquí.
 * 
 * NOTA: Estos proveedores son servicios externos de terceros.
 * CineStream solo genera las URLs de embed; no aloja contenido.
 */
const PROVEEDORES = {
  // Proveedor principal - soporta TMDB ID
  proveedor1: {
    nombre: 'Servidor 1',
    pelicula: (id) => `https://vidsrc.xyz/embed/movie/${id}`,
    serie: (id, temp, ep) => `https://vidsrc.xyz/embed/tv/${id}/${temp}/${ep}`,
    soportaIdioma: false,
  },
  // Proveedor alternativo - soporta TMDB ID
  proveedor2: {
    nombre: 'Servidor 2',
    pelicula: (id) => `https://vidsrc.in/embed/movie/${id}`,
    serie: (id, temp, ep) => `https://vidsrc.in/embed/tv/${id}/${temp}/${ep}`,
    soportaIdioma: false,
  },
  // Proveedor con soporte de idioma
  proveedor3: {
    nombre: 'Servidor 3 (Multi-idioma)',
    pelicula: (id, idioma) => `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1&lang=${idioma}`,
    serie: (id, temp, ep, idioma) => `https://multiembed.mov/directstream.php?video_id=${id}&tmdb=1&s=${temp}&e=${ep}&lang=${idioma}`,
    soportaIdioma: true,
  },
  // Proveedor para anime (usando MAL ID)
  proveedorAnime: {
    nombre: 'Servidor Anime',
    pelicula: (id) => `https://embtaku.pro/embedplus?id=${id}&token=&refer=`,
    serie: (id, temp, ep) => `https://embtaku.pro/embedplus?id=${id}&token=&refer=`,
    soportaIdioma: false,
    esAnime: true,
  },
};

// Mapeo de idioma del usuario a código del proveedor
const MAPEO_IDIOMAS = {
  'es-lat': 'spanish',    // Español Latino
  'es-es': 'spanish',     // Castellano
  'sub': 'english',       // Subtitulado (audio original)
  'en': 'english',        // Inglés
  'pt': 'portuguese',     // Portugués
};

/**
 * Genera la URL de embed para una película.
 * @param {string|number} id - TMDB ID o IMDb ID
 * @param {string} proveedor - Clave del proveedor (proveedor1, proveedor2, etc.)
 * @param {string} idioma - Código de idioma (es-lat, es-es, sub)
 */
function generarUrlPelicula(id, proveedor = 'proveedor1', idioma = 'es-lat') {
  const prov = PROVEEDORES[proveedor];
  if (!prov) {
    throw new Error(`Proveedor no encontrado: ${proveedor}`);
  }

  const codigoIdioma = MAPEO_IDIOMAS[idioma] || 'spanish';

  if (prov.soportaIdioma) {
    return prov.pelicula(id, codigoIdioma);
  }
  return prov.pelicula(id);
}

/**
 * Genera la URL de embed para un episodio de serie.
 * @param {string|number} id - TMDB ID o IMDb ID
 * @param {number} temporada - Número de temporada
 * @param {number} episodio - Número de episodio
 * @param {string} proveedor - Clave del proveedor
 * @param {string} idioma - Código de idioma
 */
function generarUrlSerie(id, temporada, episodio, proveedor = 'proveedor1', idioma = 'es-lat') {
  const prov = PROVEEDORES[proveedor];
  if (!prov) {
    throw new Error(`Proveedor no encontrado: ${proveedor}`);
  }

  const codigoIdioma = MAPEO_IDIOMAS[idioma] || 'spanish';

  if (prov.soportaIdioma) {
    return prov.serie(id, temporada, episodio, codigoIdioma);
  }
  return prov.serie(id, temporada, episodio);
}

/**
 * Obtiene la lista de proveedores disponibles.
 * @param {boolean} incluirAnime - Incluir proveedores de anime
 */
function obtenerProveedores(incluirAnime = false) {
  return Object.entries(PROVEEDORES)
    .filter(([, prov]) => incluirAnime || !prov.esAnime)
    .map(([clave, prov]) => ({
      id: clave,
      nombre: prov.nombre,
      soportaIdioma: prov.soportaIdioma,
      esAnime: prov.esAnime || false,
    }));
}

/**
 * Obtiene los idiomas disponibles para selección.
 */
function obtenerIdiomasDisponibles() {
  return [
    { codigo: 'es-lat', nombre: 'Español Latino', bandera: '🇲🇽' },
    { codigo: 'es-es', nombre: 'Castellano', bandera: '🇪🇸' },
    { codigo: 'sub', nombre: 'Subtitulado', bandera: '🌐' },
    { codigo: 'en', nombre: 'Inglés', bandera: '🇺🇸' },
    { codigo: 'pt', nombre: 'Portugués', bandera: '🇧🇷' },
  ];
}

module.exports = {
  generarUrlPelicula,
  generarUrlSerie,
  obtenerProveedores,
  obtenerIdiomasDisponibles,
  PROVEEDORES,
  MAPEO_IDIOMAS,
};
