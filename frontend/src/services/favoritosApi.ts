import type { Favoritos, TipoFavorito } from "../types/Favoritos";
import { enviar, pedir } from "./api";

export function getFavoritos(signal: AbortSignal): Promise<Favoritos> {
  return pedir<Favoritos>("favoritos", { signal });
}

export async function cambiarFavorito(
  tipo: TipoFavorito,
  id: number,
  favorito: boolean,
): Promise<void> {
  await enviar(favorito ? "PUT" : "DELETE", `favoritos/${tipo}/${id}`);
}
