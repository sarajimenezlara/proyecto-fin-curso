import { Link } from "react-router";
import type { Participacion } from "../types/Usuario";
import SelloFestival from "./SelloFestival";

// Festivales en los que participa quien ha iniciado sesión, borradores incluidos
function TusFestivales({ participaciones }: { participaciones: Participacion[] }) {
  if (participaciones.length === 0) return null;
  return (
    <section className="mb-12">
      <h2 className="titular text-3xl">Tus festivales</h2>
      <ul className="mt-4 divide-y divide-slate-200 bg-white">
        {participaciones.map((p) => (
          <li key={p.festival_id} className="group relative flex items-center gap-4 p-4 hover:bg-pastel/25">
            <SelloFestival id={p.festival_id} />
            <div>
              <Link
                to={`/festivales/${p.festival_id}`}
                className="titular enlace-tarjeta text-2xl group-hover:underline"
              >
                {p.festival}
              </Link>
              <p className="text-slate-700">
                {p.rol === "organizador" ? "Lo organizas" : "Trabajas en él"}
                {p.estado === "borrador" && ", en borrador"}
                {p.solicitudes_pendientes === 1 && ", 1 solicitud por revisar"}
                {p.solicitudes_pendientes > 1 &&
                  `, ${p.solicitudes_pendientes} solicitudes por revisar`}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default TusFestivales;
