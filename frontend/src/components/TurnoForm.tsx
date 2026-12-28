import type { Festival } from "../types/Festival";
import type { DatosTurno, Turno } from "../types/Turno";
import { sumarDias } from "../utils/fechas";
import Campo from "./Campo";
import Formulario from "./Formulario";

type TurnoFormProps = {
  turno?: Turno; // si falta, es un turno nuevo
  festival: Festival;
  zonas: string[]; // las que se proponen al escribir
  onGuardar: (datos: Omit<DatosTurno, "miembro_id">) => Promise<void>;
};

function TurnoForm({ turno, festival, zonas, onGuardar }: TurnoFormProps) {
  function guardar(formData: FormData): Promise<void> {
    return onGuardar({
      zona: String(formData.get("zona")),
      fecha: String(formData.get("fecha")),
      hora_inicio: String(formData.get("hora_inicio")),
      hora_fin: String(formData.get("hora_fin")),
    });
  }

  return (
    <Formulario
      textoBoton={turno ? "Guardar cambios" : "Añadir turno"}
      borrador={`turno-${turno?.id ?? "nuevo"}`}
      onGuardar={guardar}
    >
      {/* Con datalist se puede elegir una zona de la lista o escribir otra */}
      <Campo
        id="zona"
        etiqueta="Zona"
        defaultValue={turno?.zona}
        maxLength={100}
        list="zonas"
        autoComplete="off"
      />
      <datalist id="zonas">
        {zonas.map((z) => (
          <option key={z} value={z} />
        ))}
      </datalist>
      <Campo
        id="fecha"
        etiqueta="Día"
        type="date"
        defaultValue={turno?.fecha ?? festival.fecha_inicio}
        min={sumarDias(festival.fecha_inicio, -7)}
        max={sumarDias(festival.fecha_fin, 7)}
        ayuda="Puede ser hasta una semana antes o después del festival, para montar y desmontar."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          id="hora_inicio"
          etiqueta="Empieza"
          type="time"
          defaultValue={turno?.hora_inicio}
        />
        <Campo
          id="hora_fin"
          etiqueta="Termina"
          type="time"
          defaultValue={turno?.hora_fin}
          ayuda="Si acaba de madrugada, pon la hora sin más."
        />
      </div>
    </Formulario>
  );
}

export default TurnoForm;
