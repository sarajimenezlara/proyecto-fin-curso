import type { DatosEscenario, Escenario } from "../types/Festival";
import Campo from "./Campo";
import Formulario from "./Formulario";

type EscenarioFormProps = {
  escenario?: Escenario; // si falta, es un escenario nuevo
  onGuardar: (datos: DatosEscenario) => Promise<void>;
  onCancelar: () => void;
};

function EscenarioForm({ escenario, onGuardar, onCancelar }: EscenarioFormProps) {
  function guardar(formData: FormData): Promise<void> {
    return onGuardar({
      nombre: String(formData.get("nombre")),
      aforo: Number(formData.get("aforo")),
      hora_apertura: String(formData.get("hora_apertura")),
      hora_cierre: String(formData.get("hora_cierre")),
    });
  }

  return (
    <Formulario
      textoBoton={escenario ? "Guardar cambios" : "Añadir escenario"}
      borrador={`escenario-${escenario?.id ?? "nuevo"}`}
      onGuardar={guardar}
      onCancelar={onCancelar}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="nombre" etiqueta="Nombre" defaultValue={escenario?.nombre} maxLength={100} />
        <Campo
          id="aforo"
          etiqueta="Aforo"
          type="number"
          min={1}
          max={500000}
          defaultValue={escenario?.aforo}
        />
        <Campo
          id="hora_apertura"
          etiqueta="Abre a las"
          type="time"
          defaultValue={escenario?.hora_apertura}
        />
        <Campo
          id="hora_cierre"
          etiqueta="Cierra a las"
          type="time"
          defaultValue={escenario?.hora_cierre}
          ayuda="Puede ser de madrugada, por ejemplo las 03:00."
        />
      </div>
    </Formulario>
  );
}

export default EscenarioForm;
