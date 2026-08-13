'use client';
// ===========================================
// Página de Detalle de Anime - CineStream
// Datos de Jikan API + reproductor
// ===========================================

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import VideoPlayer from '@/components/player/VideoPlayer';
import ContentRow from '@/components/ui/ContentRow';
import Loader from '@/components/ui/Loader';
import { formatearRating, colorRating } from '@/lib/utils';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function AnimeDetailPage({ params }) {
  const { id } = use(params);
  const [anime, setAnime] = useState(null);
  const [episodios, setEpisodios] = useState([]);
  const [recomendaciones, setRecomendaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [episodioSeleccionado, setEpisodioSeleccionado] = useState(1);
  const [mostrarReproductor, setMostrarReproductor] = useState(false);

  useEffect(() => { cargarAnime(); }, [id]);

  const cargarAnime = async () => {
    setCargando(true);
    try {
      const [animeRes, epsRes, recsRes] = await Promise.allSettled([
        fetch(`${API_URL}/anime/${id}`).then(r => r.json()),
        fetch(`${API_URL}/anime/${id}/episodes`).then(r => r.json()),
        fetch(`${API_URL}/anime/${id}/recommendations`).then(r => r.json()),
      ]);

      if (animeRes.status === 'fulfilled' && animeRes.value.success) {
        setAnime(animeRes.value.data.data);
      }
      if (epsRes.status === 'fulfilled' && epsRes.value.success) {
        setEpisodios(epsRes.value.data.data || []);
      }
      if (recsRes.status === 'fulfilled' && recsRes.value.success) {
        setRecomendaciones((recsRes.value.data.data || []).map(r => r.entry).slice(0, 20));
      }
    } catch (err) {
      console.error('Error cargando anime:', err);
    } finally {
      setCargando(false);
    }
  };

  if (cargando) return <Loader fullScreen texto="Cargando anime..." />;
  if (!anime) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <span className="text-6xl mb-4">😕</span>
        <h2 className="text-2xl font-bold text-white mb-2">Anime no encontrado</h2>
        <Link href="/" className="text-violet-400 hover:text-violet-300 mt-4">← Volver al inicio</Link>
      </div>
    );
  }

  const imagenFondo = anime.images?.jpg?.large_image_url;
  const trailer = anime.trailer;

  return (
    <div className="min-h-screen">
      {/* Backdrop */}
      <section className="relative h-[55vh] sm:h-[65vh] overflow-hidden">
        <img src={imagenFondo} alt={anime.title} className="w-full h-full object-cover object-center blur-sm scale-105" />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/80 to-gray-950/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-gray-950/30" />
      </section>

      {/* Contenido */}
      <div className="relative -mt-64 z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Poster */}
          <div className="flex-shrink-0 w-48 sm:w-56 lg:w-64 mx-auto lg:mx-0">
            <img src={imagenFondo} alt={anime.title} className="w-full rounded-2xl shadow-2xl shadow-black/50 border border-white/5" />
          </div>

          {/* Info */}
          <div className="flex-1 pt-4 lg:pt-16">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-2">{anime.title}</h1>
            {anime.title_japanese && (
              <p className="text-gray-500 text-lg mb-4">{anime.title_japanese}</p>
            )}

            {/* Metadata */}
            <div className="flex flex-wrap items-center gap-3 mb-5 text-sm">
              {anime.score && (
                <span className={`flex items-center gap-1 font-bold text-lg ${colorRating(anime.score)}`}>
                  <span className="text-amber-400">★</span> {formatearRating(anime.score)}
                </span>
              )}
              <span className="text-gray-600">•</span>
              <span className="text-gray-400">{anime.type}</span>
              <span className="text-gray-600">•</span>
              <span className="text-gray-400">{anime.episodes ? `${anime.episodes} eps` : 'En emisión'}</span>
              {anime.year && (
                <>
                  <span className="text-gray-600">•</span>
                  <span className="text-gray-400">{anime.year}</span>
                </>
              )}
              <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                anime.airing ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-500/15 text-gray-400'
              }`}>
                {anime.airing ? 'En emisión' : anime.status}
              </span>
            </div>

            {/* Géneros */}
            <div className="flex flex-wrap gap-2 mb-5">
              {anime.genres?.map((g) => (
                <span key={g.mal_id} className="px-3 py-1.5 rounded-lg bg-white/5 text-gray-300 text-xs font-medium border border-white/5">{g.name}</span>
              ))}
            </div>

            {/* Sinopsis */}
            <p className="text-gray-400 leading-relaxed max-w-3xl mb-6">{anime.synopsis || 'Sin sinopsis disponible.'}</p>

            {/* Botones */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <button
                onClick={() => setMostrarReproductor(true)}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/25 active:scale-95 text-lg"
                id="play-anime-btn"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                Ver Anime
              </button>
              {trailer?.url && (
                <a href={trailer.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold transition-all border border-white/10">
                  Tráiler
                </a>
              )}
            </div>

            {/* Info extra */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              {anime.studios?.[0] && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Estudio</p>
                  <p className="text-gray-300">{anime.studios[0].name}</p>
                </div>
              )}
              {anime.source && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Fuente</p>
                  <p className="text-gray-300">{anime.source}</p>
                </div>
              )}
              {anime.rating && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Rating</p>
                  <p className="text-gray-300">{anime.rating}</p>
                </div>
              )}
              {anime.members && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Miembros</p>
                  <p className="text-gray-300">{anime.members.toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Episodios */}
        {episodios.length > 0 && (
          <section className="mt-10" id="anime-episodes">
            <h2 className="text-xl font-bold text-white mb-4">🎌 Episodios</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 max-h-80 overflow-y-auto scrollbar-thin pr-2">
              {episodios.map((ep) => (
                <button
                  key={ep.mal_id}
                  onClick={() => { setEpisodioSeleccionado(ep.mal_id); setMostrarReproductor(true); }}
                  className={`text-left p-3 rounded-xl transition-all ${
                    episodioSeleccionado === ep.mal_id && mostrarReproductor
                      ? 'bg-violet-500/15 border border-violet-500/30'
                      : 'bg-white/[0.02] hover:bg-white/5 border border-white/5'
                  }`}
                  id={`anime-ep-${ep.mal_id}`}
                >
                  <p className="text-xs text-gray-500 mb-0.5">Ep {ep.mal_id}</p>
                  <p className="text-sm text-white font-medium truncate">{ep.title || `Episodio ${ep.mal_id}`}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Reproductor */}
        {mostrarReproductor && (
          <div className="mt-10 animate-slideUp" id="player-section">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">🎌 Ep {episodioSeleccionado}</h2>
              <button onClick={() => setMostrarReproductor(false)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <VideoPlayer
              contentId={id}
              tipo="anime"
              titulo={anime.title}
              temporada={1}
              episodio={episodioSeleccionado}
            />
          </div>
        )}

        {/* Recomendaciones */}
        {recomendaciones.length > 0 && (
          <div className="mt-8">
            <ContentRow titulo="Anime Similares" emoji="💡" items={recomendaciones} tipo="anime" />
          </div>
        )}
      </div>
    </div>
  );
}
