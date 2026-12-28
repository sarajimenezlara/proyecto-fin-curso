import { useEffect, useState } from "react";
import { useParams } from "react-router";
import CabeceraDeFestival from "../components/CabeceraDeFestival";
import GraficoAforo from "../components/GraficoAforo";
import MensajeError from "../components/MensajeError";
import SelectorDia from "../components/SelectorDia";
import TablaPublico from "../components/TablaPublico";
import { getEstadisticas } from "../services/aforoApi";
import { useRecordado } from "../hooks/useRecordado";
import { mensajeDeError } from "../services/api";
import { getFestival } from "../services/festivalesApi";
import type { Estadisticas } from "../types/Aforo";
import type { FestivalCompleto } from "../types/Festival";
import { contarPersonas } from "../utils/aforo";
import { acentoDeFestival, colorDeEscenario } from "../utils/colores";
import { aMinutos, aTramo } from "../utils/horario";

// Cuánta gente fue y a quién vio. Solo para quien organiza el festival.
function EstadisticasPage() {
  const { id = "" } = useParams();
  const [festival, setFestival] = useState<FestivalCompleto | null>(null);
  const [datos, setDatos] = useState<Estadisticas | null>(null);
  const [diaElegido, setDiaElegido] = useRecordado<string | null>("dia", null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        const [f, d] = await Promise.all([
          getFestival(id, controller.signal),
          getEstadisticas(id, controller.signal),
        ]);
        setFestival(f);
        setDatos(d);
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, [id]);

  if (!festival || !datos) {
    return error ? <MensajeError texto={error} /> : <p>Cargando estadísticas...</p>;
  }

  const { escenarios } = festival;
  const { registros, actuaciones } = datos;
  const conPublico = registros.length > 0;
  // Solo los días en que se apuntó algo
  const dias = [...new Set(registros.map((r) => r.dia))];
  const dia = diaElegido ?? dias[0];
  const delDia = registros.filter((r) => r.dia === dia);

  // De la primera apertura al último cierre, por si se apuntó algo antes o después
  const aperturas = escenarios.map((e) => aTramo(e.hora_apertura, e.hora_cierre));
  const minutos = delDia.map((r) => aMinutos(r.hora));
  const horas = {
    desde: Math.min(...aperturas.map((t) => t.desde), ...minutos),
    hasta: Math.max(...aperturas.map((t) => t.hasta), ...minutos),
  };

  return (
    <div style={acentoDeFestival(festival.id)}>
      <CabeceraDeFestival festival={festival} titulo="Estadísticas" />
      <p className="mt-6 max-w-2xl text-lg">
        {interes(datos.favoritos, "lo tiene como favorito", "lo tienen como favorito")}{" "}
        {interes(datos.con_ruta, "ha guardado conciertos en su ruta", "han guardado conciertos en su ruta")}
      </p>

      <section className="mt-10">
        <h2 className="titular text-3xl">Cómo se llenó cada escenario</h2>
        {conPublico ? (
          <>
            <div className="mt-4">
              <SelectorDia dias={dias} dia={dia} onCambiar={setDiaElegido} />
            </div>
            <div className="mt-4 space-y-4">
              {escenarios.map((e) => (
                <GraficoAforo
                  key={e.id}
                  escenario={e}
                  color={colorDeEscenario(escenarios, e.id)}
                  registros={delDia.filter((r) => r.escenario_id === e.id)}
                  actuaciones={actuaciones.filter(
                    (a) => a.escenario_id === e.id && a.dia === dia,
                  )}
                  horas={horas}
                />
              ))}
            </div>
          </>
        ) : (
          <p className="mt-2 text-slate-700">
            Saldrá aquí cuando el equipo apunte el aforo durante el festival.
          </p>
        )}
      </section>

      <section className="mt-12">
        <h2 className="titular text-3xl">
          {conPublico ? "Público de cada artista" : "Artistas que más interesan"}
        </h2>
        {actuaciones.length === 0 ? (
          <p className="mt-2 text-slate-700">Todavía no hay nadie en el horario.</p>
        ) : !conPublico && datos.con_ruta === 0 ? (
          <p className="mt-2 text-slate-700">
            Saldrán aquí cuando la gente guarde conciertos en su ruta.
          </p>
        ) : (
          <>
            <p className="mt-2 max-w-2xl text-slate-700">
              {conPublico && "El público es el número más alto que se apuntó mientras tocaba. "}
              «En rutas» es cuánta gente guardó el concierto en su ruta.
            </p>
            <TablaPublico
              actuaciones={actuaciones}
              escenarios={escenarios}
              conPublico={conPublico}
            />
          </>
        )}
      </section>
    </div>
  );
}

// "Nadie lo tiene...", "1 persona lo tiene...", "3 personas lo tienen..."
function interes(cuantas: number, una: string, varias: string): string {
  if (cuantas === 0) return `Nadie ${una} todavía.`;
  return `${contarPersonas(cuantas)} ${cuantas === 1 ? una : varias}.`;
}

export default EstadisticasPage;
