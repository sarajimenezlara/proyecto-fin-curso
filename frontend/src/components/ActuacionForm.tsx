import type { Artista } from "../types/Artista";
import type { Escenario } from "../types/Festival";
import type { Actuacion, DatosActuacion } from "../types/Horario";
import { formatearDia } from "../utils/fechas";
import Campo from "./Campo";
import Formulario from "./Formulario";
import Selector from "./Selector";

type ActuacionFormProps = {
  actuacion?: Actuacion; // si falta, es una actuación nueva
  artistas: Artista[];
  escenarios: Escenario[];
  dias: string[];
  dia: string; // el que se está viendo, para proponerlo en las nuevas
  onGuardar: (datos: DatosActuacion) => Promise<void>;
};

function ActuacionForm({
  actuacion,
  artistas,
  escenarios,
  dias,
  dia,
  onGuardar,
}: ActuacionFormProps) {
  function guardar(formData: FormData): Promise<void> {
    return onGuardar({
      artista_id: Number(formData.get("artista_id")),
      escenario_id: Number(formData.get("escenario_id")),
      dia: String(formData.get("dia")),
      hora_inicio: String(formData.get("hora_inicio")),
      hora_fin: String(formData.get("hora_fin")),
    });
  }

  return (
    <Formulario
      textoBoton={actuacion ? "Guardar cambios" : "Añadir actuación"}
      borrador={`actuacion-${actuacion?.id ?? "nueva"}`}
      onGuardar={guardar}
    >
      <Selector
        id="artista_id"
        etiqueta="Artista"
        defaultValue={actuacion?.artista_id ?? ""}
      >
        <option value="" disabled>
          Elige un artista
        </option>
        {artistas.map((a) => (
          <option key={a.id} value={a.id}>
            {a.nombre} ({a.minutos_montaje} min de montaje)
          </option>
        ))}
      </Selector>
      <div className="grid gap-4 sm:grid-cols-2">
        <Selector
          id="escenario_id"
          etiqueta="Escenario"
          defaultValue={actuacion?.escenario_id}
        >
          {escenarios.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre}
            </option>
          ))}
        </Selector>
        <Selector id="dia" etiqueta="Día" defaultValue={actuacion?.dia ?? dia}>
          {dias.map((d) => (
            <option key={d} value={d}>
              {formatearDia(d)}
            </option>
          ))}
        </Selector>
        <Campo
          id="hora_inicio"
          etiqueta="Empieza"
          type="time"
          defaultValue={actuacion?.hora_inicio}
        />
        <Campo
          id="hora_fin"
          etiqueta="Termina"
          type="time"
          defaultValue={actuacion?.hora_fin}
        />
      </div>
      <p className="text-sm text-slate-600">
        Si toca de madrugada, elige el día en que empezó la noche.
      </p>
    </Formulario>
  );
}

export default ActuacionForm;
