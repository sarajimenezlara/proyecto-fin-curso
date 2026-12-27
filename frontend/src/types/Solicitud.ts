import type { Artista } from "./Artista";

export type EstadoSolicitud = "pendiente" | "aceptada" | "rechazada";

export type Solicitud = {
  id: number;
  festival_id: number;
  festival: string;
  festival_publicado: boolean;
  mensaje: string;
  estado: EstadoSolicitud;
  creada_en: string;
};

// Como la ve el organizador: con la ficha de quien la envía
export type SolicitudRecibida = Solicitud & {
  artista: Omit<Artista, "puede_editar">;
  en_horario: boolean;
};
