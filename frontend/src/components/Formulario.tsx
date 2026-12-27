import { useState, type ReactNode } from "react";
import { mensajeDeError } from "../services/api";
import Boton from "./Boton";
import MensajeError from "./MensajeError";

type FormularioProps = {
  children: ReactNode;
  textoBoton: string;
  textoEnviando?: string; // para lo que tarda, como la IA
  onGuardar: (formData: FormData) => Promise<void>;
  onCancelar?: () => void;
};

// Lo que tienen en común todos los formularios: enviar, avisar si falla
// y no dejar pulsar dos veces. Cada uno pone dentro sus campos.
function Formulario({
  children,
  textoBoton,
  textoEnviando = textoBoton,
  onGuardar,
  onCancelar,
}: FormularioProps) {
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(formData: FormData): Promise<void> {
    setError("");
    setEnviando(true);
    try {
      await onGuardar(formData);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    // Con onSubmit no se borra lo escrito si hay un error
    <form
      onSubmit={(e) => {
        e.preventDefault();
        enviar(new FormData(e.currentTarget));
      }}
      className="space-y-4"
    >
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
