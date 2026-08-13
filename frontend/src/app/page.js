'use client';
// ===========================================
// Página Principal (Home) - CineStream
// Hero carousel + filas de contenido trending
// ===========================================

import { useState, useEffect } from 'react';
import HeroCarousel from '@/components/ui/HeroCarousel';
import ContentRow from '@/components/ui/ContentRow';
import Loader from '@/components/ui/Loader';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function HomePage() {
  const [datos, setDatos] = useState({
    trending: [],
    peliculasPopulares: [],
    peliculasCartelera: [],
    seriesPopulares: [],
    seriesTendencia: [],
    animeTop: [],
    animeTemporada: [],
  });
  const [cargando, setCargando] = useState(true);
  const [errores, setErrores] = useState([]);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setCargando(true);

    // Cargar todos los datos en paralelo
    const peticiones = [
      { key: 'trending', url: '/movies/trending?time_window=day' },
      { key: 'peliculasPopulares', url: '/movies/popular' },
      { key: 'peliculasCartelera', url: '/movies/now-playing' },
      { key: 'seriesPopulares', url: '/series/popular' },
      { key: 'seriesTendencia', url: '/series/trending?time_window=day' },
      { key: 'animeTop', url: '/anime/top?filter=bypopularity' },
      { key: 'animeTemporada', url: '/anime/seasonal' },
    ];

    const resultados = await Promise.allSettled(
      peticiones.map(async (p) => {
        try {
          const res = await fetch(`${API_URL}${p.url}`);
          const data = await res.json();
          return { key: p.key, data: data.success ? data.data : null };
        } catch {
          return { key: p.key, data: null };
        }
      })
    );

    const nuevosDatos = {};
    const nuevosErrores = [];

    resultados.forEach((resultado) => {
      if (resultado.status === 'fulfilled' && resultado.value.data) {
        const { key, data } = resultado.value;
        // TMDB devuelve data.results, Jikan devuelve data.data
        nuevosDatos[key] = data.results || data.data || [];
      } else {
        nuevosErrores.push(resultado.value?.key || 'desconocido');
      }
    });

    setDatos(prev => ({ ...prev, ...nuevosDatos }));
    setErrores(nuevosErrores);
    setCargando(false);
  };

  if (cargando) {
    return <Loader fullScreen texto="Cargando CineStream..." />;
  }

  return (
    <div className="min-h-screen">
      {/* Hero Carousel con trending */}
      <HeroCarousel items={datos.trending} />

      {/* Filas de contenido */}
      <div className="relative -mt-16 z-10 space-y-2">
        {/* Películas en Cartelera */}
        {datos.peliculasCartelera.length > 0 && (
          <ContentRow
            titulo="Estrenos en Cartelera"
            emoji="🎬"
            items={datos.peliculasCartelera}
            tipo="movie"
          />
        )}

        {/* Series en Tendencia */}
        {datos.seriesTendencia.length > 0 && (
          <ContentRow
            titulo="Series en Tendencia"
            emoji="📺"
            items={datos.seriesTendencia}
            tipo="series"
          />
        )}

        {/* Películas Populares */}
        {datos.peliculasPopulares.length > 0 && (
          <ContentRow
            titulo="Películas Populares"
            emoji="🔥"
            items={datos.peliculasPopulares}
            tipo="movie"
          />
        )}

        {/* Anime de Temporada */}
        {datos.animeTemporada.length > 0 && (
          <ContentRow
            titulo="Anime de Temporada"
            emoji="🎌"
            items={datos.animeTemporada}
            tipo="anime"
          />
        )}

        {/* Series Populares */}
        {datos.seriesPopulares.length > 0 && (
          <ContentRow
            titulo="Series Populares"
            emoji="⭐"
            items={datos.seriesPopulares}
            tipo="series"
          />
        )}

        {/* Top Anime */}
        {datos.animeTop.length > 0 && (
          <ContentRow
            titulo="Top Anime"
            emoji="🏆"
            items={datos.animeTop}
            tipo="anime"
          />
        )}

        {/* Mensaje si no hay datos */}
        {Object.values(datos).every(arr => arr.length === 0) && (
          <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
            <span className="text-6xl mb-4">🎬</span>
            <h2 className="text-2xl font-bold text-white mb-2">Bienvenido a CineStream</h2>
            <p className="text-gray-400 max-w-md mb-6">
              Configura tu clave de API de TMDB en el archivo <code className="px-2 py-1 bg-gray-800 rounded text-violet-400 text-sm">.env</code> del backend para comenzar a ver contenido.
            </p>
            <div className="p-4 rounded-xl bg-gray-900 border border-white/5 text-left text-sm text-gray-400 font-mono max-w-lg">
              <p className="text-gray-500"># backend/.env</p>
              <p>TMDB_API_KEY=<span className="text-violet-400">tu_clave_aqui</span></p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
