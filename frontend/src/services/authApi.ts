import type { RolGeneral, Usuario } from "../types/Usuario";
import { enviar, pedir } from "./api";

type Respuesta = { usuario: Usuario };

export type DatosRegistro = {
  nombre: string;
  email: string;
  password: string;
  rol: Exclude<RolGeneral, "admin">;
};

// Devuelve null si nadie ha iniciado sesión
export async function getYo(signal?: AbortSignal): Promise<Usuario | null> {
  const datos = await pedir<{ usuario: Usuario | null }>("auth/yo", { signal });
  return datos.usuario;
}

export async function login(email: string, password: string): Promise<Usuario> {
  return (await enviar<Respuesta>("POST", "auth/login", { email, password }))
    .usuario;
}

export async function registrar(datos: DatosRegistro): Promise<Usuario> {
  return (await enviar<Respuesta>("POST", "auth/registro", datos)).usuario;
}

export async function logout(): Promise<void> {
  await enviar("POST", "auth/logout");
}
