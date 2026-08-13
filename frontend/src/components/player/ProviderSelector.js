'use client';
// ===========================================
// ProviderSelector - CineStream Frontend
// Selector de servidor/proveedor de video
// ===========================================

import { useState, useRef, useEffect } from 'react';

const SERVIDORES = [
  { id: 'proveedor1', nombre: 'Servidor 1', icono: '🖥️', descripcion: 'Rápido y estable' },
  { id: 'proveedor2', nombre: 'Servidor 2', icono: '💻', descripcion: 'Alternativo' },
  { id: 'proveedor3', nombre: 'Servidor 3', icono: '🌐', descripcion: 'Multi-idioma' },
];

const SERVIDORES_ANIME = [
  ...SERVIDORES,
  { id: 'proveedorAnime', nombre: 'Servidor Anime', icono: '🎌', descripcion: 'Especializado en anime' },
];

export default function ProviderSelector({ proveedorActual, onCambiar, tipo = 'movie' }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);

  const servidores = tipo === 'anime' ? SERVIDORES_ANIME : SERVIDORES;
  const seleccionado = servidores.find(s => s.id === proveedorActual) || servidores[0];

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

  return (
    <div className="relative" ref={ref} id="provider-selector">
      <button
        onClick={() => setAbierto(!abierto)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all border border-white/5 text-sm font-medium"
        id="provider-selector-btn"
      >
        <span>{seleccionado.icono}</span>
        <span className="hidden sm:inline">{seleccionado.nombre}</span>
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${abierto ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6"/></svg>
      </button>

      {abierto && (
        <div className="absolute bottom-full mb-2 left-0 w-64 bg-gray-900/95 backdrop-blur-xl rounded-xl border border-white/10 shadow-2xl shadow-black/50 py-1 z-50 animate-slideDown">
          <div className="px-3 py-2 border-b border-white/5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
              Servidor de reproducción
            </p>
          </div>
          {servidores.map((servidor) => (
            <button
              key={servidor.id}
              onClick={() => { onCambiar(servidor.id); setAbierto(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-all ${
                servidor.id === proveedorActual
                  ? 'bg-violet-500/15 text-violet-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
              id={`server-option-${servidor.id}`}
            >
              <span className="text-lg">{servidor.icono}</span>
              <div className="text-left">
                <p className="font-medium">{servidor.nombre}</p>
                <p className="text-[11px] text-gray-500">{servidor.descripcion}</p>
              </div>
              {servidor.id === proveedorActual && (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-auto text-violet-400"><path d="M20 6 9 17l-5-5"/></svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
