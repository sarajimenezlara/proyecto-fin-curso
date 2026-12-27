import { useState } from "react";
import { mensajeDeError } from "../services/api";
import { guardarEnRuta, quitarDeRuta } from "../services/rutaApi";
import type { ActuacionConRuta } from "../types/Horario";
import { formatearDia } from "../utils/fechas";
import Boton from "./Boton";
import MensajeError from "./MensajeError";

type ActuacionDelCartelProps = {
  actuacion: ActuacionConRuta;
  escenario: string;
  haySesion: boolean;
  onRuta: (id: number, enRuta: boolean) => void;
};

// Cuándo y dónde toca, con el botón para guardarla en «Mi ruta»
function ActuacionDelCartel({
  actuacion,
  escenario,
  haySesion,
  onRuta,
}: ActuacionDelCartelProps) {
  const [aviso, setAviso] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cambiar(): Promise<void> {
    setAviso("");
    setError("");
    setGuardando(true);
    try {
      if (actuacion.en_ruta) {
        await quitarDeRuta(actuacion.id);
      } else {
        const coincide = await guardarEnRuta(actuacion.id);
        if (coincide.length > 0) {
          setAviso(`Está en tu ruta, pero coincide con ${coincide.join(" y con ")}.`);
        }
      }
      onRuta(actuacion.id, !actuacion.en_ruta);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  const texto = actuacion.en_ruta ? "Quitar de mi ruta" : "Añadir a mi ruta";
  return (
    <li>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          {formatearDia(actuacion.dia)}, de {actuacion.hora_inicio} a{" "}
          {actuacion.hora_fin}, {escenario}
        </p>
        {haySesion && (
          <Boton
            estilo="secundario"
            onClick={cambiar}
            disabled={guardando}
            aria-label={`${texto}: ${actuacion.artista}, a las ${actuacion.hora_inicio}`}
          >
            {texto}
          </Boton>
        )}
      </div>
      <p role="status" className="text-red-800">
        {aviso}
      </p>
      <MensajeError texto={error} />
    </li>
  );
}

export default ActuacionDelCartel;
