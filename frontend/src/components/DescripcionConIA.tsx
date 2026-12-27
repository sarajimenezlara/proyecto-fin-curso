import { useRef, useState } from "react";
import { mensajeDeError } from "../services/api";
import AreaTexto from "./AreaTexto";
import Boton from "./Boton";
import MensajeError from "./MensajeError";

type DescripcionConIAProps = {
  valor?: string;
  // Recibe lo que hay escrito en el formulario y devuelve el texto de la IA
  onEscribir: (formData: FormData) => Promise<string>;
};

// El campo «Descripción» con un botón para que la IA proponga un texto.
// Solo lo escribe en el campo: no se guarda hasta que se envía el formulario.
function DescripcionConIA({ valor, onEscribir }: DescripcionConIAProps) {
  const area = useRef<HTMLTextAreaElement>(null);
  const [anterior, setAnterior] = useState<string | null>(null);
  const [escribiendo, setEscribiendo] = useState(false);
  const [error, setError] = useState("");

  async function escribir(): Promise<void> {
    if (!area.current?.form) return;
    setError("");
    setEscribiendo(true);
    try {
      const texto = await onEscribir(new FormData(area.current.form));
      // Mientras contestaba puede que se haya cerrado el formulario
      if (!area.current) return;
      setAnterior(area.current.value);
      area.current.value = texto;
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setEscribiendo(false);
    }
  }

  function deshacer(): void {
    if (area.current && anterior !== null) area.current.value = anterior;
    setAnterior(null);
  }

  return (
    <div className="space-y-2">
      <AreaTexto
        ref={area}
        id="descripcion"
        etiqueta="Descripción"
        valor={valor}
        filas={5}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Boton estilo="secundario" onClick={escribir} disabled={escribiendo}>
          {escribiendo ? "Escribiendo..." : "Escribir descripción automática"}
        </Boton>
        {anterior !== null && !escribiendo && (
          <button
            type="button"
            onClick={deshacer}
            className="text-orange-800 underline"
          >
            Volver a lo que había
          </button>
        )}
      </div>
      <p role="status" className="text-sm text-slate-600">
        {anterior !== null && "Revisa el texto antes de guardarlo, porque puede tener errores."}
      </p>
      <MensajeError texto={error} />
    </div>
  );
}

export default DescripcionConIA;
