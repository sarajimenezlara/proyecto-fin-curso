import { useEffect, useState } from "react";
import { useParams } from "react-router";
import AforoForm from "../components/AforoForm";
import BarraAforo from "../components/BarraAforo";
import Boton from "../components/Boton";
import CabeceraDeFestival from "../components/CabeceraDeFestival";
import MensajeError from "../components/MensajeError";
import SelectorDia from "../components/SelectorDia";
import { apuntarAforo, borrarRegistro, getAforo } from "../services/aforoApi";
import { useRecordado } from "../hooks/useRecordado";
import { mensajeDeError } from "../services/api";
import { getFestival } from "../services/festivalesApi";
import type { Aforo, DatosAforo, RegistroAforo } from "../types/Aforo";
import type { FestivalCompleto } from "../types/Festival";
import { contarPersonas, formatearNumero } from "../utils/aforo";
import { acentoDeFestival, colorDeEscenario } from "../utils/colores";
import { listarDias } from "../utils/fechas";

const CADA_CUANTO = 30_000; // milisegundos

// Cuánta gente hay en cada escenario. La usan quien organiza y quienes trabajan.
function AforoPage() {
  const { id = "" } = useParams();
  const [festival, setFestival] = useState<FestivalCompleto | null>(null);
  const [aforo, setAforo] = useState<Aforo | null>(null);
  const [diaElegido, setDiaElegido] = useRecordado<string | null>("dia", null);
  const [apuntado, setApuntado] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        // Las dos a la vez, para no esperar a una y después a la otra
        const [f, a] = await Promise.all([
          getFestival(id, controller.signal),
          getAforo(id, controller.signal),
        ]);
        setFestival(f);
        setAforo(a);
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, [id]);

  // Durante el festival se actualiza solo, para ver lo que apuntan los demás
  const enMarcha = Boolean(aforo?.hoy);
  useEffect(() => {
    if (!enMarcha) return;
    const reloj = setInterval(async () => {
      try {
        setAforo(await getAforo(id));
      } catch {
        // Un fallo suelto de conexión no molesta: se intenta otra vez en la siguiente
      }
    }, CADA_CUANTO);
    return () => clearInterval(reloj);
  }, [id, enMarcha]);

  if (!festival || !aforo) {
    return error ? <MensajeError texto={error} /> : <p>Cargando el aforo...</p>;
  }

  const { escenarios } = festival;
  const nombreDe = (r: RegistroAforo) =>
    escenarios.find((e) => e.id === r.escenario_id)?.nombre ?? "";
  const dias = listarDias(festival.fecha_inicio, festival.fecha_fin).filter(
    (d) => !aforo.hoy || d <= aforo.hoy,
  );
  // Al abrir se ve hoy o, si ya ha terminado, el último día con algo apuntado
  const dia = diaElegido ?? aforo.hoy ?? aforo.registros.at(-1)?.dia ?? dias[0];
  const delDia = aforo.registros.filter((r) => r.dia === dia);

  async function handleApuntar(datos: DatosAforo): Promise<void> {
    if (!festival) return;
    setApuntado("");
    const registro = await apuntarAforo(festival.id, datos);
    setAforo(await getAforo(id));
    setDiaElegido(registro.dia);
    setApuntado(
      `Apuntado: ${contarPersonas(registro.personas)} en ${nombreDe(registro)} a las ${registro.hora}.`,
    );
  }

  async function handleBorrar(registro: RegistroAforo): Promise<void> {
    const aviso = `¿Borrar lo apuntado en ${nombreDe(registro)} a las ${registro.hora}?`;
    if (!window.confirm(aviso)) return;
    setError("");
    setApuntado("");
    try {
      await borrarRegistro(registro.id);
      setAforo(await getAforo(id));
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  return (
    <div style={acentoDeFestival(festival.id)}>
      <CabeceraDeFestival festival={festival} titulo="Aforo" />
      <div className="mt-6">
        <MensajeError texto={error} />
      </div>

      {escenarios.length === 0 ? (
        <p className="text-lg">Antes de apuntar el aforo hay que añadir los escenarios.</p>
      ) : !aforo.empezado ? (
        <p className="text-lg">
          Aquí se apunta cuánta gente hay en cada escenario. Se podrá usar cuando empiece el
          festival.
        </p>
      ) : (
        <>
          <div className="max-w-2xl bg-white p-5">
            <AforoForm
              escenarios={escenarios}
              dias={dias}
              enMarcha={enMarcha}
              onGuardar={handleApuntar}
            />
            <p role="status" className="mt-3 font-medium empty:hidden">
              {apuntado}
            </p>
          </div>

          <div className="mt-10">
            <SelectorDia dias={dias} dia={dia} onCambiar={setDiaElegido} />
          </div>
          <h2 className="mt-6 titular text-3xl">
            {dia === aforo.hoy ? "Ahora" : "Lo último que se apuntó"}
          </h2>
          <ul className="mt-4 grid gap-px bg-slate-200 sm:grid-cols-2">
            {escenarios.map((e) => {
              const ultimo = delDia.findLast((r) => r.escenario_id === e.id);
              return (
                <li key={e.id} className="bg-white p-4">
                  <p
                    className="titular inline-block px-2 py-1 text-xl"
                    style={{ backgroundColor: colorDeEscenario(escenarios, e.id) }}
                  >
                    {e.nombre}
                  </p>
                  {ultimo ? (
                    <>
                      <p className="mb-2 mt-3">
                        <span className="titular text-4xl">
                          {formatearNumero(ultimo.personas)}
                        </span>{" "}
                        {ultimo.personas === 1 ? "persona" : "personas"} a las {ultimo.hora}
                      </p>
                      <BarraAforo personas={ultimo.personas} aforo={e.aforo} />
                    </>
                  ) : (
                    <p className="mt-3 text-slate-700">{dia === aforo.hoy ? "Nada apuntado todavía." : "Nada apuntado este día."}</p>
                  )}
                </li>
              );
            })}
          </ul>

          {delDia.length > 0 && (
            <>
              <h2 className="mt-10 titular text-3xl">Todo lo apuntado</h2>
              <ul className="mt-4 divide-y divide-slate-200 bg-white">
                {/* Lo más nuevo, arriba */}
                {delDia.toReversed().map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <p>
                      <span className="font-semibold tabular-nums">{r.hora}</span>,{" "}
                      {nombreDe(r)}: <strong>{contarPersonas(r.personas)}</strong>
                      <span className="block text-sm text-slate-600">{r.usuario}</span>
                    </p>
                    {r.puedo_borrar && (
                      <Boton
                        estilo="secundario"
                        pequeno
                        onClick={() => handleBorrar(r)}
                        aria-label={`Borrar lo de las ${r.hora} en ${nombreDe(r)}`}
                      >
                        Borrar
                      </Boton>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default AforoPage;
