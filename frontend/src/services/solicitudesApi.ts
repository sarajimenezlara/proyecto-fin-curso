import type {
  EstadoSolicitud,
  Solicitud,
  SolicitudRecibida,
} from "../types/Solicitud";
import { enviar, pedir } from "./api";

// Las que ha enviado el artista que ha iniciado sesión
export async function getMisSolicitudes(
  signal?: AbortSignal,
): Promise<Solicitud[]> {
  return (await pedir<{ solicitudes: Solicitud[] }>("solicitudes", { signal }))
    .solicitudes;
}

// Las que ha recibido un festival
export async function getSolicitudesRecibidas(
  festivalId: number,
  signal?: AbortSignal,
): Promise<SolicitudRecibida[]> {
  const ruta = `festivales/${festivalId}/solicitudes`;
  return (await pedir<{ solicitudes: SolicitudRecibida[] }>(ruta, { signal }))
    .solicitudes;
}

export async function enviarSolicitud(
  festivalId: number,
  mensaje: string,
): Promise<Solicitud> {
  const ruta = `festivales/${festivalId}/solicitudes`;
  return (await enviar<{ solicitud: Solicitud }>("POST", ruta, { mensaje }))
    .solicitud;
}

export async function responderSolicitud(
  id: number,
  estado: Exclude<EstadoSolicitud, "pendiente">,
): Promise<void> {
  await enviar("PUT", `solicitudes/${id}`, { estado });
}

export async function retirarSolicitud(id: number): Promise<void> {
  await enviar("DELETE", `solicitudes/${id}`);
}
