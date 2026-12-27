import { useEffect, useState } from "react";
import { Link } from "react-router";
import Boton from "../components/Boton";
import MensajeError from "../components/MensajeError";
import { mensajeDeError } from "../services/api";
import { getMisActuaciones } from "../services/horarioApi";
import { getMisSolicitudes, retirarSolicitud } from "../services/solicitudesApi";
import type { MiActuacion } from "../types/Horario";
import type { Solicitud } from "../types/Solicitud";
import { formatearDiaLargo } from "../utils/fechas";

// Dónde y cuándo toca el artista, y en qué han quedado sus solicitudes
function MisActuacionesPage() {
  const [actuaciones, setActuaciones] = useState<MiActuacion[]>([]);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        const [misActuaciones, misSolicitudes] = await Promise.all([
          getMisActuaciones(controller.signal),
          getMisSolicitudes(controller.signal),
        ]);
        setActuaciones(misActuaciones);
        setSolicitudes(misSolicitudes);
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  async function retirar(solicitud: Solicitud): Promise<void> {
    if (!window.confirm(`¿Retirar la solicitud a ${solicitud.festival}?`)) return;
    setError("");
    try {
      await retirarSolicitud(solicitud.id);
      setSolicitudes(await getMisSolicitudes());
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  if (cargando) return <p>Cargando tus actuaciones...</p>;

  return (
    <>
      <h1 className="text-3xl font-bold">Mis actuaciones</h1>
      <MensajeError texto={error} />
      {actuaciones.length === 0 && (
        <p className="mt-3 text-slate-700">Todavía no estás en ningún horario publicado.</p>
      )}
      <ul className="mt-6 space-y-3">
        {actuaciones.map((a) => (
          <li key={a.id} className="rounded-md border border-slate-200 bg-white p-4">
            <p className="font-semibold">
              {formatearDiaLargo(a.fecha)}
              {a.fecha !== a.dia && ", de madrugada"}, de {a.hora_inicio} a{" "}
              {a.hora_fin}
            </p>
            <p>
              {a.escenario}, en{" "}
              <Link
                to={`/festivales/${a.festival_id}`}
                className="text-orange-800 underline"
              >
                {a.festival}
              </Link>
            </p>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-xl font-semibold">Mis solicitudes</h2>
      {solicitudes.length === 0 && (
        <p className="mt-2 text-slate-700">
          No has enviado ninguna. Abre un{" "}
          <Link to="/" className="text-orange-800 underline">
            festival publicado
          </Link>{" "}
          y pide participar.
        </p>
      )}
      <ul className="mt-3 space-y-3">
        {solicitudes.map((s) => (
          <li
            key={s.id}
            className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-slate-200 bg-white p-4"
          >
            <div className="max-w-lg">
              {/* Si el festival ha vuelto a borrador, su página ya no se puede abrir */}
              {s.festival_publicado ? (
                <Link
                  to={`/festivales/${s.festival_id}`}
                  className="font-semibold text-orange-800 underline"
                >
                  {s.festival}
                </Link>
              ) : (
                <p className="font-semibold">{s.festival}</p>
              )}
              <p className="text-slate-700">
                <span className="capitalize">{s.estado}</span>, enviada el{" "}
                {formatearDiaLargo(s.creada_en.slice(0, 10))}
              </p>
              {s.mensaje && <p className="mt-2 whitespace-pre-line">{s.mensaje}</p>}
            </div>
            {s.estado === "pendiente" && (
              <Boton
                estilo="secundario"
                onClick={() => retirar(s)}
                aria-label={`Retirar la solicitud a ${s.festival}`}
              >
                Retirar
              </Boton>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export default MisActuacionesPage;
