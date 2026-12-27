type BotonFavoritaProps = { artista: string; favorita: boolean; onPulsar: () => void };

// Estrella para guardar una actuación en «Mi ruta»: rellena si ya está guardada
function BotonFavorita({ artista, favorita, onPulsar }: BotonFavoritaProps) {
  return (
    <button
      type="button"
      onClick={onPulsar}
      aria-pressed={favorita}
      aria-label={`${artista}, en mi ruta`}
      title={favorita ? "Quitar de mi ruta" : "Guardar en mi ruta"}
      className="absolute right-0.5 top-0.5 flex h-8 max-h-[calc(100%-4px)] w-8 items-center justify-center rounded text-white hover:bg-white/20"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`h-5 max-h-full w-5 stroke-2 ${
          favorita ? "fill-amber-300 stroke-amber-300" : "fill-none stroke-current"
        }`}
        strokeLinejoin="round"
      >
        <path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z" />
      </svg>
    </button>
  );
}

export default BotonFavorita;
