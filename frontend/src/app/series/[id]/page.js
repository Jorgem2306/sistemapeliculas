'use client';
// ===========================================
// Página de Detalle de Serie - CineStream
// Con selector de temporada/episodio
// ===========================================

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import VideoPlayer from '@/components/player/VideoPlayer';
import ContentRow from '@/components/ui/ContentRow';
import Loader from '@/components/ui/Loader';
import { getImageUrl } from '@/lib/constants';
import { formatearRating, colorRating, obtenerAnio, formatearFecha } from '@/lib/utils';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function SeriesDetailPage({ params }) {
  const { id } = use(params);
  const [serie, setSerie] = useState(null);
  const [temporadaSeleccionada, setTemporadaSeleccionada] = useState(1);
  const [episodioSeleccionado, setEpisodioSeleccionado] = useState(1);
  const [episodios, setEpisodios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [cargandoEpisodios, setCargandoEpisodios] = useState(false);
  const [mostrarReproductor, setMostrarReproductor] = useState(false);

  useEffect(() => { cargarSerie(); }, [id]);
  useEffect(() => { if (serie) cargarEpisodios(); }, [temporadaSeleccionada, serie]);

  const cargarSerie = async () => {
    setCargando(true);
    try {
      const res = await fetch(`${API_URL}/series/${id}`);
      const data = await res.json();
      if (data.success) {
        setSerie(data.data);
        // Seleccionar primera temporada real (no Specials=0)
        const primeraTemp = data.data.seasons?.find(s => s.season_number > 0)?.season_number || 1;
        setTemporadaSeleccionada(primeraTemp);
      }
    } catch (err) {
      console.error('Error cargando serie:', err);
    } finally {
      setCargando(false);
    }
  };

  const cargarEpisodios = async () => {
    setCargandoEpisodios(true);
    try {
      const res = await fetch(`${API_URL}/series/${id}/season/${temporadaSeleccionada}`);
      const data = await res.json();
      if (data.success) {
        setEpisodios(data.data.episodes || []);
        setEpisodioSeleccionado(1);
      }
    } catch (err) {
      console.error('Error cargando episodios:', err);
    } finally {
      setCargandoEpisodios(false);
    }
  };

  if (cargando) return <Loader fullScreen texto="Cargando serie..." />;
  if (!serie) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <span className="text-6xl mb-4">😕</span>
        <h2 className="text-2xl font-bold text-white mb-2">Serie no encontrada</h2>
        <Link href="/" className="text-violet-400 hover:text-violet-300 mt-4">← Volver al inicio</Link>
      </div>
    );
  }

  const imdbId = serie.external_ids?.imdb_id;
  const temporadas = serie.seasons?.filter(s => s.season_number > 0) || [];
  const recomendaciones = serie.recommendations?.results?.slice(0, 20) || [];

  return (
    <div className="min-h-screen">
      {/* Backdrop */}
      <section className="relative h-[55vh] sm:h-[65vh] overflow-hidden">
        <img src={getImageUrl(serie.backdrop_path, '/w1280')} alt={serie.name} className="w-full h-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/70 to-gray-950/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-gray-950/20" />
      </section>

      {/* Contenido */}
      <div className="relative -mt-64 z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Poster */}
          <div className="flex-shrink-0 w-48 sm:w-56 lg:w-64 mx-auto lg:mx-0">
            <img src={getImageUrl(serie.poster_path, '/w500')} alt={serie.name} className="w-full rounded-2xl shadow-2xl shadow-black/50 border border-white/5" />
          </div>

          {/* Info */}
          <div className="flex-1 pt-4 lg:pt-16">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-3">{serie.name}</h1>

            {/* Metadata */}
            <div className="flex flex-wrap items-center gap-3 mb-5 text-sm">
              <span className={`flex items-center gap-1 font-bold text-lg ${colorRating(serie.vote_average)}`}>
                <span className="text-amber-400">★</span> {formatearRating(serie.vote_average)}
              </span>
              <span className="text-gray-600">•</span>
              <span className="text-gray-400">{obtenerAnio(serie.first_air_date)}</span>
              <span className="text-gray-600">•</span>
              <span className="text-gray-400">{serie.number_of_seasons} temporada{serie.number_of_seasons !== 1 ? 's' : ''}</span>
              <span className="text-gray-600">•</span>
              <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                serie.status === 'Returning Series' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-500/15 text-gray-400'
              }`}>
                {serie.status === 'Returning Series' ? 'En emisión' : serie.status === 'Ended' ? 'Finalizada' : serie.status}
              </span>
            </div>

            {/* Géneros */}
            <div className="flex flex-wrap gap-2 mb-5">
              {serie.genres?.map((g) => (
                <span key={g.id} className="px-3 py-1.5 rounded-lg bg-white/5 text-gray-300 text-xs font-medium border border-white/5">{g.name}</span>
              ))}
            </div>

            {/* Sinopsis */}
            <p className="text-gray-400 leading-relaxed max-w-3xl mb-6">{serie.overview || 'Sin sinopsis disponible.'}</p>

            {/* Botón Ver */}
            <button
              onClick={() => setMostrarReproductor(true)}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/25 active:scale-95 text-lg mb-6"
              id="play-series-btn"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              Ver Serie
            </button>
          </div>
        </div>

        {/* Selector de Temporada y Episodio */}
        <section className="mt-10" id="season-selector">
          <h2 className="text-xl font-bold text-white mb-4">📺 Temporadas y Episodios</h2>

          {/* Tabs de temporadas */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-3 mb-4">
            {temporadas.map((temp) => (
              <button
                key={temp.season_number}
                onClick={() => setTemporadaSeleccionada(temp.season_number)}
                className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  temporadaSeleccionada === temp.season_number
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20'
                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
                }`}
                id={`season-tab-${temp.season_number}`}
              >
                T{temp.season_number}
              </button>
            ))}
          </div>

          {/* Lista de episodios */}
          {cargandoEpisodios ? (
            <Loader texto="Cargando episodios..." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {episodios.map((ep) => (
                <button
                  key={ep.episode_number}
                  onClick={() => { setEpisodioSeleccionado(ep.episode_number); setMostrarReproductor(true); }}
                  className={`text-left p-3 rounded-xl transition-all group ${
                    episodioSeleccionado === ep.episode_number && mostrarReproductor
                      ? 'bg-violet-500/15 border border-violet-500/30 ring-1 ring-violet-500/20'
                      : 'bg-white/[0.02] hover:bg-white/5 border border-white/5 hover:border-white/10'
                  }`}
                  id={`episode-btn-${ep.episode_number}`}
                >
                  <div className="flex items-start gap-3">
                    {/* Thumbnail del episodio */}
                    <div className="flex-shrink-0 w-24 h-14 rounded-lg overflow-hidden bg-gray-800">
                      {ep.still_path ? (
                        <img src={getImageUrl(ep.still_path, '/w300')} alt={ep.name} className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-700">
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 mb-0.5">Episodio {ep.episode_number}</p>
                      <p className="text-sm text-white font-medium truncate group-hover:text-violet-300 transition-colors">{ep.name}</p>
                      {ep.vote_average > 0 && (
                        <p className="text-xs text-gray-500 mt-0.5">★ {ep.vote_average.toFixed(1)}</p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Reproductor */}
        {mostrarReproductor && (
          <div className="mt-10 animate-slideUp" id="player-section">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">
                📺 T{temporadaSeleccionada} E{episodioSeleccionado} - {episodios.find(e => e.episode_number === episodioSeleccionado)?.name || ''}
              </h2>
              <button onClick={() => setMostrarReproductor(false)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <VideoPlayer
              contentId={id}
              imdbId={imdbId}
              tipo="series"
              titulo={serie.name}
              temporada={temporadaSeleccionada}
              episodio={episodioSeleccionado}
            />
          </div>
        )}

        {/* Recomendaciones */}
        {recomendaciones.length > 0 && (
          <div className="mt-8">
            <ContentRow titulo="Series Similares" emoji="💡" items={recomendaciones} tipo="series" />
          </div>
        )}
      </div>
    </div>
  );
}
