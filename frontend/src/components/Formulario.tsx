import { useState, type ReactNode } from "react";
import { useBorrador } from "../hooks/useBorrador";
import { mensajeDeError } from "../services/api";
import Boton from "./Boton";
import MensajeError from "./MensajeError";

type FormularioProps = {
  children: ReactNode;
  textoBoton: string;
  textoEnviando?: string; // para lo que tarda, como la IA
  borrador?: string; // nombre para recordar lo escrito al recargar la página
  esConsulta?: boolean; // pregunta algo y no guarda: lo escrito se queda después de enviar
  onGuardar: (formData: FormData) => Promise<void>;
  onCancelar?: () => void;
};

// Lo que tienen en común todos los formularios: enviar, avisar si falla
// y no dejar pulsar dos veces. Cada uno pone dentro sus campos.
function Formulario({
  children,
  textoBoton,
  textoEnviando = textoBoton,
  borrador,
  esConsulta = false,
  onGuardar,
  onCancelar,
}: FormularioProps) {
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { ref, recuperado, guardar, borrar } = useBorrador(borrador);

  async function enviar(formData: FormData): Promise<void> {
    setError("");
    setEnviando(true);
    try {
      await onGuardar(formData);
      if (!esConsulta) borrar();
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    // Con onSubmit no se borra lo escrito si hay un error
    <form
      ref={ref}
      onInput={guardar}
      onSubmit={(e) => {
        e.preventDefault();
        enviar(new FormData(e.currentTarget));
      }}
      className="space-y-4"
    >
      {recuperado && !esConsulta && (
        <p className="bg-amber-200 px-3 py-2 font-medium">
          Esto es lo que estabas escribiendo. Todavía no está guardado.
        </p>
      )}
      {children}
      <MensajeError texto={error} />
      <div className="flex flex-wrap gap-3">
        <Boton type="submit" disabled={enviando}>
          {enviando ? textoEnviando : textoBoton}
        </Boton>
        {onCancelar && (
          <Boton estilo="secundario" onClick={onCancelar}>
            Cancelar
          </Boton>
        )}
      </div>
    </form>
  );
}

export default Formulario;
