import type { Artista } from "./Artista";
import type { Actuacion, Conflicto, MiActuacion } from "./Horario";

// Sin «antes» es una actuación nueva; sin «despues», una que se quita
export type Cambio = { antes: Actuacion | null; despues: Actuacion | null };

// Lo que propone la IA para el horario. No está guardado.
export type Propuesta = {
  explicacion: string;
  cambios: Cambio[]; // las nuevas llevan un id negativo
  sin_colocar: string[]; // artistas para los que no hay sitio
  conflictos: Conflicto[];
};

export type DatosReparto = {
  artistas: { id: number; minutos: number }[];
  indicaciones: string;
};

export type Imprevisto = { indicaciones: string } & (
  | { motivo: "artista"; artista_id: number }
  | { motivo: "escenario"; escenario_id: number; dia: string; desde: string }
);

export type Recomendacion = {
  artista: Omit<Artista, "puede_editar">;
  motivo: string;
  ha_pedido_participar: boolean;
};

export type Gustos = {
  festival_id: number;
  gustos: string;
  llegada: string; // vacía si le da igual
  salida: string;
};

export type ActuacionSugerida = MiActuacion & { motivo: string };
