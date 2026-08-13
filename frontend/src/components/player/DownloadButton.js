'use client';
// ===========================================
// DownloadButton - CineStream Frontend
// Botón de descarga directa
// ===========================================

export default function DownloadButton({ contentId, tipo, titulo, embedUrl }) {
  const handleDescargar = () => {
    // Abrir la URL del embed en una nueva pestaña
    // El usuario puede usar las herramientas del proveedor para descargar
    if (embedUrl) {
      window.open(embedUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <button
      onClick={handleDescargar}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 transition-all border border-emerald-500/20 text-sm font-medium"
      id="download-btn"
      title={`Descargar ${titulo}`}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/>
        <line x1="12" x2="12" y1="15" y2="3"/>
      </svg>
      <span className="hidden sm:inline">Descargar</span>
    </button>
  );
}
