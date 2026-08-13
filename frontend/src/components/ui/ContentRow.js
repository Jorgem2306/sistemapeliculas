'use client';
// ===========================================
// ContentRow - CineStream Frontend
// Fila horizontal de contenido con scroll
// ===========================================

import { useRef } from 'react';
import ContentCard from './ContentCard';

/**
 * Fila de contenido con scroll horizontal y botones de navegación.
 * @param {string} titulo - Título de la sección
 * @param {array} items - Lista de contenido
 * @param {string} tipo - 'movie', 'series' o 'anime'
 * @param {string} verMasHref - Enlace de "Ver más"
 */
export default function ContentRow({ titulo, items = [], tipo = 'movie', verMasHref, emoji }) {
  const scrollRef = useRef(null);

  const scroll = (direccion) => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.75;
      scrollRef.current.scrollBy({
        left: direccion === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (!items.length) return null;

  return (
    <section className="relative py-6" id={`row-${titulo?.replace(/\s/g, '-').toLowerCase()}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto">
        <div className="flex items-center gap-3">
          {emoji && <span className="text-2xl">{emoji}</span>}
          <h2 className="text-xl sm:text-2xl font-bold text-white">{titulo}</h2>
          <div className="hidden sm:block h-px w-12 bg-gradient-to-r from-violet-500 to-transparent" />
        </div>

        <div className="flex items-center gap-2">
          {/* Botones de scroll */}
          <button
            onClick={() => scroll('left')}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all border border-white/5"
            aria-label="Anterior"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all border border-white/5"
            aria-label="Siguiente"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
      </div>

      {/* Scroll container */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide px-4 sm:px-6 lg:px-8 pb-2 snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {items.map((item, index) => (
          <div
            key={item.id || item.mal_id || index}
            className="flex-shrink-0 w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] snap-start"
          >
            <ContentCard item={item} tipo={tipo} />
          </div>
        ))}
      </div>
    </section>
  );
}
