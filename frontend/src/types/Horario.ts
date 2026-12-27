import type { ArtistaDelCartel } from "./Artista";

export type Actuacion = {
  id: number;
  artista_id: number;
  artista: string;
  escenario_id: number;
  dia: string; // día del festival: la 01:00 cuenta como la noche anterior
  hora_inicio: string;
  hora_fin: string;
};

// en_ruta: si la ha guardado quien está mirando el horario
export type ActuacionConRuta = Actuacion & { en_ruta: boolean };

export type Conflicto = {
  tipo: "escenario" | "artista" | "montaje" | "horario";
  dia: string;
  mensaje: string;
  actuaciones: number[]; // ids de las que hay que revisar
};

// Los conflictos llegan vacíos si no organizas el festival
export type Horario = {
  actuaciones: ActuacionConRuta[];
  artistas: ArtistaDelCartel[]; // los que tocan, por orden alfabético
  conflictos: Conflicto[];
};

// Como la ve el artista en «Mis actuaciones»
export type MiActuacion = Actuacion & {
  fecha: string; // día real; no coincide con dia si toca de madrugada
  escenario: string;
  festival_id: number;
  festival: string;
};

// Como sale en «Mi ruta»
export type ActuacionDeRuta = MiActuacion & {
  terminada: boolean;
  coincide_con: string[]; // las otras de la ruta que son a la misma hora
};

export type DatosActuacion = Omit<Actuacion, "id" | "artista">;
