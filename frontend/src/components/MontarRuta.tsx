import { useEffect, useState } from "react";
import { mensajeDeError } from "../services/api";
import { guardarFavorita } from "../services/favoritosApi";
import { getFestivales } from "../services/festivalesApi";
import { sugerirRuta } from "../services/iaApi";
import type { Festival } from "../types/Festival";
import type { ActuacionSugerida } from "../types/Propuesta";
import { formatearMomento } from "../utils/fechas";
import AreaTexto from "./AreaTexto";
import Boton from "./Boton";
import Campo from "./Campo";
import Formulario from "./Formulario";
import MensajeError from "./MensajeError";
import Selector from "./Selector";

type MontarRutaProps = {
  onGuardada: () => Promise<void>; // vuelve a pedir la ruta
};

// La IA sugiere qué ver en un festival según los gustos de cada persona
function MontarRuta({ onGuardada }: MontarRutaProps) {
  const [festivales, setFestivales] = useState<Festival[]>([]);
  const [sugeridas, setSugeridas] = useState<ActuacionSugerida[] | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        const publicados = await getFestivales(controller.signal);
        setFestivales(publicados.filter((f) => !f.terminado));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  async function pedir(formData: FormData): Promise<void> {
    setError("");
    setSugeridas(
      await sugerirRuta({
        festival_id: Number(formData.get("festival_id")),
        gustos: String(formData.get("gustos")),
        llegada: String(formData.get("llegada")),
        salida: String(formData.get("salida")),
      }),
    );
  }

  async function guardar(): Promise<void> {
    if (!sugeridas) return;
    setError("");
    setGuardando(true);
    try {
      await Promise.all(sugeridas.map((a) => guardarFavorita(a.id)));
      await onGuardada();
      setSugeridas(null);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  if (festivales.length === 0) return <MensajeError texto={error} />;

  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold">Montar mi ruta con IA</h2>
      <div className="mt-3 max-w-xl">
        <Formulario
          textoBoton="Sugerir qué ver"
          textoEnviando="Mirando el horario..."
          onGuardar={pedir}
        >
          <Selector id="festival_id" etiqueta="Festival">
            {festivales.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nombre}
              </option>
            ))}
          </Selector>
          <AreaTexto
            id="gustos"
            etiqueta="¿Qué te gusta?"
            obligatorio
            maximo={500}
            ayuda="Por ejemplo: indie y folk, y algo para bailar al final."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo
              id="llegada"
              etiqueta="Llego a las (opcional)"
              type="time"
              required={false}
            />
            <Campo
              id="salida"
              etiqueta="Me voy a las (opcional)"
              type="time"
              required={false}
            />
          </div>
        </Formulario>
      </div>
      <div role="status">
        {sugeridas?.length === 0 && (
          <p className="mt-4 text-slate-700">
            No hay nada que encaje con lo que pides. Prueba a contarlo de otra forma.
          </p>
        )}
        {sugeridas && sugeridas.length > 0 && (
          <div className="mt-4 rounded-md border border-teal-700 bg-teal-50 p-4">
            <h3 className="font-semibold">Sugerencia de la IA, sin guardar</h3>
            <ul className="mt-3 space-y-3">
              {sugeridas.map((a) => (
                <li key={a.id}>
                  <p className="font-medium">{a.artista}</p>
                  <p>
                    {formatearMomento(a)}, {a.escenario}
                  </p>
                  <p className="text-slate-700">{a.motivo}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3">
              <Boton onClick={guardar} disabled={guardando}>
                Guardar en mi ruta
              </Boton>
              <Boton
                estilo="secundario"
                onClick={() => setSugeridas(null)}
                disabled={guardando}
              >
                Descartar
              </Boton>
            </div>
          </div>
        )}
      </div>
      <MensajeError texto={error} />
    </section>
  );
}

export default MontarRuta;
