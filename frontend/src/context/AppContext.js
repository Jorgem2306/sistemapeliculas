'use client';
// ===========================================
// Context Global - CineStream Frontend
// Estado global de la aplicación
// ===========================================

import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

/**
 * Proveedor de contexto global de la aplicación.
 * Maneja idioma preferido, tema y estado del usuario.
 */
export function AppProvider({ children }) {
  // Idioma de audio preferido
  const [idioma, setIdioma] = useState('es-lat');
  // Tema (siempre dark en esta versión)
  const [tema, setTema] = useState('dark');
  // Sidebar abierta/cerrada
  const [sidebarAbierta, setSidebarAbierta] = useState(false);
  // Modal de búsqueda
  const [busquedaAbierta, setBusquedaAbierta] = useState(false);

  // Cargar preferencias del localStorage al montar
  useEffect(() => {
    const idiomaGuardado = localStorage.getItem('cinestream_idioma');
    if (idiomaGuardado) setIdioma(idiomaGuardado);

    const temaGuardado = localStorage.getItem('cinestream_tema');
    if (temaGuardado) setTema(temaGuardado);
  }, []);

  // Guardar idioma cuando cambie
  const cambiarIdioma = (nuevoIdioma) => {
    setIdioma(nuevoIdioma);
    localStorage.setItem('cinestream_idioma', nuevoIdioma);
  };

  // Toggle sidebar
  const toggleSidebar = () => setSidebarAbierta(!sidebarAbierta);

  // Toggle búsqueda
  const toggleBusqueda = () => setBusquedaAbierta(!busquedaAbierta);

  const valor = {
    idioma,
    cambiarIdioma,
    tema,
    setTema,
    sidebarAbierta,
    setSidebarAbierta,
    toggleSidebar,
    busquedaAbierta,
    setBusquedaAbierta,
    toggleBusqueda,
  };

  return (
    <AppContext.Provider value={valor}>
      {children}
    </AppContext.Provider>
  );
}

/**
 * Hook para acceder al contexto global.
 */
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp debe usarse dentro de un AppProvider');
  }
  return context;
}
