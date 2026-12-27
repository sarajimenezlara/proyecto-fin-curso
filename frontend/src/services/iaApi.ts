import type { DatosArtista } from "../types/Artista";
import type { DatosFestival } from "../types/Festival";
import type { DatosReparto, Imprevisto, Propuesta } from "../types/Propuesta";
import { enviar } from "./api";

type Ficha =
  | ({ tipo: "festival" } & DatosFestival)
  | ({ tipo: "artista" } & DatosArtista);

// Devuelve un borrador. No guarda nada.
export async function escribirDescripcion(ficha: Ficha): Promise<string> {
  return (await enviar<{ texto: string }>("POST", "ia/descripcion", ficha)).texto;
}

export async function proponerHorario(
  festivalId: number,
  datos: DatosReparto,
): Promise<Propuesta> {
  const cuerpo = { festival_id: festivalId, ...datos };
  return (await enviar<{ propuesta: Propuesta }>("POST", "ia/horario", cuerpo))
    .propuesta;
}

// Cómo reorganizar el horario si cancela un artista o se cierra un escenario
export async function pedirPlanB(
  festivalId: number,
  imprevisto: Imprevisto,
): Promise<Propuesta> {
  const cuerpo = { festival_id: festivalId, ...imprevisto };
  return (await enviar<{ propuesta: Propuesta }>("POST", "ia/plan-b", cuerpo))
    .propuesta;
}
