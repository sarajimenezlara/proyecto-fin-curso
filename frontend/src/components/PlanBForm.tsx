import { useRecordado } from "../hooks/useRecordado";
import type { Escenario } from "../types/Festival";
import type { Actuacion } from "../types/Horario";
import type { Imprevisto } from "../types/Propuesta";
import { formatearDia } from "../utils/fechas";
import AreaTexto from "./AreaTexto";
import Campo from "./Campo";
import Formulario from "./Formulario";
import Selector from "./Selector";

type PlanBFormProps = {
  actuaciones: Actuacion[];
  escenarios: Escenario[];
  dias: string[];
  dia: string; // el que se está viendo
  onPedir: (imprevisto: Imprevisto) => Promise<void>;
};

// Qué ha pasado, para que la IA proponga cómo reorganizar el horario
function PlanBForm({ actuaciones, escenarios, dias, dia, onPedir }: PlanBFormProps) {
  const [motivo, setMotivo] = useRecordado<Imprevisto["motivo"]>(
    "plan-b-motivo",
    "artista",
  );

  // Cada artista del horario una vez, aunque toque en varios sitios
  const artistas = [
    ...new Map(actuaciones.map((a) => [a.artista_id, a.artista])),
  ].toSorted((a, b) => a[1].localeCompare(b[1]));

  function pedir(formData: FormData): Promise<void> {
    const indicaciones = String(formData.get("indicaciones"));
    if (motivo === "artista") {
      const artista_id = Number(formData.get("artista_id"));
      return onPedir({ motivo, artista_id, indicaciones });
    }
    return onPedir({
      motivo,
      escenario_id: Number(formData.get("escenario_id")),
      dia: String(formData.get("dia")),
      desde: String(formData.get("desde")),
      indicaciones,
    });
  }

  return (
    <Formulario
      textoBoton="Pedir plan B"
      textoEnviando="Buscando una solución..."
      borrador="plan-b"
      esConsulta
      onGuardar={pedir}
    >
      <Selector
        id="motivo"
        etiqueta="¿Qué ha pasado?"
        value={motivo}
        onChange={(e) => setMotivo(e.target.value as Imprevisto["motivo"])}
      >
        <option value="artista">Un artista cancela</option>
        <option value="escenario">Se cierra un escenario</option>
      </Selector>
      {motivo === "artista" ? (
        <Selector id="artista_id" etiqueta="¿Quién cancela?">
          {artistas.map(([id, nombre]) => (
            <option key={id} value={id}>
              {nombre}
            </option>
          ))}
        </Selector>
      ) : (
        <>
          <Selector id="escenario_id" etiqueta="¿Cuál?">
            {escenarios.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nombre}
              </option>
            ))}
          </Selector>
          <div className="grid gap-4 sm:grid-cols-2">
            <Selector id="dia" etiqueta="Día" defaultValue={dia}>
              {dias.map((d) => (
                <option key={d} value={d}>
                  {formatearDia(d)}
                </option>
              ))}
            </Selector>
            <Campo
              id="desde"
              etiqueta="Desde las"
              type="time"
              ayuda="Se cierra hasta el final de la noche."
            />
          </div>
        </>
      )}
      <AreaTexto
        id="indicaciones"
        etiqueta="Indicaciones"
        maximo={500}
        ayuda="Por ejemplo: mejor alguien de rock."
      />
    </Formulario>
  );
}

export default PlanBForm;
