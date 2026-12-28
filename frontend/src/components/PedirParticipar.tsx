import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useRecordado } from "../hooks/useRecordado";
import { mensajeDeError } from "../services/api";
import { enviarSolicitud, getMisSolicitudes } from "../services/solicitudesApi";
import type { Solicitud } from "../types/Solicitud";
import AreaTexto from "./AreaTexto";
import Boton from "./Boton";
import Formulario from "./Formulario";
import MensajeError from "./MensajeError";

const TEXTOS = {
  pendiente: "Has pedido participar. El organizador todavía no ha respondido.",
  aceptada: "Han aceptado tu solicitud.",
  rechazada: "Esta vez no han aceptado tu solicitud.",
};

// En la página de un festival, para quien tiene cuenta de artista
function PedirParticipar({ festivalId }: { festivalId: number }) {
  const [solicitud, setSolicitud] = useState<Solicitud | null>(null);
  const [cargando, setCargando] = useState(true);
  const [escribiendo, setEscribiendo] = useRecordado("pedir-participar", false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        const mias = await getMisSolicitudes(controller.signal);
        setSolicitud(mias.find((s) => s.festival_id === festivalId) ?? null);
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    cargar();
    return () => controller.abort();
  }, [festivalId]);

  async function enviar(formData: FormData): Promise<void> {
    setSolicitud(await enviarSolicitud(festivalId, String(formData.get("mensaje"))));
    setEscribiendo(false);
  }

  if (cargando) return null;
  if (error) return <MensajeError texto={error} />;

  return (
    <section
      aria-label="Tu participación"
      className="mt-6 max-w-xl bg-white p-4"
    >
      <div role="status">
        {solicitud && (
          <p>
            {TEXTOS[solicitud.estado]}{" "}
            <Link to="/mis-actuaciones" className="enlace">
              Ver mis solicitudes
            </Link>
          </p>
        )}
      </div>
      {!solicitud && !escribiendo && (
        <Boton onClick={() => setEscribiendo(true)}>Pedir participar</Boton>
      )}
      {!solicitud && escribiendo && (
        <Formulario
          textoBoton="Enviar solicitud"
          borrador="solicitud"
          onGuardar={enviar}
          onCancelar={() => setEscribiendo(false)}
        >
          <p>El organizador verá tu ficha y lo que escribas aquí.</p>
          <AreaTexto id="mensaje" etiqueta="Mensaje" />
        </Formulario>
      )}
    </section>
  );
}

export default PedirParticipar;
