import type { Actuacion } from "./Horario";

// Cuánta gente había en un escenario a una hora
export type RegistroAforo = {
  id: number;
  escenario_id: number;
  personas: number;
  dia: string; // día del festival: la 01:00 cuenta como la noche anterior
  hora: string;
  usuario: string; // quién lo apuntó
};

export type Aforo = {
  hoy: string | null; // día del festival que se celebra ahora, si hay alguno
  empezado: boolean;
  registros: (RegistroAforo & { puedo_borrar: boolean })[]; // del más antiguo al más nuevo
};

// Sin día ni hora, el servidor pone los de ahora
export type DatosAforo = {
  escenario_id: number;
  personas: number;
  dia?: string;
  hora?: string;
};

export type ActuacionConPublico = Actuacion & {
  publico: number | null; // null si nadie lo apuntó mientras tocaba
  en_rutas: number; // cuántas personas la tienen en su ruta
};

export type Estadisticas = {
  favoritos: number;
  con_ruta: number;
  actuaciones: ActuacionConPublico[];
  registros: RegistroAforo[];
};
