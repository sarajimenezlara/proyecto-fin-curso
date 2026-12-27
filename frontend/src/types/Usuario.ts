export type RolGeneral = "usuario" | "artista" | "admin";

// Rol que tiene una persona en un festival concreto
export type Participacion = {
  festival_id: number;
  festival: string;
  rol: "organizador" | "trabajador";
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
