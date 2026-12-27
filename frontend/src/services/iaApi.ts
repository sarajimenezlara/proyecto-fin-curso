import type { DatosArtista } from "../types/Artista";
import type { DatosFestival } from "../types/Festival";
import { enviar } from "./api";

type Ficha =
  | ({ tipo: "festival" } & DatosFestival)
  | ({ tipo: "artista" } & DatosArtista);

// Devuelve un borrador. No guarda nada.
export async function escribirDescripcion(ficha: Ficha): Promise<string> {
  return (await enviar<{ texto: string }>("POST", "ia/descripcion", ficha)).texto;
}
