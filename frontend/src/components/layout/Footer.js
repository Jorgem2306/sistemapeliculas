'use client';
// ===========================================
// Footer - CineStream Frontend
// ===========================================

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="relative mt-20 border-t border-white/5">
      {/* Gradiente decorativo */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo y descripción */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                <span className="text-white font-black text-xs">CS</span>
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                CineStream
              </span>
            </div>
            <p className="text-gray-500 text-sm max-w-md leading-relaxed">
              Tu plataforma de catálogo y streaming favorita. Explora miles de películas, series y anime con la mejor calidad disponible.
            </p>
          </div>

          {/* Links rápidos */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Explorar</h4>
            <ul className="space-y-2">
              {['Películas', 'Series', 'Anime', 'Estrenos'].map((item) => (
                <li key={item}>
                  <Link href="/search" className="text-gray-500 hover:text-violet-400 text-sm transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Info</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li>Datos: TMDB API</li>
              <li>Anime: Jikan API</li>
              <li>Subtítulos: OpenSubtitles</li>
            </ul>
          </div>
        </div>

        {/* Línea divisora */}
        <div className="mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-600 text-xs">
            © {new Date().getFullYear()} CineStream. Los datos provienen de TMDB y Jikan.
          </p>
          <p className="text-gray-700 text-xs">
            Este proyecto no aloja ni distribuye contenido protegido.
          </p>
        </div>
      </div>
    </footer>
  );
}
