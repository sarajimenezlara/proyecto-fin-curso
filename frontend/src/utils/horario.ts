import type { Actuacion, ActuacionConFavorita } from "../types/Horario";
import type { Propuesta } from "../types/Propuesta";

const DIA = 24 * 60;
const CORTE = 8 * 60; // el día del festival va de 08:00 a 08:00, igual que en PHP

// Minutos desde las 08:00. Así la 01:00 queda después de las 23:00, y no antes.
export function aMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return (h * 60 + m - CORTE + DIA) % DIA;
}

// Al revés: 780 -> "21:00"
export function aHora(minutos: number): string {
  const total = (minutos + CORTE) % DIA;
  const dosCifras = (n: number) => String(n).padStart(2, "0");
  return `${dosCifras(Math.floor(total / 60))}:${dosCifras(total % 60)}`;
}

export type Tramo = { desde: number; hasta: number };

export function aTramo(inicio: string, fin: string): Tramo {
  const desde = aMinutos(inicio);
  const hasta = aMinutos(fin);
  return { desde, hasta: hasta > desde ? hasta : hasta + DIA };
}

// <A extends Actuacion> es un genérico: admite también actuaciones con más campos
export type Bloque<A extends Actuacion> = Tramo & { actuacion: A; carril: number };

// Si dos actuaciones de un escenario se solapan, van una al lado de la otra:
// cada una ocupa el primer carril que haya quedado libre.
export function repartirEnCarriles<A extends Actuacion>(
  actuaciones: A[],
): {
  bloques: Bloque<A>[];
  carriles: number;
} {
  const finales: number[] = []; // a qué hora queda libre cada carril
  const bloques = actuaciones
    .map((actuacion) => ({
      actuacion,
      ...aTramo(actuacion.hora_inicio, actuacion.hora_fin),
    }))
    .toSorted((a, b) => a.desde - b.desde)
    .map((bloque) => {
      const libre = finales.findIndex((final) => final <= bloque.desde);
      const carril = libre === -1 ? finales.length : libre;
      finales[carril] = bloque.hasta;
      return { ...bloque, carril };
    });
  return { bloques, carriles: Math.max(finales.length, 1) };
}

// Cómo quedaría el horario si se aceptara la propuesta
export function aplicarPropuesta(
  actuaciones: ActuacionConFavorita[],
  propuesta: Propuesta,
): ActuacionConFavorita[] {
  const cambiadas = new Set(propuesta.cambios.map((c) => c.antes?.id));
  const siguen = actuaciones.filter((a) => !cambiadas.has(a.id));
  const nuevas = propuesta.cambios.flatMap((c) =>
    c.despues ? [{ ...c.despues, favorita: false }] : [],
  );
  return [...siguen, ...nuevas];
}
