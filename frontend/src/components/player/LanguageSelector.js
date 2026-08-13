'use client';
// ===========================================
// LanguageSelector - CineStream Frontend
// Selector de idioma de audio para el reproductor
// ===========================================

import { useState, useRef, useEffect } from 'react';
import { LANGUAGE_OPTIONS } from '@/lib/constants';

export default function LanguageSelector({ idiomaActual, onCambiar }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);

  // Cerrar al hacer click fuera
  useEffect(() => {
    const handleClickFuera = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setAbierto(false);
      }
    };
    document.addEventListener('mousedown', handleClickFuera);
    return () => document.removeEventListener('mousedown', handleClickFuera);
  }, []);

  const idiomaSeleccionado = LANGUAGE_OPTIONS.find(l => l.code === idiomaActual) || LANGUAGE_OPTIONS[0];

  return (
    <div className="relative" ref={ref} id="language-selector">
      {/* Botón del selector */}
      <button
        onClick={() => setAbierto(!abierto)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all border border-white/5 text-sm font-medium"
        id="language-selector-btn"
      >
        <span className="text-base">{idiomaSeleccionado.flag}</span>
        <span className="hidden sm:inline">{idiomaSeleccionado.name}</span>
        <span className="sm:hidden">{idiomaSeleccionado.short}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform ${abierto ? 'rotate-180' : ''}`}
        >
          <path d="m6 9 6 6 6-6"/>
        </svg>
      </button>

      {/* Dropdown */}
      {abierto && (
        <div className="absolute bottom-full mb-2 left-0 w-56 bg-gray-900/95 backdrop-blur-xl rounded-xl border border-white/10 shadow-2xl shadow-black/50 py-1 z-50 animate-slideDown">
          <div className="px-3 py-2 border-b border-white/5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
              Idioma de audio
            </p>
          </div>
          {LANGUAGE_OPTIONS.map((opcion) => (
            <button
              key={opcion.code}
              onClick={() => { onCambiar(opcion.code); setAbierto(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-all ${
                opcion.code === idiomaActual
                  ? 'bg-violet-500/15 text-violet-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
              id={`lang-option-${opcion.code}`}
            >
              <span className="text-lg">{opcion.flag}</span>
              <span className="font-medium">{opcion.name}</span>
              {opcion.code === idiomaActual && (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-auto text-violet-400"><path d="M20 6 9 17l-5-5"/></svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
