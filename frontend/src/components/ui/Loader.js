// ===========================================
// Loader - CineStream Frontend
// Indicador de carga animado
// ===========================================

export default function Loader({ texto = 'Cargando...', fullScreen = false }) {
  const contenido = (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* Spinner */}
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-violet-500 animate-spin" />
        <div className="absolute inset-2 rounded-full border-4 border-transparent border-t-fuchsia-500 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
      </div>
      {texto && (
        <p className="text-gray-400 text-sm animate-pulse">{texto}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-gray-950 flex items-center justify-center z-50">
        {contenido}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-20">
      {contenido}
    </div>
  );
}
