import { Link, NavLink } from "react-router";
import type { Usuario } from "../types/Usuario";

type CabeceraProps = { usuario: Usuario | null; onSalir: () => void };

function Cabecera({ usuario, onSalir }: CabeceraProps) {
  const esAdmin = usuario?.rol === "admin";
  const esArtista = usuario?.rol === "artista";
  const trabaja = usuario?.participaciones.some((p) => p.rol === "trabajador");
  const organiza = usuario?.participaciones.some((p) => p.rol === "organizador");

  // Cada persona ve solo los enlaces que le sirven
  const enlaces = [
    { ruta: "/", texto: "Festivales", visible: true },
    { ruta: "/favoritos", texto: "Favoritos", visible: usuario !== null },
    { ruta: "/mi-ruta", texto: "Mi ruta", visible: usuario !== null },
    { ruta: "/artistas", texto: "Artistas", visible: esAdmin || organiza },
    { ruta: "/mis-actuaciones", texto: "Mis actuaciones", visible: esArtista },
    { ruta: "/mi-ficha", texto: "Mi ficha", visible: esArtista },
    { ruta: "/mis-turnos", texto: "Mis turnos", visible: trabaja },
    { ruta: "/cuentas", texto: "Cuentas", visible: esAdmin },
  ].filter((e) => e.visible);

  return (
    <header className="bg-tinta text-white [&_:focus-visible]:outline-white">
      {/* En el móvil, los enlaces van debajo del nombre para que quepan */}
      <div
        className={`mx-auto flex max-w-5xl justify-between gap-x-6 gap-y-3 px-4 py-4 sm:flex-row sm:items-center ${usuario ? "flex-col-reverse" : "items-center"}`}
      >
        <nav aria-label="Principal" className="flex flex-wrap gap-x-5 gap-y-2">
          {enlaces.map((e) => (
            <NavLink
              key={e.ruta}
              to={e.ruta}
              className={({ isActive }) =>
                isActive ? "font-bold underline decoration-2 underline-offset-8" : "hover:underline"
              }
            >
              {e.texto}
            </NavLink>
          ))}
        </nav>
        {usuario ? (
          <div className="flex items-center justify-between gap-4">
            <span>{usuario.nombre}</span>
            <button
              type="button"
              onClick={onSalir}
              className="rounded-sm border border-slate-500 px-3 py-1 hover:bg-slate-800"
            >
              Salir
            </button>
          </div>
        ) : (
          <Link
            to="/entrar"
            className="rounded-sm border border-slate-500 px-3 py-1 hover:bg-slate-800"
          >
            Entrar
          </Link>
        )}
      </div>
    </header>
  );
}

export default Cabecera;
