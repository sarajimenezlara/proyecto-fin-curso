import { useEffect, useState } from "react";
import { Link } from "react-router";
import { mensajeDeError } from "../services/api";
import { getArtistas } from "../services/artistasApi";
import { guardarFavorita, quitarFavorita } from "../services/favoritosApi";
import {
  borrarActuacion,
  getHorario,
  guardarActuacion,
  guardarPropuesta,
} from "../services/horarioApi";
import { pedirPlanB, proponerHorario } from "../services/iaApi";
import type { Artista } from "../types/Artista";
import type { FestivalCompleto } from "../types/Festival";
import type {
  Actuacion,
  ActuacionConFavorita,
  DatosActuacion,
  Horario,
} from "../types/Horario";
import type { Propuesta } from "../types/Propuesta";
import { listarDias } from "../utils/fechas";
import { aplicarPropuesta } from "../utils/horario";
import ActuacionForm from "./ActuacionForm";
import AvisosHorario from "./AvisosHorario";
import Boton from "./Boton";
import Dialogo from "./Dialogo";
import MensajeError from "./MensajeError";
import Parrilla from "./Parrilla";
import PlanBForm from "./PlanBForm";
import RepartoForm from "./RepartoForm";
import SelectorDia from "./SelectorDia";
import VistaPropuesta from "./VistaPropuesta";

type SeccionHorarioProps = {
  festival: FestivalCompleto;
  puedeEditar: boolean;
  haySesion: boolean; // hace falta para guardar favoritas
};

