import type { RolGeneral, Usuario } from "../types/Usuario";

const NOMBRE_ROL: Record<RolGeneral, string> = {
  usuario: "Usuario",
  artista: "Artista",
  admin: "Administrador",
};

// Lo que ve cada persona al entrar: su rol y los festivales en los que participa
function PanelUsuario({ usuario }: { usuario: Usuario }) {
  return (
    <section>
      <h1 className="text-3xl font-bold">Hola, {usuario.nombre}</h1>
      <p className="mt-1 text-slate-700">
        Tipo de cuenta: {NOMBRE_ROL[usuario.rol]}
      </p>
      <h2 className="mt-8 text-xl font-semibold">Tus festivales</h2>
      {usuario.participaciones.length === 0 ? (
        <p className="mt-2 text-slate-700">
          Todavía no participas en ningún festival.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
          {usuario.participaciones.map((p) => (
            <li
              key={p.festival_id}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <span className="font-medium">{p.festival}</span>
              <span className="text-slate-700">
                {p.rol === "organizador" ? "Organización" : "Trabajo"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default PanelUsuario;
