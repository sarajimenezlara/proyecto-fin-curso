import type { DatosTurno, Trabajador, Turno } from "../types/Turno";
import { enviar, pedir } from "./api";

export async function getPersonal(
  festivalId: number,
  signal?: AbortSignal,
): Promise<Trabajador[]> {
  const ruta = `festivales/${festivalId}/personal`;
  return (await pedir<{ personal: Trabajador[] }>(ruta, { signal })).personal;
}

export async function addTrabajador(
  festivalId: number,
  email: string,
): Promise<void> {
  await enviar("POST", `festivales/${festivalId}/personal`, { email });
}

export async function quitarTrabajador(id: number): Promise<void> {
  await enviar("DELETE", `miembros/${id}`);
}

// Los de quien ha iniciado sesión, en todos sus festivales
export async function getMisTurnos(signal: AbortSignal): Promise<Turno[]> {
  return (await pedir<{ turnos: Turno[] }>("turnos", { signal })).turnos;
}

// Sin id crea el turno; con id cambia el que ya existe
export async function guardarTurno(
  datos: DatosTurno,
  id?: number,
): Promise<void> {
  if (id === undefined) {
    await enviar("POST", "turnos", datos);
  } else {
    await enviar("PUT", `turnos/${id}`, datos);
  }
}

export async function borrarTurno(id: number): Promise<void> {
  await enviar("DELETE", `turnos/${id}`);
}
