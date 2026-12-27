import { useEffect, useState } from "react";
import { Link } from "react-router";
import { mensajeDeError } from "../services/api";
import { getArtistas } from "../services/artistasApi";
import {
  borrarActuacion,
  getHorario,
  guardarActuacion,
} from "../services/horarioApi";
import type { Artista } from "../types/Artista";
import type { FestivalCompleto } from "../types/Festival";
import type { Actuacion, DatosActuacion, Horario } from "../types/Horario";
import { listarDias } from "../utils/fechas";
import ActuacionForm from "./ActuacionForm";
import AvisosHorario from "./AvisosHorario";
import Boton from "./Boton";
import Dialogo from "./Dialogo";
import MensajeError from "./MensajeError";
import Parrilla from "./Parrilla";
import SelectorDia from "./SelectorDia";

type SeccionHorarioProps = { festival: FestivalCompleto; puedeEditar: boolean };

function SeccionHorario({ festival, puedeEditar }: SeccionHorarioProps) {
  const [horario, setHorario] = useState<Horario | null>(null);
  const [artistas, setArtistas] = useState<Artista[]>([]);
  const [diaElegido, setDiaElegido] = useState<string | null>(null);
  // La actuación que se está cambiando, "nueva" o null si no hay formulario
  const [editando, setEditando] = useState<Actuacion | "nueva" | null>(null);
  const [error, setError] = useState("");
  const [errorBorrar, setErrorBorrar] = useState("");

  // Depende de todo el festival: si cambia la hora de un escenario,
  // los conflictos pueden ser otros y hay que volver a pedirlos
  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        setHorario(await getHorario(festival.id, controller.signal));
        if (puedeEditar) setArtistas(await getArtistas(controller.signal));
        setError("");
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, [festival, puedeEditar]);

  const dias = listarDias(festival.fecha_inicio, festival.fecha_fin);
  // Mientras no se elija otro, se enseña el primer día que tenga actuaciones
  const dia =
    diaElegido && dias.includes(diaElegido)
      ? diaElegido
      : (horario?.actuaciones[0]?.dia ?? dias[0]);

  async function guardar(datos: DatosActuacion, id?: number): Promise<void> {
    const guardada = await guardarActuacion(festival.id, datos, id);
    setHorario(await getHorario(festival.id));
    setDiaElegido(guardada.dia);
    setEditando(null);
  }

  async function borrar(actuacion: Actuacion): Promise<void> {
    if (!window.confirm(`¿Quitar a ${actuacion.artista} del horario?`)) return;
    setErrorBorrar("");
    try {
      await borrarActuacion(actuacion.id);
      setHorario(await getHorario(festival.id));
      setEditando(null);
    } catch (e) {
      setErrorBorrar(mensajeDeError(e));
    }
  }

  function abrir(actuacion: Actuacion | "nueva"): void {
    setErrorBorrar("");
    setEditando(actuacion);
  }

  const hayEscenarios = festival.escenarios.length > 0;
  const hayActuaciones = (horario?.actuaciones.length ?? 0) > 0;
  const actual = editando === "nueva" ? undefined : (editando ?? undefined);

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Horario</h2>
        {puedeEditar && hayEscenarios && (
          <Boton onClick={() => abrir("nueva")}>Añadir una actuación</Boton>
        )}
      </div>
      <MensajeError texto={error} />
      {!horario && !error && <p className="mt-2">Cargando horario...</p>}
      {horario && (
        <AvisosHorario
          conflictos={horario.conflictos}
          onVerDia={setDiaElegido}
        />
      )}
      {horario && !hayActuaciones && (
        <p className="mt-2 text-slate-700">
          {puedeEditar && !hayEscenarios
            ? "Añade primero un escenario y podrás colocar las actuaciones."
            : "Todavía no hay actuaciones."}
        </p>
      )}
      {horario && hayEscenarios && (hayActuaciones || puedeEditar) && (
        <div className="mt-4 space-y-4">
          <SelectorDia dias={dias} dia={dia} onCambiar={setDiaElegido} />
          <Parrilla
            escenarios={festival.escenarios}
            actuaciones={horario.actuaciones.filter((a) => a.dia === dia)}
            conRevision={
              new Set(horario.conflictos.flatMap((c) => c.actuaciones))
            }
            onElegir={puedeEditar ? abrir : undefined}
          />
        </div>
      )}
      {editando && (
        <Dialogo
          titulo={actual ? `Cambiar a ${actual.artista}` : "Actuación nueva"}
          onCerrar={() => setEditando(null)}
        >
          {artistas.length === 0 ? (
            <p>
              Todavía no hay artistas.{" "}
              <Link to="/artistas" className="text-orange-800 underline">
                Añade el primero
              </Link>
            </p>
          ) : (
            <ActuacionForm
              actuacion={actual}
              artistas={artistas}
              escenarios={festival.escenarios}
              dias={dias}
              dia={dia}
              onGuardar={(datos) => guardar(datos, actual?.id)}
            />
          )}
          {actual && (
            <div className="mt-6 border-t border-slate-200 pt-4">
              <MensajeError texto={errorBorrar} />
              <Boton estilo="peligro" onClick={() => borrar(actual)}>
                Quitar del horario
              </Boton>
            </div>
          )}
        </Dialogo>
      )}
    </section>
  );
}

export default SeccionHorario;
