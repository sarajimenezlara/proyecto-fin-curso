import { useState } from "react";
import { mensajeDeError } from "../services/api";
import { guardarEnRuta, quitarDeRuta } from "../services/rutaApi";
import type { ActuacionConRuta } from "../types/Horario";
import Boton from "./Boton";

type BotonRutaProps = {
  actuacion: ActuacionConRuta;
  onRuta: (id: number, enRuta: boolean) => void;
  onAviso: (aviso: string) => void; // si coincide con otra o si algo falla
};

// Guarda una actuación en «Mi ruta» o la quita
function BotonRuta({ actuacion, onRuta, onAviso }: BotonRutaProps) {
  const [guardando, setGuardando] = useState(false);

  async function cambiar(): Promise<void> {
    onAviso("");
    setGuardando(true);
    try {
      if (actuacion.en_ruta) {
        await quitarDeRuta(actuacion.id);
      } else {
        const coincide = await guardarEnRuta(actuacion.id);
        if (coincide.length > 0) {
          onAviso(`Está en tu ruta, pero coincide con ${coincide.join(" y con ")}.`);
        }
      }
      onRuta(actuacion.id, !actuacion.en_ruta);
    } catch (e) {
      onAviso(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  const texto = actuacion.en_ruta ? "Quitar de mi ruta" : "Añadir a mi ruta";
  return (
    <Boton
      estilo={actuacion.en_ruta ? "marcado" : "secundario"}
      pequeno
      onClick={cambiar}
      disabled={guardando}
      aria-label={`${texto}: ${actuacion.artista}, a las ${actuacion.hora_inicio}`}
    >
      {texto}
    </Boton>
  );
}

export default BotonRuta;
