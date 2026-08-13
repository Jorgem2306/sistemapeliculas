'use client';
// ===========================================
// SubtitleLoader - CineStream Frontend
// Carga dinámica de subtítulos desde OpenSubtitles
// ===========================================

import { useState, useEffect } from 'react';

export default function SubtitleLoader({ imdbId, tmdbId, tipo, temporada, episodio }) {
  const [subtitulos, setSubtitulos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [idiomaSub, setIdiomaSub] = useState('es');
  const [descargando, setDescargando] = useState(null);

  const IDIOMAS_SUB = [
    { code: 'es', name: 'Español' },
    { code: 'en', name: 'Inglés' },
    { code: 'pt', name: 'Portugués' },
    { code: 'fr', name: 'Francés' },
  ];

  // Buscar subtítulos cuando cambien los parámetros
  useEffect(() => {
    buscarSubtitulos();
  }, [imdbId, tmdbId, idiomaSub, temporada, episodio]);

  const buscarSubtitulos = async () => {
    if (!imdbId && !tmdbId) return;
    setCargando(true);
    setError(null);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const params = new URLSearchParams({ language: idiomaSub });

      if (imdbId) params.set('imdb_id', imdbId);
      else if (tmdbId) params.set('tmdb_id', tmdbId.toString());

      if (temporada) params.set('season', temporada.toString());
      if (episodio) params.set('episode', episodio.toString());
      params.set('type', tipo === 'series' ? 'episode' : 'movie');

      const res = await fetch(`${API_URL}/subtitles/search?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setSubtitulos(data.data.subtitulos || []);
      } else {
        throw new Error(data.error?.message || 'Error buscando subtítulos');
      }
    } catch (err) {
      console.error('Error buscando subtítulos:', err);
      setError('No se pudieron cargar los subtítulos');
    } finally {
      setCargando(false);
    }
  };

  const descargarSubtitulo = async (fileId, nombre) => {
    setDescargando(fileId);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const res = await fetch(`${API_URL}/subtitles/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_id: fileId }),
      });
      const data = await res.json();

      if (data.success && data.data.enlace) {
        // Abrir enlace de descarga
        window.open(data.data.enlace, '_blank');
      } else {
        throw new Error('No se pudo obtener el enlace de descarga');
      }
    } catch (err) {
      console.error('Error descargando subtítulo:', err);
      alert('Error al descargar subtítulo. Intenta de nuevo.');
    } finally {
      setDescargando(null);
    }
  };

  return (
    <div className="space-y-4" id="subtitle-loader">
      {/* Selector de idioma de subtítulos */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-gray-400 text-sm font-medium">Idioma:</span>
        {IDIOMAS_SUB.map((lang) => (
          <button
            key={lang.code}
            onClick={() => setIdiomaSub(lang.code)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              idiomaSub === lang.code
                ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
            }`}
            id={`sub-lang-${lang.code}`}
          >
            {lang.name}
          </button>
        ))}
      </div>

      {/* Lista de subtítulos */}
      {cargando ? (
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <div className="w-4 h-4 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
          Buscando subtítulos...
        </div>
      ) : error ? (
        <p className="text-gray-500 text-sm">{error}</p>
      ) : subtitulos.length === 0 ? (
        <p className="text-gray-500 text-sm">No se encontraron subtítulos en este idioma.</p>
      ) : (
        <div className="max-h-48 overflow-y-auto space-y-1 scrollbar-thin">
          {subtitulos.slice(0, 10).map((sub) => (
            <div
              key={sub.id}
              className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-white/[0.02] hover:bg-white/5 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-300 truncate">
                  {sub.nombre || `Subtítulo ${sub.id}`}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-gray-600">
                    {sub.descargas?.toLocaleString() || 0} descargas
                  </span>
                  {sub.escuchaSorda && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400">CC</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => descargarSubtitulo(sub.fileId, sub.nombre)}
                disabled={descargando === sub.fileId}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-violet-500/20 text-gray-400 hover:text-violet-400 text-xs font-medium transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                id={`sub-download-${sub.id}`}
              >
                {descargando === sub.fileId ? (
                  <span className="w-3 h-3 rounded-full border-2 border-violet-400/20 border-t-violet-400 animate-spin inline-block" />
                ) : (
                  '⬇ .vtt'
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
