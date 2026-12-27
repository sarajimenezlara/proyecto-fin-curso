export type EstadoFestival = "borrador" | "publicado";
export type RolFestival = "organizador" | "trabajador";

export type Escenario = {
  id: number;
  nombre: string;
  aforo: number;
  hora_apertura: string;
  hora_cierre: string;
};

export type Festival = {
  id: number;
  nombre: string;
  descripcion: string;
  lugar: string;
  tipo_musica: string;
  fecha_inicio: string;
  fecha_fin: string;
  estado: EstadoFestival;
  terminado: boolean;
  favorito: boolean;
};

// Lo que devuelve la API al abrir un festival
export type FestivalCompleto = Festival & {
  escenarios: Escenario[];
  mi_rol: RolFestival | null;
};

export type DatosFestival = Omit<Festival, "id" | "estado" | "terminado" | "favorito">;
export type DatosEscenario = Omit<Escenario, "id">;
