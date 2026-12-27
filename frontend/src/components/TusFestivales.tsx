import { Link } from "react-router";
import type { Participacion } from "../types/Usuario";

// Festivales en los que participa quien ha iniciado sesión, borradores incluidos
function TusFestivales({ participaciones }: { participaciones: Participacion[] }) {
  return (
    <section className="mb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Tus festivales</h2>
        <Link
          to="/festivales/nuevo"
          className="rounded-md bg-orange-700 px-4 py-2 font-semibold text-white hover:bg-orange-800"
        >
          Crear un festival
        </Link>
      </div>
      {participaciones.length === 0 ? (
        <p className="mt-3 text-slate-700">
          Todavía no participas en ninguno. Si creas uno, serás su organizador.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
          {participaciones.map((p) => (
            <li
              key={p.festival_id}
              className="flex flex-wrap items-center justify-between gap-x-4 px-4 py-3"
            >
              <Link
                to={`/festivales/${p.festival_id}`}
                className="font-semibold text-orange-800 underline"
              >
                {p.festival}
              </Link>
              <span className="text-slate-700">
                {p.rol === "organizador" ? "Lo organizas" : "Trabajas en él"}
                {p.estado === "borrador" && ", en borrador"}
                {p.solicitudes_pendientes === 1 && ", 1 solicitud por revisar"}
                {p.solicitudes_pendientes > 1 &&
                  `, ${p.solicitudes_pendientes} solicitudes por revisar`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default TusFestivales;
