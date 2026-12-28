import { useRecordado } from "../hooks/useRecordado";
import type { DatosAforo } from "../types/Aforo";
import type { Escenario } from "../types/Festival";
import { contarPersonas } from "../utils/aforo";
import { formatearDia } from "../utils/fechas";
import Campo from "./Campo";
import Formulario from "./Formulario";
import Selector from "./Selector";

type AforoFormProps = {
  escenarios: Escenario[];
  dias: string[]; // los que ya han empezado
  enMarcha: boolean; // si el festival se está celebrando ahora
  onGuardar: (datos: DatosAforo) => Promise<void>;
};

// Pensado para usarlo de pie y con el móvil: durante el festival basta con el
// escenario y el número, y la hora la pone el servidor.
function AforoForm({ escenarios, dias, enMarcha, onGuardar }: AforoFormProps) {
  const [otraHora, setOtraHora] = useRecordado("aforo-otra-hora", !enMarcha);
  // Al guardar se vacía el número, pero se queda el escenario para la próxima vez
  const [personas, setPersonas] = useRecordado("aforo-personas", "");

  async function guardar(formData: FormData): Promise<void> {
    const escenario = escenarios.find((e) => e.id === Number(formData.get("escenario_id")));
    if (!escenario) return;
    const cuantas = Number(personas);
    const aviso = `Son más que el aforo de ${escenario.nombre}, que es de ${contarPersonas(escenario.aforo)}. ¿Es correcto?`;
    if (cuantas > escenario.aforo && !window.confirm(aviso)) return;
    await onGuardar({
      escenario_id: escenario.id,
      personas: cuantas,
      ...(otraHora && {
        dia: String(formData.get("dia")),
        hora: String(formData.get("hora")),
      }),
    });
    setPersonas("");
  }

  return (
    <Formulario textoBoton="Apuntar" borrador="aforo" onGuardar={guardar}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Selector id="escenario_id" etiqueta="Escenario">
          {escenarios.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre}
            </option>
          ))}
        </Selector>
        <Campo
          id="personas"
          etiqueta="Personas que hay"
          type="number"
          inputMode="numeric"
          min={0}
          max={500000}
          autoComplete="off"
          value={personas}
          onChange={(e) => setPersonas(e.target.value)}
        />
        {otraHora && (
          <>
            <Selector id="dia" etiqueta="Día" defaultValue={dias.at(-1)}>
              {dias.map((d) => (
                <option key={d} value={d}>
                  {formatearDia(d)}
                </option>
              ))}
            </Selector>
            <Campo
              id="hora"
              etiqueta="Hora"
              type="time"
              ayuda="Si era de madrugada, elige el día en que empezó la noche."
            />
          </>
        )}
      </div>
      {enMarcha && (
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={otraHora}
            onChange={(e) => setOtraHora(e.target.checked)}
          />
          Fue a otra hora
        </label>
      )}
    </Formulario>
  );
}

export default AforoForm;
