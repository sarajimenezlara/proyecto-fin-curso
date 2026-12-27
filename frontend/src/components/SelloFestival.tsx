import { coloresDeFestival } from "../utils/colores";
import Motivo from "./Motivo";

// El cartel de un festival en pequeño, para reconocerlo en las listas
function SelloFestival({ id }: { id: number }) {
  const { fondo, claro } = coloresDeFestival(id);
  return (
    <span
      className="block size-12 shrink-0 overflow-hidden"
      style={{ backgroundColor: fondo, color: claro }}
    >
      <Motivo id={id} className="size-full" />
    </span>
  );
}

export default SelloFestival;
