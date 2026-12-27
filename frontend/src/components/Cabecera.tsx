import type { Usuario } from "../types/Usuario";

type CabeceraProps = { usuario: Usuario | null; onSalir: () => void };

function Cabecera({ usuario, onSalir }: CabeceraProps) {
  return (
    <header className="bg-slate-900 text-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <p className="text-lg font-bold">Gestión de festivales</p>
        {usuario && (
          <div className="flex items-center gap-4">
            <span>{usuario.nombre}</span>
            <button
              type="button"
              onClick={onSalir}
              className="rounded-md border border-slate-500 px-3 py-1 hover:bg-slate-800"
            >
              Salir
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Cabecera;
