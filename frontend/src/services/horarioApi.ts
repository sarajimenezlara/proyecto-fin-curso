import type { Actuacion, DatosActuacion, Horario } from "../types/Horario";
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

export async function borrarActuacion(id: number): Promise<void> {
  await enviar("DELETE", `actuaciones/${id}`);
}
