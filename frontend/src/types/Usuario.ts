import type { EstadoFestival, RolFestival } from "./Festival";

export type RolGeneral = "usuario" | "artista" | "admin";

// Rol que tiene una persona en un festival concreto
export type Participacion = {
  festival_id: number;
  festival: string;
  estado: EstadoFestival;
  rol: RolFestival;
  solicitudes_pendientes: number; // siempre 0 si no lo organiza
};

export type Cuenta = {
  id: number;
  nombre: string;
  email: string;
  rol: RolGeneral;
  activo: boolean;
  creado_en: string;
};

// La persona que ha iniciado sesión
export type Usuario = Cuenta & { participaciones: Participacion[] };
