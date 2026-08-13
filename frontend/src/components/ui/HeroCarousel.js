'use client';
// ===========================================
// HeroCarousel - CineStream Frontend
// Carrusel hero con contenido trending
// ===========================================

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getImageUrl } from '@/lib/constants';
import { truncarTexto, formatearRating, colorRating, obtenerAnio } from '@/lib/utils';

export default function HeroCarousel({ items = [] }) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [transitioning, setTransitioning] = useState(false);

  // Los primeros 5 items del trending
  const heroItems = items.slice(0, 6);

  // Auto-avance cada 8 segundos
  useEffect(() => {
    if (heroItems.length <= 1) return;
    const intervalo = setInterval(() => {
      cambiarSlide((indiceActual + 1) % heroItems.length);
    }, 8000);
    return () => clearInterval(intervalo);
  }, [indiceActual, heroItems.length]);

  const cambiarSlide = useCallback((nuevoIndice) => {
    setTransitioning(true);
    setTimeout(() => {
      setIndiceActual(nuevoIndice);
      setTransitioning(false);
    }, 300);
  }, []);

  if (heroItems.length === 0) {
    return (
      <div className="relative h-[70vh] bg-gray-950 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-4 border-violet-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const item = heroItems[indiceActual];
  const tipo = item.media_type === 'tv' ? 'series' : 'movies';
  const titulo = item.title || item.name;
  const backdrop = getImageUrl(item.backdrop_path, '/w1280');

  return (
    <section className="relative h-[75vh] sm:h-[80vh] lg:h-[85vh] overflow-hidden" id="hero-carousel">
      {/* Imagen de fondo */}
      <div className={`absolute inset-0 transition-opacity duration-500 ${transitioning ? 'opacity-0' : 'opacity-100'}`}>
        <img
          src={backdrop}
          alt={titulo}
          className="w-full h-full object-cover object-top"
        />
      </div>

      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-gray-950/30" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-950 to-transparent" />

      {/* Contenido */}
      <div className="relative h-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-end pb-24 sm:pb-28 lg:pb-32">
        <div className={`max-w-2xl transition-all duration-500 ${transitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
          {/* Badge */}
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-violet-500/20 text-violet-400 border border-violet-500/30 backdrop-blur-sm">
              🔥 Tendencia
            </span>
            {item.vote_average > 0 && (
              <span className={`flex items-center gap-1 text-sm font-bold ${colorRating(item.vote_average)}`}>
                <span className="text-amber-400">★</span> {formatearRating(item.vote_average)}
              </span>
            )}
            <span className="text-gray-400 text-sm">
              {obtenerAnio(item.release_date || item.first_air_date)}
            </span>
          </div>

          {/* Título */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black text-white leading-tight mb-4 drop-shadow-lg">
            {titulo}
          </h1>

          {/* Descripción */}
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6 max-w-xl">
            {truncarTexto(item.overview, 200)}
          </p>

          {/* Botones */}
          <div className="flex items-center gap-3">
            <Link
              href={`/${tipo}/${item.id}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/25 active:scale-95"
              id="hero-play-btn"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              Ver Ahora
            </Link>
            <Link
              href={`/${tipo}/${item.id}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold backdrop-blur-sm transition-all duration-300 border border-white/10"
              id="hero-info-btn"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              Más Info
            </Link>
          </div>
        </div>
      </div>

      {/* Indicadores de slide */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2">
        {heroItems.map((_, i) => (
          <button
            key={i}
            onClick={() => cambiarSlide(i)}
            className={`transition-all duration-300 rounded-full ${
              i === indiceActual
                ? 'w-8 h-2 bg-violet-500'
                : 'w-2 h-2 bg-white/30 hover:bg-white/50'
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Navegación lateral */}
      <div className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 flex flex-col gap-2">
        <button
          onClick={() => cambiarSlide(indiceActual === 0 ? heroItems.length - 1 : indiceActual - 1)}
          className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white backdrop-blur-sm transition-all border border-white/10"
          aria-label="Anterior"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
        </button>
        <button
          onClick={() => cambiarSlide((indiceActual + 1) % heroItems.length)}
          className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white backdrop-blur-sm transition-all border border-white/10"
          aria-label="Siguiente"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </button>
      </div>
    </section>
  );
}
