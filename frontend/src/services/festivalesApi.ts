import type {
  DatosEscenario,
  DatosFestival,
  EstadoFestival,
  Festival,
  FestivalCompleto,
} from "../types/Festival";
import { enviar, pedir } from "./api";

type Respuesta = { festival: FestivalCompleto };

export async function getFestivales(signal: AbortSignal): Promise<Festival[]> {
  return (await pedir<{ festivales: Festival[] }>("festivales", { signal }))
    .festivales;
}

export async function getFestival(
  id: string,
  signal?: AbortSignal,
): Promise<FestivalCompleto> {
  const ruta = `festivales/${encodeURIComponent(id)}`;
  return (await pedir<Respuesta>(ruta, { signal })).festival;
}

export async function crearFestival(
  datos: DatosFestival,
): Promise<FestivalCompleto> {
  return (await enviar<Respuesta>("POST", "festivales", datos)).festival;
}

export async function actualizarFestival(
  id: number,
  datos: DatosFestival,
): Promise<FestivalCompleto> {
  return (await enviar<Respuesta>("PUT", `festivales/${id}`, datos)).festival;
}

export async function cambiarEstado(
  id: number,
  estado: EstadoFestival,
): Promise<FestivalCompleto> {
  return (await enviar<Respuesta>("PUT", `festivales/${id}/estado`, { estado }))
    .festival;
}

export async function borrarFestival(id: number): Promise<void> {
  await enviar("DELETE", `festivales/${id}`);
}

// Sin id crea el escenario; con id cambia el que ya existe
export async function guardarEscenario(
  festivalId: number,
  datos: DatosEscenario,
  id?: number,
): Promise<void> {
  if (id === undefined) {
    await enviar("POST", `festivales/${festivalId}/escenarios`, datos);
  } else {
    await enviar("PUT", `escenarios/${id}`, datos);
  }
}

export async function borrarEscenario(id: number): Promise<void> {
  await enviar("DELETE", `escenarios/${id}`);
}
