import type { Cuenta } from "../types/Usuario";
import { enviar, pedir } from "./api";

export async function getUsuarios(signal: AbortSignal): Promise<Cuenta[]> {
  return (await pedir<{ usuarios: Cuenta[] }>("usuarios", { signal })).usuarios;
}

export async function cambiarActivo(
  id: number,
  activo: boolean,
): Promise<Cuenta> {
  return (await enviar<{ usuario: Cuenta }>("PUT", `usuarios/${id}`, { activo }))
    .usuario;
}
