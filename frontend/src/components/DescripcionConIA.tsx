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

  // Al escribir desde el código no salta «input», y el formulario no lo recordaría
  function poner(texto: string): void {
    if (!area.current) return;
    area.current.value = texto;
    area.current.dispatchEvent(new Event("input", { bubbles: true }));
  }

  async function escribir(): Promise<void> {
    if (!area.current?.form) return;
    setError("");
    setEscribiendo(true);
    try {
      const texto = await onEscribir(new FormData(area.current.form));
      // Mientras contestaba puede que se haya cerrado el formulario
      if (!area.current) return;
      setAnterior(area.current.value);
      poner(texto);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setEscribiendo(false);
    }
  }

  function deshacer(): void {
    if (anterior !== null) poner(anterior);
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
            className="enlace"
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
