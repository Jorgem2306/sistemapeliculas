'use client';
// ===========================================
// Página de Detalle de Película - CineStream
// Backdrop, info, reproductor, cast y recomendaciones
// ===========================================

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import VideoPlayer from '@/components/player/VideoPlayer';
import ContentRow from '@/components/ui/ContentRow';
import Loader from '@/components/ui/Loader';
import { getImageUrl } from '@/lib/constants';
import { formatearFecha, formatearDuracion, formatearRating, colorRating, obtenerAnio } from '@/lib/utils';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function MovieDetailPage({ params }) {
  const { id } = use(params);
  const [pelicula, setPelicula] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [mostrarReproductor, setMostrarReproductor] = useState(false);

  useEffect(() => {
    cargarPelicula();
  }, [id]);

  const cargarPelicula = async () => {
    setCargando(true);
    try {
      const res = await fetch(`${API_URL}/movies/${id}`);
      const data = await res.json();
      if (data.success) {
        setPelicula(data.data);
      }
    } catch (err) {
      console.error('Error cargando película:', err);
    } finally {
      setCargando(false);
    }
  };

  if (cargando) return <Loader fullScreen texto="Cargando película..." />;
  if (!pelicula) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <span className="text-6xl mb-4">😕</span>
        <h2 className="text-2xl font-bold text-white mb-2">Película no encontrada</h2>
        <Link href="/" className="text-violet-400 hover:text-violet-300 mt-4">← Volver al inicio</Link>
      </div>
    );
  }

  const imdbId = pelicula.external_ids?.imdb_id;
  const trailer = pelicula.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube');
  const cast = pelicula.credits?.cast?.slice(0, 12) || [];
  const recomendaciones = pelicula.recommendations?.results?.slice(0, 20) || [];

  return (
    <div className="min-h-screen">
      {/* Backdrop Hero */}
      <section className="relative h-[60vh] sm:h-[70vh] overflow-hidden">
        <img
          src={getImageUrl(pelicula.backdrop_path, '/w1280')}
          alt={pelicula.title}
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/70 to-gray-950/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-gray-950/20" />
      </section>

      {/* Contenido principal */}
      <div className="relative -mt-72 z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Poster */}
          <div className="flex-shrink-0 w-48 sm:w-56 lg:w-72 mx-auto lg:mx-0">
            <img
              src={getImageUrl(pelicula.poster_path, '/w500')}
              alt={pelicula.title}
              className="w-full rounded-2xl shadow-2xl shadow-black/50 border border-white/5"
            />
          </div>

          {/* Info */}
          <div className="flex-1 pt-4 lg:pt-20">
            {/* Título */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-3">
              {pelicula.title}
            </h1>

            {pelicula.tagline && (
              <p className="text-gray-400 italic text-lg mb-4">&ldquo;{pelicula.tagline}&rdquo;</p>
            )}

            {/* Metadata */}
            <div className="flex flex-wrap items-center gap-3 mb-6 text-sm">
              <span className={`flex items-center gap-1 font-bold text-lg ${colorRating(pelicula.vote_average)}`}>
                <span className="text-amber-400">★</span>
                {formatearRating(pelicula.vote_average)}
              </span>
              <span className="text-gray-600">•</span>
              <span className="text-gray-400">{obtenerAnio(pelicula.release_date)}</span>
              <span className="text-gray-600">•</span>
              <span className="text-gray-400">{formatearDuracion(pelicula.runtime)}</span>
              {pelicula.adult && (
                <>
                  <span className="text-gray-600">•</span>
                  <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 text-xs font-bold">+18</span>
                </>
              )}
            </div>

            {/* Géneros */}
            <div className="flex flex-wrap gap-2 mb-6">
              {pelicula.genres?.map((genero) => (
                <span
                  key={genero.id}
                  className="px-3 py-1.5 rounded-lg bg-white/5 text-gray-300 text-xs font-medium border border-white/5 hover:bg-violet-500/10 hover:text-violet-400 hover:border-violet-500/20 transition-all cursor-default"
                >
                  {genero.name}
                </span>
              ))}
            </div>

            {/* Sinopsis */}
            <div className="mb-6">
              <h3 className="text-white font-semibold mb-2">Sinopsis</h3>
              <p className="text-gray-400 leading-relaxed max-w-3xl">
                {pelicula.overview || 'No hay sinopsis disponible en español.'}
              </p>
            </div>

            {/* Botones de acción */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <button
                onClick={() => setMostrarReproductor(true)}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/25 active:scale-95 text-lg"
                id="play-movie-btn"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                Ver Película
              </button>

              {trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold backdrop-blur-sm transition-all border border-white/10"
                  id="trailer-btn"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  Tráiler
                </a>
              )}
            </div>

            {/* Info adicional */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              {pelicula.release_date && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Estreno</p>
                  <p className="text-gray-300">{formatearFecha(pelicula.release_date)}</p>
                </div>
              )}
              {pelicula.production_countries?.[0] && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">País</p>
                  <p className="text-gray-300">{pelicula.production_countries[0].name}</p>
                </div>
              )}
              {pelicula.budget > 0 && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Presupuesto</p>
                  <p className="text-gray-300">${(pelicula.budget / 1000000).toFixed(0)}M USD</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Reproductor (se muestra al pulsar "Ver Película") */}
        {mostrarReproductor && (
          <div className="mt-12 animate-slideUp" id="player-section">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">🎬 Reproductor</h2>
              <button
                onClick={() => setMostrarReproductor(false)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <VideoPlayer
              contentId={id}
              imdbId={imdbId}
              tipo="movie"
              titulo={pelicula.title}
            />
          </div>
        )}

        {/* Reparto */}
        {cast.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-white mb-5">🎭 Reparto Principal</h2>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {cast.map((actor) => (
                <div key={actor.id} className="flex-shrink-0 w-28 text-center group">
                  <div className="w-28 h-28 rounded-full overflow-hidden bg-gray-800 mb-2 ring-2 ring-transparent group-hover:ring-violet-500/50 transition-all">
                    {actor.profile_path ? (
                      <img
                        src={getImageUrl(actor.profile_path, '/w185')}
                        alt={actor.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600 text-3xl">👤</div>
                    )}
                  </div>
                  <p className="text-white text-xs font-medium truncate">{actor.name}</p>
                  <p className="text-gray-500 text-[10px] truncate">{actor.character}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recomendaciones */}
        {recomendaciones.length > 0 && (
          <div className="mt-8">
            <ContentRow
              titulo="También te puede gustar"
              emoji="💡"
              items={recomendaciones}
              tipo="movie"
            />
          </div>
        )}
      </div>
    </div>
  );
}
