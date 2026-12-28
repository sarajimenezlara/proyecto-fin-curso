import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Boton from "../components/Boton";
import BotonFavorito from "../components/BotonFavorito";
import FestivalForm from "../components/FestivalForm";
import IndiceFestival from "../components/IndiceFestival";
import MensajeError from "../components/MensajeError";
import PedirParticipar from "../components/PedirParticipar";
import PosterFestival from "../components/PosterFestival";
import SeccionEscenarios from "../components/SeccionEscenarios";
import SeccionHorario from "../components/SeccionHorario";
import SeccionPersonal from "../components/SeccionPersonal";
import SeccionRecomendaciones from "../components/SeccionRecomendaciones";
import SeccionSolicitudes from "../components/SeccionSolicitudes";
import { useRecordado } from "../hooks/useRecordado";
import { mensajeDeError } from "../services/api";
import {
  actualizarFestival,
  borrarFestival,
  cambiarEstado,
  getFestival,
} from "../services/festivalesApi";
import type { DatosFestival, FestivalCompleto } from "../types/Festival";
import type { Usuario } from "../types/Usuario";
import { acentoDeFestival } from "../utils/colores";

type FestivalPageProps = {
  usuario: Usuario | null;
  onCambio: () => Promise<void>; // actualiza «Tus festivales»
};

function FestivalPage({ usuario, onCambio }: FestivalPageProps) {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [festival, setFestival] = useState<FestivalCompleto | null>(null);
  const [error, setError] = useState("");
  const [editando, setEditando] = useRecordado("cambiando-datos", false);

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
        <h1 className="mb-6 titular text-5xl">Cambiar {festival.nombre}</h1>
        <div className="bg-white p-5 sm:p-6">
          <FestivalForm
            festival={festival}
            onGuardar={guardar}
            onCancelar={() => setEditando(false)}
          />
        </div>
      </div>
    );
  }

  return (
    // Los botones y los enlaces de la página usan el color del festival
    <div style={acentoDeFestival(festival.id)}>
      {!publicado && (
        <p className="mb-4 bg-amber-200 px-4 py-2 font-medium text-tinta">
          Borrador: solo lo ve el equipo del festival.
        </p>
      )}
      <PosterFestival
        festival={festival}
        titulo={<h1 className="titular text-6xl sm:text-7xl">{festival.nombre}</h1>}
        accion={
          usuario &&
          publicado && (
            <BotonFavorito
              tipo="festival"
              id={festival.id}
              nombre={festival.nombre}
              favorito={festival.favorito}
            />
          )
        }
      />
      {festival.descripcion && (
        <p className="mt-6 max-w-2xl whitespace-pre-line text-lg">
          {festival.descripcion}
        </p>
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

      {esOrganizador && <IndiceFestival festivalId={festival.id} />}
      {festival.mi_rol === "trabajador" && (
        <p className="mt-6 text-lg">
          Trabajas en este festival.{" "}
          <Link to={`/festivales/${festival.id}/aforo`} className="enlace">
            Apuntar el aforo
          </Link>
        </p>
      )}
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
    </div>
  );
}

export default FestivalPage;
