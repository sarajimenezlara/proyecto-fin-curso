import type { Aforo, DatosAforo, Estadisticas, RegistroAforo } from "../types/Aforo";
import { enviar, pedir } from "./api";

export function getAforo(festivalId: string, signal?: AbortSignal): Promise<Aforo> {
  return pedir<Aforo>(`festivales/${encodeURIComponent(festivalId)}/aforo`, { signal });
}

export async function apuntarAforo(
  festivalId: number,
  datos: DatosAforo,
): Promise<RegistroAforo> {
  const ruta = `festivales/${festivalId}/aforo`;
  return (await enviar<{ registro: RegistroAforo }>("POST", ruta, datos)).registro;
}

export async function borrarRegistro(id: number): Promise<void> {
  await enviar("DELETE", `aforo/${id}`);
}

export function getEstadisticas(
  festivalId: string,
  signal: AbortSignal,
): Promise<Estadisticas> {
  const ruta = `festivales/${encodeURIComponent(festivalId)}/estadisticas`;
  return pedir<Estadisticas>(ruta, { signal });
}
