import { useEffect, useState } from "react";
import { useRecordado } from "../hooks/useRecordado";
import { mensajeDeError } from "../services/api";
import {
  addTrabajador,
  borrarTurno,
  getPersonal,
  guardarTurno,
  quitarTrabajador,
} from "../services/personalApi";
import type { FestivalCompleto } from "../types/Festival";
import type { DatosTurno, Trabajador, Turno } from "../types/Turno";
import { formatearDia, formatearHoras } from "../utils/fechas";
import Boton from "./Boton";
import Campo from "./Campo";
import Dialogo from "./Dialogo";
import Formulario from "./Formulario";
import MensajeError from "./MensajeError";
import TurnoForm from "./TurnoForm";

// De quién es el turno que se está editando. Sin turno, es uno nuevo.
type Edicion = { trabajadorId: number; turnoId?: number };

// Quién trabaja en el festival y cuándo. Solo la ve quien lo organiza.
function SeccionPersonal({ festival }: { festival: FestivalCompleto }) {
  const [personal, setPersonal] = useState<Trabajador[] | null>(null);
  const [anadiendo, setAnadiendo] = useRecordado("anadiendo-personal", false);
  const [edicion, setEdicion] = useRecordado<Edicion | null>("turno-abierto", null);
  const [error, setError] = useState("");
  const [errorBorrar, setErrorBorrar] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        setPersonal(await getPersonal(festival.id, controller.signal));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, [festival.id]);

  async function recargar(): Promise<void> {
    setPersonal(await getPersonal(festival.id));
  }

  async function handleAnadir(formData: FormData): Promise<void> {
    await addTrabajador(festival.id, String(formData.get("email")));
    await recargar();
    setAnadiendo(false);
  }

  async function handleQuitar(trabajador: Trabajador): Promise<void> {
    const turnos = trabajador.turnos.length > 0 ? " Se borrarán también sus turnos." : "";
    if (!window.confirm(`¿Quitar a ${trabajador.nombre} del festival?${turnos}`)) return;
    setError("");
    try {
      await quitarTrabajador(trabajador.id);
      await recargar();
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  function abrir(nueva: Edicion): void {
    setErrorBorrar("");
    setEdicion(nueva);
  }

  async function handleGuardarTurno(
    datos: Omit<DatosTurno, "miembro_id">,
  ): Promise<void> {
    if (!edicion) return;
    await guardarTurno(
      { ...datos, miembro_id: edicion.trabajadorId },
      edicion.turnoId,
    );
    await recargar();
    setEdicion(null);
  }

  async function handleBorrarTurno(turno: Turno): Promise<void> {
    if (!window.confirm("¿Borrar este turno?")) return;
    setErrorBorrar("");
    try {
      await borrarTurno(turno.id);
      await recargar();
      setEdicion(null);
    } catch (e) {
      setErrorBorrar(mensajeDeError(e));
    }
  }

  // Los escenarios y las zonas que ya se han usado, sin repetir
  const zonas = [
    ...new Set([
      ...festival.escenarios.map((e) => e.nombre),
      ...(personal ?? []).flatMap((t) => t.turnos.map((turno) => turno.zona)),
    ]),
  ];
  const trabajador = personal?.find((t) => t.id === edicion?.trabajadorId);
  const turnoAbierto = trabajador?.turnos.find((t) => t.id === edicion?.turnoId);

  return (
    <section id="personal" className="mt-12 scroll-mt-6">
      <h2 className="titular text-3xl">Personal y turnos</h2>
      <MensajeError texto={error} />
      {!personal && !error && <p className="mt-2">Cargando personal...</p>}
      {personal?.length === 0 && (
        <p className="mt-2 text-slate-700">Todavía no hay nadie en el equipo.</p>
      )}
      <ul className="mt-4 divide-y divide-slate-200 bg-white">
        {personal?.map((t) => (
          <li key={t.id} className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="titular text-2xl">{t.nombre}</p>
                <p className="break-words text-slate-700">{t.email}</p>
              </div>
              <div className="flex gap-2">
                <Boton
                  estilo="secundario"
                  pequeno
                  onClick={() => abrir({ trabajadorId: t.id })}
                  aria-label={`Añadir un turno a ${t.nombre}`}
                >
                  Añadir turno
                </Boton>
                <Boton
                  estilo="peligro"
                  pequeno
                  onClick={() => handleQuitar(t)}
                  aria-label={`Quitar a ${t.nombre}`}
                >
                  Quitar
                </Boton>
              </div>
            </div>
            {t.turnos.length === 0 ? (
              <p className="mt-2 text-slate-700">Sin turnos.</p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-200 border-t border-slate-200">
                {t.turnos.map((turno) => (
                  <li
                    key={turno.id}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2"
                  >
                    <span>
                      <span className="font-medium">{turno.zona}</span>,{" "}
                      {formatearDia(turno.fecha)},{" "}
                      {formatearHoras(turno.hora_inicio, turno.hora_fin)}
                    </span>
                    <button
                      type="button"
                      onClick={() => abrir({ trabajadorId: t.id, turnoId: turno.id })}
                      aria-label={`Cambiar el turno de ${t.nombre} en ${turno.zona}`}
                      className="enlace"
                    >
                      Cambiar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      {personal && (
        <div className="mt-4">
          {anadiendo ? (
            <div className="max-w-md bg-white p-4">
              <Formulario
                textoBoton="Añadir"
                borrador="trabajador"
                onGuardar={handleAnadir}
                onCancelar={() => setAnadiendo(false)}
              >
                <Campo
                  id="email"
                  etiqueta="Correo de la persona"
                  type="email"
                  autoComplete="off"
                  ayuda="Tiene que tener ya una cuenta."
                />
              </Formulario>
            </div>
          ) : (
            <Boton estilo="secundario" onClick={() => setAnadiendo(true)}>
              Añadir a alguien
            </Boton>
          )}
        </div>
      )}

      {trabajador && (
        <Dialogo
          titulo={`${turnoAbierto ? "Cambiar turno" : "Turno nuevo"} de ${trabajador.nombre}`}
          onCerrar={() => setEdicion(null)}
        >
          <TurnoForm
            turno={turnoAbierto}
            festival={festival}
            zonas={zonas}
            onGuardar={handleGuardarTurno}
          />
          {turnoAbierto && (
            <div className="mt-6 border-t border-slate-200 pt-4">
              <MensajeError texto={errorBorrar} />
              <Boton estilo="peligro" onClick={() => handleBorrarTurno(turnoAbierto)}>
                Borrar turno
              </Boton>
            </div>
          )}
        </Dialogo>
      )}
    </section>
  );
}

export default SeccionPersonal;
