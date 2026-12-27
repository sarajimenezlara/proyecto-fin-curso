export type Actuacion = {
  id: number;
  artista_id: number;
  artista: string;
  escenario_id: number;
  dia: string; // día del festival: la 01:00 cuenta como la noche anterior
  hora_inicio: string;
  hora_fin: string;
};

export type Conflicto = {
  tipo: "escenario" | "artista" | "montaje" | "horario";
  dia: string;
  mensaje: string;
  actuaciones: number[]; // ids de las que hay que revisar
};

// Los conflictos llegan vacíos si no organizas el festival
export type Horario = { actuaciones: Actuacion[]; conflictos: Conflicto[] };

export type DatosActuacion = Omit<Actuacion, "id" | "artista">;
