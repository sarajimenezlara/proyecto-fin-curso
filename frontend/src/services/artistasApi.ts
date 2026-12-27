import type { Artista, DatosArtista, Genero } from "../types/Artista";
import { enviar, pedir } from "./api";

type Respuesta = { artista: Artista };

export async function getArtistas(signal: AbortSignal): Promise<Artista[]> {
  return (await pedir<{ artistas: Artista[] }>("artistas", { signal })).artistas;
}

export async function getGeneros(signal: AbortSignal): Promise<Genero[]> {
  return (await pedir<{ generos: Genero[] }>("artistas/generos", { signal }))
    .generos;
}

export async function getMiFicha(signal: AbortSignal): Promise<Artista> {
  return (await pedir<Respuesta>("artistas/mia", { signal })).artista;
}

// Sin id crea la ficha; con id cambia la que ya existe
export async function guardarArtista(
  datos: DatosArtista,
  id?: number,
): Promise<Artista> {
  const respuesta =
    id === undefined
      ? await enviar<Respuesta>("POST", "artistas", datos)
      : await enviar<Respuesta>("PUT", `artistas/${id}`, datos);
  return respuesta.artista;
}
