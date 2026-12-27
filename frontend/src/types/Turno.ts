export type Turno = {
  id: number;
  miembro_id: number;
  festival_id: number;
  festival: string;
  zona: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string; // si no es posterior a la de inicio, acaba al día siguiente
  terminado: boolean;
};

export type DatosTurno = Pick<
  Turno,
  "miembro_id" | "zona" | "fecha" | "hora_inicio" | "hora_fin"
>;

// Una persona que trabaja en un festival. El id es el de su participación.
export type Trabajador = {
  id: number;
  nombre: string;
  email: string;
  turnos: Turno[];
};
