import { useState } from "react";
import { mensajeDeError } from "../services/api";
import { cambiarFavorito } from "../services/favoritosApi";
import type { TipoFavorito } from "../types/Favoritos";
import Boton from "./Boton";
import MensajeError from "./MensajeError";

type BotonFavoritoProps = {
  tipo: TipoFavorito;
  id: number;
  nombre: string;
  favorito: boolean; // si ya lo era al abrir la página
  onCambio?: (favorito: boolean) => void;
};

// El mismo botón para los festivales y para los artistas
function BotonFavorito({ tipo, id, nombre, favorito, onCambio }: BotonFavoritoProps) {
  const [marcado, setMarcado] = useState(favorito);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function cambiar(): Promise<void> {
    setError("");
    setGuardando(true);
    try {
      await cambiarFavorito(tipo, id, !marcado);
      setMarcado(!marcado);
      onCambio?.(!marcado);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  const texto = marcado ? "Quitar de favoritos" : "Marcar como favorito";
  return (
    <div className="max-w-48 shrink-0 text-right">
      <Boton
        estilo={marcado ? "marcado" : "secundario"}
        pequeno
        onClick={cambiar}
        disabled={guardando}
        aria-label={`${texto}: ${nombre}`}
      >
        {texto}
      </Boton>
      <MensajeError texto={error} />
    </div>
  );
}

export default BotonFavorito;
