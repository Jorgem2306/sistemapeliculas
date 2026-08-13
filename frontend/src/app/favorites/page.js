'use client';
// ===========================================
// Página de Favoritos - CineStream
// Lista de contenido favorito del usuario
// ===========================================

import { useState, useEffect } from 'react';
import ContentCard from '@/components/ui/ContentCard';
import Loader from '@/components/ui/Loader';
import { obtenerUserId } from '@/lib/utils';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function FavoritesPage() {
  const [favoritos, setFavoritos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState('all');

  useEffect(() => { cargarFavoritos(); }, []);

  const cargarFavoritos = async () => {
    setCargando(true);
    try {
      const userId = obtenerUserId();
      const res = await fetch(`${API_URL}/users/${userId}/favorites`);
      const data = await res.json();
      if (data.success) {
        setFavoritos(data.data || []);
      }
    } catch (err) {
      console.error('Error cargando favoritos:', err);
    } finally {
      setCargando(false);
    }
  };

  const eliminarFavorito = async (favoritoId) => {
    try {
      const userId = obtenerUserId();
      await fetch(`${API_URL}/users/${userId}/favorites/${favoritoId}`, { method: 'DELETE' });
      setFavoritos(prev => prev.filter(f => f.id !== favoritoId));
    } catch (err) {
      console.error('Error eliminando favorito:', err);
    }
  };

  const favoritosFiltrados = filtroTipo === 'all'
    ? favoritos
    : favoritos.filter(f => f.contentType === filtroTipo);

  const FILTROS = [
    { id: 'all', label: 'Todos', emoji: '📋' },
    { id: 'movie', label: 'Películas', emoji: '🎬' },
    { id: 'series', label: 'Series', emoji: '📺' },
    { id: 'anime', label: 'Anime', emoji: '🎌' },
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl sm:text-4xl font-black text-white mb-6">
        ❤️ Mis Favoritos
      </h1>

      {/* Filtros */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-8">
        {FILTROS.map((filtro) => (
          <button
            key={filtro.id}
            onClick={() => setFiltroTipo(filtro.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
              filtroTipo === filtro.id
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20'
                : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
            }`}
            id={`fav-filter-${filtro.id}`}
          >
            <span>{filtro.emoji}</span>
            {filtro.label}
            {filtro.id !== 'all' && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/10">
                {favoritos.filter(f => f.contentType === filtro.id).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {cargando ? (
        <Loader texto="Cargando favoritos..." />
      ) : favoritosFiltrados.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {favoritosFiltrados.map((fav) => (
            <div key={fav.id} className="relative group">
              <ContentCard
                item={{
                  id: fav.tmdbId || fav.contentId,
                  mal_id: fav.malId || fav.contentId,
                  title: fav.title,
                  name: fav.title,
                  poster_path: fav.posterPath,
                  images: fav.contentType === 'anime' ? { jpg: { large_image_url: fav.posterPath } } : undefined,
                }}
                tipo={fav.contentType}
              />
              {/* Botón eliminar */}
              <button
                onClick={(e) => { e.preventDefault(); eliminarFavorito(fav.id); }}
                className="absolute top-2 left-2 p-1.5 rounded-lg bg-red-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-500"
                title="Eliminar de favoritos"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <span className="text-6xl mb-4 block">💔</span>
          <h2 className="text-2xl font-bold text-white mb-2">Sin favoritos aún</h2>
          <p className="text-gray-400">Explora el catálogo y agrega contenido a tus favoritos.</p>
        </div>
      )}
    </div>
  );
}
