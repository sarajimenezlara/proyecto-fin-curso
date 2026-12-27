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
};

export type DatosArtista = Pick<
  Artista,
  "nombre" | "descripcion" | "necesidades_tecnicas" | "minutos_montaje"
> & { generos: number[] };
