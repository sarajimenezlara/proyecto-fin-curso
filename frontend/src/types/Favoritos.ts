import type { ArtistaDelCartel } from "./Artista";
import type { Festival } from "./Festival";
import type { MiActuacion } from "./Horario";

export type TipoFavorito = "festival" | "artista";

export type Favoritos = {
  festivales: Festival[];
  artistas: (ArtistaDelCartel & { proximas: MiActuacion[] })[];
};
