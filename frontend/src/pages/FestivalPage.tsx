import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import Boton from "../components/Boton";
import BotonFavorito from "../components/BotonFavorito";
import FestivalForm from "../components/FestivalForm";
import MensajeError from "../components/MensajeError";
import PedirParticipar from "../components/PedirParticipar";
import SeccionEscenarios from "../components/SeccionEscenarios";
import SeccionHorario from "../components/SeccionHorario";
import SeccionPersonal from "../components/SeccionPersonal";
import SeccionRecomendaciones from "../components/SeccionRecomendaciones";
import SeccionSolicitudes from "../components/SeccionSolicitudes";
import { mensajeDeError } from "../services/api";
import {
  actualizarFestival,
  borrarFestival,
  cambiarEstado,
  getFestival,
} from "../services/festivalesApi";
import type { DatosFestival, FestivalCompleto } from "../types/Festival";
import type { Usuario } from "../types/Usuario";
import { formatearFechas } from "../utils/fechas";

type FestivalPageProps = {
  usuario: Usuario | null;
  onCambio: () => Promise<void>; // actualiza «Tus festivales»
};

function FestivalPage({ usuario, onCambio }: FestivalPageProps) {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [festival, setFestival] = useState<FestivalCompleto | null>(null);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        setFestival(await getFestival(id, controller.signal));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      }
    }
    cargar();
    return () => controller.abort();
  }, [id]);

  if (!festival) {
    return error ? <MensajeError texto={error} /> : <p>Cargando festival...</p>;
  }

  const esOrganizador = festival.mi_rol === "organizador";
  const publicado = festival.estado === "publicado";
  const admiteSolicitudes = publicado && !festival.terminado;
  // El administrador puede retirar un festival publicado, pero no cambiarlo
  const puedeRetirar = publicado && (esOrganizador || usuario?.rol === "admin");

  async function guardar(datos: DatosFestival): Promise<void> {
    if (!festival) return;
    setFestival(await actualizarFestival(festival.id, datos));
    setEditando(false);
    await onCambio();
  }

  async function handleEstado(): Promise<void> {
    if (!festival) return;
    setError("");
    try {
      const nuevo = publicado ? "borrador" : "publicado";
      const cambiado = await cambiarEstado(festival.id, nuevo);
      setFestival(cambiado);
      await onCambio();
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  async function handleBorrar(): Promise<void> {
    if (!festival) return;
    const aviso = `¿Borrar ${festival.nombre}? Se borrarán también sus escenarios y su horario.`;
    if (!window.confirm(aviso)) return;
    setError("");
    try {
      await borrarFestival(festival.id);
      await onCambio();
      navigate("/");
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  async function recargar(): Promise<void> {
    setFestival(await getFestival(id));
  }

  if (editando) {
    return (
      <div className="max-w-xl">
        <h1 className="mb-6 text-3xl font-bold">Cambiar {festival.nombre}</h1>
        <FestivalForm
          festival={festival}
          onGuardar={guardar}
          onCancelar={() => setEditando(false)}
        />
      </div>
    );
  }

  return (
    <>
      {!publicado && (
        <p className="mb-4 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900">
          Borrador: solo lo ve el equipo del festival.
        </p>
      )}
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-3xl font-bold">{festival.nombre}</h1>
        {usuario && publicado && (
          <BotonFavorito
            tipo="festival"
            id={festival.id}
            nombre={festival.nombre}
            favorito={festival.favorito}
          />
        )}
      </div>
      <p className="mt-2 text-slate-700">
        {formatearFechas(festival.fecha_inicio, festival.fecha_fin)}, {festival.lugar}
      </p>
      <p className="text-slate-700">{festival.tipo_musica}</p>
      {festival.descripcion && (
        <p className="mt-4 max-w-2xl whitespace-pre-line">{festival.descripcion}</p>
      )}

      {(esOrganizador || puedeRetirar) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {esOrganizador && (
            <Boton estilo="secundario" onClick={() => setEditando(true)}>
              Cambiar datos
            </Boton>
          )}
          {(puedeRetirar || esOrganizador) && (
            <Boton
              estilo={publicado ? "secundario" : "principal"}
              onClick={handleEstado}
            >
              {publicado ? "Pasar a borrador" : "Publicar"}
            </Boton>
          )}
          {esOrganizador && !publicado && (
            <Boton estilo="peligro" onClick={handleBorrar}>
              Borrar festival
            </Boton>
          )}
        </div>
      )}
      <div className="mt-4">
        <MensajeError texto={error} />
      </div>

      {usuario?.rol === "artista" && admiteSolicitudes && (
        <PedirParticipar festivalId={festival.id} />
      )}
      {esOrganizador && (
        <SeccionSolicitudes festivalId={festival.id} onCambio={onCambio} />
      )}
      {esOrganizador && <SeccionRecomendaciones festivalId={festival.id} />}
      <SeccionHorario
        festival={festival}
        puedeEditar={esOrganizador}
        haySesion={usuario !== null}
      />

      <SeccionEscenarios
        festivalId={festival.id}
        escenarios={festival.escenarios}
        puedeEditar={esOrganizador}
        onCambio={recargar}
      />
      {esOrganizador && <SeccionPersonal festival={festival} />}
    </>
  );
}

export default FestivalPage;
