import { useEffect, useState } from "react";
import ArtistaForm from "../components/ArtistaForm";
import MensajeError from "../components/MensajeError";
import { mensajeDeError } from "../services/api";
import { getGeneros, getMiFicha, guardarArtista } from "../services/artistasApi";
import type { Artista, DatosArtista, Genero } from "../types/Artista";

// La ficha de quien ha entrado con una cuenta de artista
function MiFichaPage() {
  const [ficha, setFicha] = useState<Artista | null>(null);
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [error, setError] = useState("");
  const [guardada, setGuardada] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        const [miFicha, listaGeneros] = await Promise.all([
          getMiFicha(controller.signal),
          getGeneros(controller.signal),
        ]);
        setFicha(miFicha);
        setGeneros(listaGeneros);
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  async function guardar(datos: DatosArtista): Promise<void> {
    setGuardada(false);
    setFicha(await guardarArtista(datos, ficha?.id));
    setGuardada(true);
  }

  if (error) return <MensajeError texto={error} />;
  if (!ficha) return <p>Cargando tu ficha...</p>;

  return (
    <div className="max-w-xl">
      <h1 className="titular text-5xl">Mi ficha</h1>
      <p className="mb-6 mt-2 text-slate-700">
        Es lo que ven los organizadores cuando buscan artistas.
      </p>
      <div className="bg-white p-5 sm:p-6">
        <ArtistaForm artista={ficha} generos={generos} onGuardar={guardar} />
      </div>
      <p role="status" className="mt-4 text-green-800">
        {guardada && "Cambios guardados."}
      </p>
    </div>
  );
}

export default MiFichaPage;
