export type Genero = { id: number; nombre: string };

export type Artista = {
  id: number;
  nombre: string;
  descripcion: string;
  necesidades_tecnicas: string;
  minutos_montaje: number;
  generos: Genero[];
  tiene_cuenta: boolean;
  puede_editar: boolean;
  favorito: boolean;
};

// La ficha sin lo que depende de quién la mira
export type FichaArtista = Omit<Artista, "puede_editar" | "favorito">;

// Lo que puede ver cualquiera en la página de un festival
export type ArtistaDelCartel = Pick<Artista, "id" | "nombre" | "generos" | "favorito">;

export type DatosArtista = Pick<
  Artista,
  "nombre" | "descripcion" | "necesidades_tecnicas" | "minutos_montaje"
> & { generos: number[] };
