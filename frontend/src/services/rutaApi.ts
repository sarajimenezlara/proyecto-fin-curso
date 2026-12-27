import type { ActuacionDeRuta } from "../types/Horario";
import { enviar, pedir } from "./api";

export async function getMiRuta(
  signal?: AbortSignal,
): Promise<ActuacionDeRuta[]> {
  return (await pedir<{ ruta: ActuacionDeRuta[] }>("ruta", { signal })).ruta;
}

// Devuelve las que ya estaban guardadas y coinciden en hora con esta
export async function guardarEnRuta(actuacionId: number): Promise<string[]> {
  const respuesta = await enviar<{ coincide_con: string[] }>(
    "PUT",
    `ruta/${actuacionId}`,
  );
  return respuesta.coincide_con;
}

export async function quitarDeRuta(actuacionId: number): Promise<void> {
  await enviar("DELETE", `ruta/${actuacionId}`);
}
