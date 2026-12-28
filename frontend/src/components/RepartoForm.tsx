import { useEffect, useState } from "react";
import { Link } from "react-router";
import { mensajeDeError } from "../services/api";
import { getSolicitudesRecibidas } from "../services/solicitudesApi";
import type { Artista } from "../types/Artista";
import type { DatosReparto } from "../types/Propuesta";
import AreaTexto from "./AreaTexto";
import Formulario from "./Formulario";
import MensajeError from "./MensajeError";

type RepartoFormProps = {
  festivalId: number;
  artistas: Artista[]; // los que todavía no están en el horario
  onPedir: (datos: DatosReparto) => Promise<void>;
};

// Qué artistas tiene que repartir la IA y cuánto toca cada uno
function RepartoForm({ festivalId, artistas, onPedir }: RepartoFormProps) {
  const [aceptados, setAceptados] = useState<Set<number> | null>(null);
  const [error, setError] = useState("");

  // Salen ya marcados los que tienen la solicitud aceptada
  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        const solicitudes = await getSolicitudesRecibidas(
          festivalId,
          controller.signal,
        );
        const aceptadas = solicitudes.filter((s) => s.estado === "aceptada");
        setAceptados(new Set(aceptadas.map((s) => s.artista.id)));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, [festivalId]);

  function pedir(formData: FormData): Promise<void> {
    return onPedir({
      artistas: formData.getAll("artistas").map((id) => ({
        id: Number(id),
        minutos: Number(formData.get(`minutos_${id}`)),
      })),
      indicaciones: String(formData.get("indicaciones")),
    });
  }

  if (error) return <MensajeError texto={error} />;
  if (!aceptados) return <p>Cargando artistas...</p>;
  if (artistas.length === 0) {
    return (
      <p>
        Todos los artistas están ya en el horario.{" "}
        <Link to="/artistas" className="enlace">
          Añadir otro
        </Link>
      </p>
    );
  }

  return (
    <Formulario
      textoBoton="Pedir propuesta"
      textoEnviando="Pensando el horario..."
      borrador="reparto"
      esConsulta
      onGuardar={pedir}
    >
      <fieldset>
        <legend className="font-medium">Artistas y minutos de concierto</legend>
        <ul className="mt-1 max-h-64 divide-y divide-slate-200 overflow-y-auto rounded-sm border border-slate-400 px-3">
          {artistas.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 py-2">
              <label className="flex min-w-0 items-center gap-2">
                <input
                  type="checkbox"
                  name="artistas"
                  value={a.id}
                  defaultChecked={aceptados.has(a.id)}
                />
                <span className="truncate">{a.nombre}</span>
              </label>
              <input
                type="number"
                name={`minutos_${a.id}`}
                aria-label={`Minutos de ${a.nombre}`}
                defaultValue={60}
                min={10}
                max={240}
                required
                className="w-20 shrink-0 rounded-sm border border-slate-400 px-2 py-1"
              />
            </li>
          ))}
        </ul>
      </fieldset>
      <AreaTexto
        id="indicaciones"
        etiqueta="Indicaciones"
        maximo={500}
        ayuda="Por ejemplo: los de folk por la tarde y los más bailables para cerrar."
      />
    </Formulario>
  );
}

export default RepartoForm;
