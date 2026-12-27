import { Link } from "react-router";
import { coloresDeFestival } from "../utils/colores";
import Motivo from "./Motivo";

// El logo de Festora: los arcos son el «aura». Es el mismo dibujo que el icono
// de la pestaña (public/favicon.svg) y lleva a la portada.
function Logo() {
  const { fondo, claro } = coloresDeFestival(0);
  return (
    <Link to="/" aria-label="Festora, ir a la portada" className="flex items-center gap-2">
      <span
        className="block size-9 shrink-0"
        style={{ backgroundColor: fondo, color: claro }}
      >
        <Motivo id={0} className="size-full" />
      </span>
      <span className="titular text-3xl">Festora</span>
    </Link>
  );
}

export default Logo;
