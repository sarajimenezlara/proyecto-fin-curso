import { useEffect, useState } from "react";
import { mensajeDeError } from "../services/api";
import {
  getSolicitudesRecibidas,
  responderSolicitud,
} from "../services/solicitudesApi";
import type { SolicitudRecibida } from "../types/Solicitud";
import Boton from "./Boton";
import MensajeError from "./MensajeError";

type SeccionSolicitudesProps = {
  festivalId: number;
  onCambio: () => Promise<void>; // actualiza las que quedan por revisar en «Tus festivales»
};

// Las solicitudes que ha recibido un festival. Solo la ve quien lo organiza.
function SeccionSolicitudes({ festivalId, onCambio }: SeccionSolicitudesProps) {
  const [solicitudes, setSolicitudes] = useState<SolicitudRecibida[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        setSolicitudes(await getSolicitudesRecibidas(festivalId, controller.signal));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, [festivalId]);

  async function responder(
    id: number,
    estado: "aceptada" | "rechazada",
  ): Promise<void> {
    setError("");
    try {
      await responderSolicitud(id, estado);
      setSolicitudes(await getSolicitudesRecibidas(festivalId));
      await onCambio();
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  function pintarSolicitud(s: SolicitudRecibida) {
    const generos = s.artista.generos.map((g) => g.nombre).join(", ");
    return (
      <li
        key={s.id}
        className="flex flex-wrap items-start justify-between gap-3 p-4"
      >
        <div className="max-w-lg">
          <p className="titular text-2xl">{s.artista.nombre}</p>
          <p className="text-slate-700">
            {generos || "Sin géneros"}, {s.artista.minutos_montaje} min de montaje
          </p>
          {s.artista.descripcion && <p className="mt-2">{s.artista.descripcion}</p>}
          {s.mensaje && (
            <p className="mt-2 whitespace-pre-line">Mensaje: «{s.mensaje}»</p>
          )}
          {s.estado !== "pendiente" && (
            <p className="mt-2 text-slate-700">
              {s.estado === "rechazada" && "Rechazada."}
              {s.estado === "aceptada" &&
                (s.en_horario
                  ? "Aceptada y en el horario."
                  : "Aceptada. Falta ponerle hora en el horario.")}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {s.estado !== "aceptada" && (
            <Boton
              pequeno
              onClick={() => responder(s.id, "aceptada")}
              aria-label={`Aceptar a ${s.artista.nombre}`}
            >
              Aceptar
            </Boton>
          )}
          {s.estado !== "rechazada" && (
            <Boton
              estilo="peligro"
              pequeno
              onClick={() => responder(s.id, "rechazada")}
              aria-label={`Rechazar a ${s.artista.nombre}`}
            >
              Rechazar
            </Boton>
          )}
        </div>
      </li>
    );
  }

  const pendientes = solicitudes?.filter((s) => s.estado === "pendiente") ?? [];
  const respondidas = solicitudes?.filter((s) => s.estado !== "pendiente") ?? [];

  return (
    <section id="solicitudes" className="mt-12 scroll-mt-6">
      <h2 className="titular text-3xl">Solicitudes de artistas</h2>
      <MensajeError texto={error} />
      {solicitudes && pendientes.length === 0 && (
        <p className="mt-2 text-slate-700">No hay ninguna por revisar.</p>
      )}
      <ul className="mt-4 divide-y divide-slate-200 bg-white">{pendientes.map(pintarSolicitud)}</ul>
      {respondidas.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer enlace">
            Ver las respondidas ({respondidas.length})
          </summary>
          <ul className="mt-4 divide-y divide-slate-200 bg-white">{respondidas.map(pintarSolicitud)}</ul>
        </details>
      )}
    </section>
  );
}

export default SeccionSolicitudes;
