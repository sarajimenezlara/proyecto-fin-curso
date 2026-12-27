import type {
  Actuacion,
  DatosActuacion,
  Horario,
  MiActuacion,
} from "../types/Horario";
import type { Cambio } from "../types/Propuesta";
import { enviar, pedir } from "./api";

export function getHorario(
  festivalId: number,
  signal?: AbortSignal,
): Promise<Horario> {
  return pedir<Horario>(`festivales/${festivalId}/horario`, { signal });
}

// Sin id crea la actuación; con id cambia la que ya existe
export async function guardarActuacion(
  festivalId: number,
  datos: DatosActuacion,
  id?: number,
): Promise<Actuacion> {
  const respuesta =
    id === undefined
      ? await enviar<{ actuacion: Actuacion }>(
          "POST",
          `festivales/${festivalId}/actuaciones`,
          datos,
        )
      : await enviar<{ actuacion: Actuacion }>("PUT", `actuaciones/${id}`, datos);
  return respuesta.actuacion;
}

// Las del artista que ha iniciado sesión, en festivales publicados
export async function getMisActuaciones(
  signal: AbortSignal,
): Promise<MiActuacion[]> {
  return (await pedir<{ actuaciones: MiActuacion[] }>("actuaciones", { signal }))
    .actuaciones;
}

// Guarda de una vez todos los cambios de una propuesta de la IA
export async function guardarPropuesta(
  festivalId: number,
  cambios: Cambio[],
): Promise<void> {
  await enviar("PUT", `festivales/${festivalId}/horario`, { cambios });
}

export async function borrarActuacion(id: number): Promise<void> {
  await enviar("DELETE", `actuaciones/${id}`);
}
