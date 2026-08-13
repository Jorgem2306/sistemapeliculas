'use client';
// ===========================================
// VideoPlayer - CineStream Frontend
// Reproductor principal con iframe, selector de idioma,
// selector de servidor, subtítulos y descarga
// ===========================================

import { useState, useEffect, useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import LanguageSelector from './LanguageSelector';
import ProviderSelector from './ProviderSelector';
import SubtitleLoader from './SubtitleLoader';
import DownloadButton from './DownloadButton';

/**
 * Reproductor de video principal.
 * Carga contenido a través de iframes de proveedores externos.
 *
 * @param {number|string} contentId - ID de TMDB o MAL
 * @param {string} imdbId - ID de IMDb (opcional, para subtítulos)
 * @param {string} tipo - 'movie', 'series' o 'anime'
 * @param {string} titulo - Título del contenido
 * @param {number} temporada - Número de temporada (para series)
 * @param {number} episodio - Número de episodio (para series)
 */
export default function VideoPlayer({
  contentId,
  imdbId,
  tipo = 'movie',
  titulo = '',
  temporada,
  episodio,
}) {
  const { idioma, cambiarIdioma } = useApp();
  const [proveedor, setProveedor] = useState('proveedor1');
  const [embedUrl, setEmbedUrl] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mostrarSubtitulos, setMostrarSubtitulos] = useState(false);

  // Generar URL de embed cuando cambie cualquier parámetro
  const generarUrl = useCallback(async () => {
    if (!contentId) return;
    setCargando(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        id: contentId.toString(),
        type: tipo === 'series' ? 'tv' : tipo,
        provider: proveedor,
        language: idioma,
      });

      if (temporada) params.set('season', temporada.toString());
      if (episodio) params.set('episode', episodio.toString());

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const res = await fetch(`${API_URL}/providers/embed-url?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setEmbedUrl(data.data.embedUrl);
      } else {
        throw new Error(data.error?.message || 'Error al obtener URL de embed');
      }
    } catch (err) {
      console.error('Error generando URL de embed:', err);
      setError('No se pudo cargar el reproductor. Intenta con otro servidor.');
    } finally {
      setCargando(false);
    }
  }, [contentId, tipo, proveedor, idioma, temporada, episodio]);

  useEffect(() => {
    generarUrl();
  }, [generarUrl]);

  return (
    <div className="w-full" id="video-player-container">
      {/* Reproductor */}
      <div className="relative w-full rounded-2xl overflow-hidden bg-gray-900 border border-white/5 shadow-2xl shadow-black/50">
        {/* Iframe del reproductor */}
        <div className="relative w-full aspect-video bg-black">
          {cargando && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-950 z-10">
              <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full border-4 border-violet-500/20">
                  <div className="w-full h-full rounded-full border-4 border-transparent border-t-violet-500 animate-spin" />
                </div>
                <p className="text-gray-400 text-sm">Cargando reproductor...</p>
              </div>
            </div>
          )}

          {error ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-950 z-10">
              <div className="text-center px-6">
                <span className="text-4xl mb-4 block">⚠️</span>
                <p className="text-gray-300 font-medium mb-2">{error}</p>
                <button
                  onClick={generarUrl}
                  className="mt-4 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
                >
                  Reintentar
                </button>
              </div>
            </div>
          ) : (
            embedUrl && (
              <iframe
                src={embedUrl}
                className="absolute inset-0 w-full h-full"
                frameBorder="0"
                allowFullScreen
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                referrerPolicy="origin"
                onLoad={() => setCargando(false)}
                title={`Reproductor - ${titulo}`}
                id="video-iframe"
              />
            )
          )}
        </div>

        {/* Controles del reproductor */}
        <div className="bg-gray-900/95 backdrop-blur-xl border-t border-white/5">
          {/* Fila principal de controles */}
          <div className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
            {/* Selector de idioma */}
            <LanguageSelector
              idiomaActual={idioma}
              onCambiar={cambiarIdioma}
            />

            {/* Separador */}
            <div className="hidden sm:block w-px h-8 bg-white/10" />

            {/* Selector de servidor/proveedor */}
            <ProviderSelector
              proveedorActual={proveedor}
              onCambiar={setProveedor}
              tipo={tipo}
            />

            {/* Separador */}
            <div className="hidden sm:block w-px h-8 bg-white/10" />

            {/* Botón de subtítulos */}
            <button
              onClick={() => setMostrarSubtitulos(!mostrarSubtitulos)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                mostrarSubtitulos
                  ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                  : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
              }`}
              id="subtitles-toggle-btn"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="M7 15h4M15 15h2M7 11h2M13 11h4"/></svg>
              Subtítulos
            </button>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Botón de descarga */}
            <DownloadButton
              contentId={contentId}
              tipo={tipo}
              titulo={titulo}
              embedUrl={embedUrl}
            />
          </div>

          {/* Panel de subtítulos (desplegable) */}
          {mostrarSubtitulos && (
            <div className="border-t border-white/5 p-4 animate-slideDown">
              <SubtitleLoader
                imdbId={imdbId}
                tmdbId={contentId}
                tipo={tipo}
                temporada={temporada}
                episodio={episodio}
              />
            </div>
          )}
        </div>
      </div>

      {/* Info debajo del reproductor */}
      <div className="mt-3 flex items-center justify-between text-xs text-gray-600">
        <p>Servidor: {proveedor.replace('proveedor', 'Servidor ')} • Idioma: {idioma}</p>
        <p>Si el reproductor no carga, prueba otro servidor</p>
      </div>
    </div>
  );
}
