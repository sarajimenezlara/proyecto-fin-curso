import type { ReactNode } from "react";
import { Link } from "react-router";
import type { MiActuacion } from "../types/Horario";
import { acentoDeFestival } from "../utils/colores";
import Fecha from "./Fecha";

type ListaPorNochesProps<A extends MiActuacion> = {
  actuaciones: A[]; // ya ordenadas por hora
  children: (actuacion: A) => ReactNode; // cómo se enseña cada una
};

// Actuaciones agrupadas por noche y festival, con la fecha en grande al lado
function ListaPorNoches<A extends MiActuacion>({
  actuaciones,
  children,
}: ListaPorNochesProps<A>) {
  const noches = new Map<string, A[]>();
  for (const a of actuaciones) {
    const clave = `${a.dia} ${a.festival_id}`;
    noches.set(clave, [...(noches.get(clave) ?? []), a]);
  }
  return (
    <ul className="space-y-6">
      {[...noches].map(([clave, suyas]) => (
        <li
          key={clave}
          className="flex gap-4"
          style={acentoDeFestival(suyas[0].festival_id)}
        >
          <Fecha dia={suyas[0].dia} festivalId={suyas[0].festival_id} />
          <div className="min-w-0 flex-1">
            <Link to={`/festivales/${suyas[0].festival_id}`} className="enlace">
              {suyas[0].festival}
            </Link>
            <ul className="mt-2 divide-y divide-slate-200 bg-white">
              {suyas.map((a) => (
                <li key={a.id} className="p-4">
                  {children(a)}
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default ListaPorNoches;