function SeccionHorario({
  festival,
  puedeEditar,
  haySesion,
}: SeccionHorarioProps) {
  const [horario, setHorario] = useState<Horario | null>(null);
  const [artistas, setArtistas] = useState<Artista[]>([]);
  const [diaElegido, setDiaElegido] = useState<string | null>(null);
  // La actuación que se está cambiando, "nueva" o null si no hay formulario
  const [editando, setEditando] = useState<Actuacion | "nueva" | null>(null);
  const [error, setError] = useState("");
  const [errorBorrar, setErrorBorrar] = useState("");
  const [avisoRuta, setAvisoRuta] = useState("");
  const [pidiendo, setPidiendo] = useState<"reparto" | "planB" | null>(null);
  const [propuesta, setPropuesta] = useState<Propuesta | null>(null);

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

  async function cambiarFavorita(actuacion: ActuacionConFavorita): Promise<void> {
    setError("");
    setAvisoRuta("");
    try {
      if (actuacion.favorita) {
        await quitarFavorita(actuacion.id);
        setAvisoRuta(`${actuacion.artista} ya no está en tu ruta.`);
      } else {
        const coincide = await guardarFavorita(actuacion.id);
        setAvisoRuta(
          coincide.length > 0
            ? `${actuacion.artista} está en tu ruta, pero coincide con ${coincide.join(" y con ")}.`
            : `${actuacion.artista} está en tu ruta.`,
        );
      }
      // Solo cambia la estrella de esta: no hace falta volver a pedir el horario
      setHorario(
        (anterior) =>
          anterior && {
            ...anterior,
            actuaciones: anterior.actuaciones.map((a) =>
              a.id === actuacion.id ? { ...a, favorita: !actuacion.favorita } : a,
            ),
          },
      );
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  function abrir(actuacion: Actuacion | "nueva"): void {
    setErrorBorrar("");
    setEditando(actuacion);
  }

  // Enseña la propuesta en la parrilla, empezando por el primer día que cambia
  function verPropuesta(nueva: Propuesta): void {
    const dias = nueva.cambios.map((c) => (c.despues ?? c.antes)?.dia ?? dia);
    setPropuesta(nueva);
    setDiaElegido(dias.toSorted()[0]);
    setPidiendo(null);
  }

  async function aceptarPropuesta(): Promise<void> {
    if (!propuesta) return;
    await guardarPropuesta(festival.id, propuesta.cambios);
    setHorario(await getHorario(festival.id));
    setPropuesta(null);
  }

  const publicado = festival.estado === "publicado";
  const hayEscenarios = festival.escenarios.length > 0;
  const hayActuaciones = (horario?.actuaciones.length ?? 0) > 0;
  // Con una propuesta a la vista se enseña cómo quedaría, y no se puede editar
  const actuaciones = propuesta
    ? aplicarPropuesta(horario?.actuaciones ?? [], propuesta)
    : (horario?.actuaciones ?? []);
  const conflictos = (propuesta ?? horario)?.conflictos ?? [];
  const idsEnHorario = new Set(horario?.actuaciones.map((a) => a.artista_id));
  const actual = editando === "nueva" ? undefined : (editando ?? undefined);

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Horario</h2>
        {puedeEditar && hayEscenarios && !propuesta && (
          <div className="flex flex-wrap gap-3">
            <Boton onClick={() => abrir("nueva")}>Añadir una actuación</Boton>
            <Boton estilo="secundario" onClick={() => setPidiendo("reparto")}>
              Proponer con IA
            </Boton>
            {hayActuaciones && (
              <Boton estilo="secundario" onClick={() => setPidiendo("planB")}>
                Plan B con IA
              </Boton>
            )}
          </div>
        )}
      </div>
      <MensajeError texto={error} />
      {!horario && !error && <p className="mt-2">Cargando horario...</p>}
      {propuesta && (
        <VistaPropuesta
          propuesta={propuesta}
          escenarios={festival.escenarios}
          onVerDia={setDiaElegido}
          onAceptar={aceptarPropuesta}
          onDescartar={() => setPropuesta(null)}
        />
      )}
      {horario && !propuesta && (
        <AvisosHorario
          conflictos={horario.conflictos}
          onVerDia={setDiaElegido}
        />
      )}
      {horario && !hayActuaciones && !propuesta && (
        <p className="mt-2 text-slate-700">
          {puedeEditar && !hayEscenarios
            ? "Añade primero un escenario y podrás colocar las actuaciones."
            : "Todavía no hay actuaciones."}
        </p>
      )}
      {horario && hayEscenarios && (hayActuaciones || puedeEditar) && (
        <div className="mt-4 space-y-4">
          <SelectorDia dias={dias} dia={dia} onCambiar={setDiaElegido} />
          {publicado && hayActuaciones && !haySesion && (
            <p className="text-slate-700">
              <Link to="/entrar" className="text-orange-800 underline">
                Entra en tu cuenta
              </Link>{" "}
              para guardar las que quieras ver.
            </p>
          )}
          {publicado && hayActuaciones && haySesion && !propuesta && (
            <p role="status" className="text-slate-700">
              {avisoRuta || "Pulsa la estrella de las que quieras ver."}{" "}
              <Link to="/mi-ruta" className="text-orange-800 underline">
                Ver mi ruta
              </Link>
            </p>
          )}
          <Parrilla
            escenarios={festival.escenarios}
            actuaciones={actuaciones.filter((a) => a.dia === dia)}
            conRevision={new Set(conflictos.flatMap((c) => c.actuaciones))}
            propuestas={new Set(propuesta?.cambios.map((c) => c.despues?.id ?? 0))}
            onElegir={puedeEditar && !propuesta ? abrir : undefined}
            onFavorita={
              publicado && haySesion && !propuesta ? cambiarFavorita : undefined
            }
          />
        </div>
      )}
      {pidiendo && (
        <Dialogo
          titulo={pidiendo === "reparto" ? "Proponer con IA" : "Plan B con IA"}
          onCerrar={() => setPidiendo(null)}
        >
          {pidiendo === "reparto" ? (
            <RepartoForm
              festivalId={festival.id}
              artistas={artistas.filter((a) => !idsEnHorario.has(a.id))}
              onPedir={async (datos) =>
                verPropuesta(await proponerHorario(festival.id, datos))
              }
            />
          ) : (
            <PlanBForm
              actuaciones={horario?.actuaciones ?? []}
              escenarios={festival.escenarios}
              dias={dias}
              dia={dia}
              onPedir={async (imprevisto) =>
                verPropuesta(await pedirPlanB(festival.id, imprevisto))
              }
            />
          )}
        </Dialogo>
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
