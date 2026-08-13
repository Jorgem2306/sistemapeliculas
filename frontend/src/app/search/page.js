'use client';
// ===========================================
// Página de Búsqueda - CineStream
// Búsqueda global con filtros por tipo
// ===========================================

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ContentCard from '@/components/ui/ContentCard';
import Loader from '@/components/ui/Loader';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';
  const typeParam = searchParams.get('type') || 'all';

  const [resultados, setResultados] = useState({ tmdb: [], anime: [] });
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState(query);
  const [tipoFiltro, setTipoFiltro] = useState(typeParam);
  const [pagina, setPagina] = useState(1);

  // Contenido por categoría (cuando no hay query)
  const [contenidoCategoria, setContenidoCategoria] = useState([]);
  const [cargandoCategoria, setCargandoCategoria] = useState(false);

  useEffect(() => {
    if (query) {
      buscarContenido();
    } else if (tipoFiltro !== 'all') {
      cargarCategoria();
    }
  }, [query, tipoFiltro, pagina]);

  const buscarContenido = async () => {
    if (!query.trim()) return;
    setCargando(true);
    try {
      const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}&page=${pagina}`);
      const data = await res.json();
      if (data.success) {
        setResultados({
          tmdb: data.data.tmdb?.results || [],
          anime: data.data.anime?.data || [],
        });
      }
    } catch (err) {
      console.error('Error en búsqueda:', err);
    } finally {
      setCargando(false);
    }
  };

  const cargarCategoria = async () => {
    setCargandoCategoria(true);
    try {
      let url;
      if (tipoFiltro === 'movie') url = `${API_URL}/movies/popular?page=${pagina}`;
      else if (tipoFiltro === 'series') url = `${API_URL}/series/popular?page=${pagina}`;
      else if (tipoFiltro === 'anime') url = `${API_URL}/anime/top?page=${pagina}`;

      if (url) {
        const res = await fetch(url);
        const data = await res.json();
        if (data.success) {
          setContenidoCategoria(data.data.results || data.data.data || []);
        }
      }
    } catch (err) {
      console.error('Error cargando categoría:', err);
    } finally {
      setCargandoCategoria(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (busqueda.trim()) {
      router.push(`/search?q=${encodeURIComponent(busqueda.trim())}&type=${tipoFiltro}`);
    }
  };

  const FILTROS = [
    { id: 'all', label: 'Todo', emoji: '🔍' },
    { id: 'movie', label: 'Películas', emoji: '🎬' },
    { id: 'series', label: 'Series', emoji: '📺' },
    { id: 'anime', label: 'Anime', emoji: '🎌' },
  ];

  // Filtrar resultados según el tipo seleccionado
  const getResultadosFiltrados = () => {
    if (!query) return [];

    let items = [];
    if (tipoFiltro === 'all' || tipoFiltro === 'movie') {
      items = [...items, ...resultados.tmdb.filter(r => r.media_type !== 'person').map(r => ({ ...r, _tipo: r.media_type === 'tv' ? 'series' : 'movie' }))];
    }
    if (tipoFiltro === 'anime') {
      items = [...items, ...resultados.anime.map(r => ({ ...r, _tipo: 'anime' }))];
    }
    if (tipoFiltro === 'series') {
      items = resultados.tmdb.filter(r => r.media_type === 'tv').map(r => ({ ...r, _tipo: 'series' }));
    }
    if (tipoFiltro === 'movie') {
      items = resultados.tmdb.filter(r => r.media_type === 'movie' || !r.media_type).map(r => ({ ...r, _tipo: 'movie' }));
    }
    return items;
  };

  const resultadosFiltrados = getResultadosFiltrados();
  const mostrandoCategoria = !query && tipoFiltro !== 'all';

  return (
    <div className="min-h-screen pt-24 pb-12 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-black text-white mb-6">
          {query ? `Resultados para "${query}"` : tipoFiltro !== 'all' ? FILTROS.find(f => f.id === tipoFiltro)?.label : 'Explorar'}
        </h1>

        {/* Barra de búsqueda */}
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="relative max-w-2xl">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar películas, series, anime..."
              className="w-full px-5 py-4 rounded-xl bg-gray-900 text-white placeholder-gray-500 border border-white/5 focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 focus:outline-none transition-all text-lg"
              id="search-page-input"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white transition-colors" id="search-page-btn">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </button>
          </div>
        </form>

        {/* Filtros */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {FILTROS.map((filtro) => (
            <button
              key={filtro.id}
              onClick={() => {
                setTipoFiltro(filtro.id);
                setPagina(1);
                if (query) router.push(`/search?q=${encodeURIComponent(query)}&type=${filtro.id}`);
                else router.push(`/search?type=${filtro.id}`);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                tipoFiltro === filtro.id
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20'
                  : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
              }`}
              id={`filter-${filtro.id}`}
            >
              <span>{filtro.emoji}</span>
              {filtro.label}
            </button>
          ))}
        </div>
      </div>

      {/* Resultados */}
      {cargando || cargandoCategoria ? (
        <Loader texto="Buscando..." />
      ) : (
        <>
          {/* Grid de resultados */}
          {(query ? resultadosFiltrados : contenidoCategoria).length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {(query ? resultadosFiltrados : contenidoCategoria).map((item, index) => (
                <ContentCard
                  key={item.id || item.mal_id || index}
                  item={item}
                  tipo={item._tipo || tipoFiltro === 'all' ? (item.media_type === 'tv' ? 'series' : item.media_type || 'movie') : tipoFiltro}
                />
              ))}
            </div>
          ) : (
            query && (
              <div className="text-center py-20">
                <span className="text-5xl mb-4 block">🔍</span>
                <p className="text-gray-400 text-lg">No se encontraron resultados para &ldquo;{query}&rdquo;</p>
                <p className="text-gray-500 text-sm mt-2">Intenta con otros términos de búsqueda</p>
              </div>
            )
          )}

          {/* Paginación */}
          {((query && resultadosFiltrados.length > 0) || (mostrandoCategoria && contenidoCategoria.length > 0)) && (
            <div className="flex items-center justify-center gap-3 mt-10">
              <button
                onClick={() => setPagina(Math.max(1, pagina - 1))}
                disabled={pagina === 1}
                className="px-4 py-2 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all border border-white/5"
              >
                ← Anterior
              </button>
              <span className="px-4 py-2 rounded-lg bg-violet-500/15 text-violet-400 font-medium text-sm">
                Página {pagina}
              </span>
              <button
                onClick={() => setPagina(pagina + 1)}
                className="px-4 py-2 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-white/5"
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<Loader fullScreen texto="Cargando búsqueda..." />}>
      <SearchContent />
    </Suspense>
  );
}
