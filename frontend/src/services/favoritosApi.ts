import type { ActuacionDeRuta } from "../types/Horario";
import { enviar, pedir } from "./api";

export async function getMiRuta(
  signal?: AbortSignal,
): Promise<ActuacionDeRuta[]> {
  return (await pedir<{ ruta: ActuacionDeRuta[] }>("favoritos", { signal })).ruta;
}

// Devuelve las que ya estaban guardadas y coinciden en hora con esta
export async function guardarFavorita(actuacionId: number): Promise<string[]> {
  const respuesta = await enviar<{ coincide_con: string[] }>(
    "PUT",
    `favoritos/${actuacionId}`,
  );
  return respuesta.coincide_con;
}

export async function quitarFavorita(actuacionId: number): Promise<void> {
  await enviar("DELETE", `favoritos/${actuacionId}`);
}
