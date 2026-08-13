'use client';
// ===========================================
// ContentCard - CineStream Frontend
// Tarjeta de contenido con hover effects premium
// ===========================================

import { useState } from 'react';
import Link from 'next/link';
import { getImageUrl } from '@/lib/constants';
import { formatearRating, colorRating, obtenerAnio, truncarTexto } from '@/lib/utils';

/**
 * Tarjeta de contenido reutilizable para películas, series y anime.
 * @param {object} item - Datos del contenido
 * @param {string} tipo - 'movie', 'series' o 'anime'
 */
export default function ContentCard({ item, tipo = 'movie' }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Adaptar datos según el tipo (TMDB vs Jikan)
  const esAnime = tipo === 'anime';
  const titulo = esAnime ? item.title : (item.title || item.name);
  const poster = esAnime
    ? item.images?.jpg?.large_image_url
    : getImageUrl(item.poster_path, '/w342');
  const rating = esAnime ? item.score : item.vote_average;
  const anio = esAnime
    ? item.aired?.prop?.from?.year || item.year
    : obtenerAnio(item.release_date || item.first_air_date);
  const id = esAnime ? item.mal_id : item.id;

  // Ruta de detalle según tipo
  const rutaBase = tipo === 'movie' ? '/movies' : tipo === 'series' ? '/series' : '/anime';
  const href = `${rutaBase}/${id}`;

  // Tipo de media (para badge)
  const mediaType = item.media_type || tipo;

  return (
    <Link href={href} className="group block" id={`content-card-${tipo}-${id}`}>
      <div className="relative rounded-xl overflow-hidden bg-gray-900 transition-all duration-500 group-hover:ring-2 group-hover:ring-violet-500/50 group-hover:shadow-xl group-hover:shadow-violet-500/10 group-hover:scale-[1.03]">
        {/* Imagen del poster */}
        <div className="relative aspect-[2/3] overflow-hidden">
          {/* Skeleton loader */}
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-gray-800 animate-pulse">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
            </div>
          )}

          {/* Imagen */}
          {!imageError ? (
            <img
              src={poster}
              alt={titulo}
              className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
              <span className="text-gray-600 text-4xl">🎬</span>
            </div>
          )}

          {/* Overlay en hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />

          {/* Badge de tipo */}
          {mediaType && mediaType !== tipo && (
            <div className="absolute top-2 left-2">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-violet-500/80 text-white backdrop-blur-sm">
                {mediaType === 'tv' ? 'Serie' : mediaType === 'movie' ? 'Película' : 'Anime'}
              </span>
            </div>
          )}

          {/* Rating */}
          {rating > 0 && (
            <div className="absolute top-2 right-2">
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-950/80 backdrop-blur-sm border border-white/10">
                <span className="text-amber-400 text-xs">★</span>
                <span className={`text-xs font-bold ${colorRating(rating)}`}>
                  {formatearRating(rating)}
                </span>
              </div>
            </div>
          )}

          {/* Info en hover */}
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-md text-[10px] font-semibold bg-violet-500 text-white">
                VER
              </span>
              {anio && (
                <span className="text-gray-400 text-xs">{anio}</span>
              )}
            </div>
          </div>
        </div>

        {/* Info del contenido */}
        <div className="p-3">
          <h3 className="text-white text-sm font-semibold leading-tight line-clamp-2 group-hover:text-violet-300 transition-colors">
            {titulo || 'Sin título'}
          </h3>
          {anio && (
            <p className="text-gray-500 text-xs mt-1">{anio}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
