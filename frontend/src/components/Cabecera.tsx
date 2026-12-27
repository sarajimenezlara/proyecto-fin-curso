import { Link, NavLink } from "react-router";
import type { Usuario } from "../types/Usuario";
import Logo from "./Logo";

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
    <header className="bg-pastel">
      {/* En pantallas estrechas, los enlaces bajan a otra línea (order-last) */}
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 md:flex-nowrap md:gap-x-8">
        <Logo />
        <nav
          aria-label="Principal"
          className="order-last flex w-full flex-wrap gap-x-5 gap-y-2 md:order-none md:w-auto md:grow"
        >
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
          <div className="flex min-w-0 flex-1 items-center justify-end gap-3 md:flex-none">
            {/* Si el nombre no cabe, se corta con puntos suspensivos */}
            <span className="truncate md:max-w-48">{usuario.nombre}</span>
            <button
              type="button"
              onClick={onSalir}
              className="shrink-0 rounded-sm border border-tinta px-3 py-1 font-medium hover:bg-white/60"
            >
              Salir
            </button>
          </div>
        ) : (
          <Link
            to="/entrar"
            className="shrink-0 rounded-sm border border-tinta px-3 py-1 font-medium hover:bg-white/60"
          >
            Entrar
          </Link>
        )}
      </div>
    </header>
  );
}

export default Cabecera;
