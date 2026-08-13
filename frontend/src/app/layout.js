// ===========================================
// Layout Raíz - CineStream Frontend
// Configuración global, metadata SEO y providers
// ===========================================

import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { AppProvider } from '@/context/AppContext';

export const metadata = {
  title: {
    default: 'CineStream | Películas, Series y Anime en Streaming',
    template: '%s | CineStream',
  },
  description: 'Tu plataforma de catálogo y streaming favorita. Explora miles de películas, series y anime con la mejor calidad. Estrenos diarios, múltiples idiomas y subtítulos.',
  keywords: ['streaming', 'películas', 'series', 'anime', 'ver online', 'estrenos', 'catálogo'],
  openGraph: {
    title: 'CineStream | Películas, Series y Anime en Streaming',
    description: 'Explora miles de películas, series y anime con la mejor calidad disponible.',
    type: 'website',
    locale: 'es_MX',
    siteName: 'CineStream',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen bg-gray-950 text-gray-200 antialiased">
        <AppProvider>
          {/* Navbar fijo */}
          <Navbar />

          {/* Contenido principal */}
          <main className="min-h-screen">
            {children}
          </main>

          {/* Footer */}
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
