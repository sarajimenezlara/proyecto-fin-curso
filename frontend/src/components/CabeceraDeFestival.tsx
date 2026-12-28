import { Link } from "react-router";
import type { Festival } from "../types/Festival";
import SelloFestival from "./SelloFestival";

type CabeceraDeFestivalProps = { festival: Festival; titulo: string };

// Arriba de las páginas que son una parte de un festival, para saber de cuál y poder volver
function CabeceraDeFestival({ festival, titulo }: CabeceraDeFestivalProps) {
  return (
    <div className="flex items-center gap-4">
      <SelloFestival id={festival.id} />
      <div>
        <Link to={`/festivales/${festival.id}`} className="enlace">
          {festival.nombre}
        </Link>
        <h1 className="titular text-5xl">{titulo}</h1>
      </div>
    </div>
  );
}

export default CabeceraDeFestival;
