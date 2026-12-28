import { useState } from "react";
import { useRecordado } from "../hooks/useRecordado";
import { mensajeDeError } from "../services/api";
import { borrarEscenario, guardarEscenario } from "../services/festivalesApi";
import type { DatosEscenario, Escenario } from "../types/Festival";
import { contarPersonas } from "../utils/aforo";
import { colorDeEscenario } from "../utils/colores";
import Boton from "./Boton";
import EscenarioForm from "./EscenarioForm";
import MensajeError from "./MensajeError";

type SeccionEscenariosProps = {
  festivalId: number;
  escenarios: Escenario[];
  puedeEditar: boolean;
  onCambio: () => Promise<void>; // vuelve a pedir el festival a la API
};

function SeccionEscenarios({
  festivalId,
  escenarios,
  puedeEditar,
  onCambio,
}: SeccionEscenariosProps) {
  // id del escenario que se está cambiando, "nuevo" o null si no hay formulario
  const [editando, setEditando] = useRecordado<number | "nuevo" | null>(
    "escenario-abierto",
    null,
  );
  const [error, setError] = useState("");

  async function guardar(datos: DatosEscenario, id?: number): Promise<void> {
    await guardarEscenario(festivalId, datos, id);
    await onCambio();
    setEditando(null);
  }

  async function borrar(escenario: Escenario): Promise<void> {
    if (!window.confirm(`¿Borrar el escenario ${escenario.nombre}?`)) return;
    setError("");
    try {
      await borrarEscenario(escenario.id);
      await onCambio();
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  return (
    <section id="escenarios" className="mt-12 scroll-mt-6">
      <h2 className="titular text-3xl">Escenarios</h2>
      <MensajeError texto={error} />
      {escenarios.length === 0 && (
        <p className="mt-2 text-slate-700">Todavía no hay escenarios.</p>
      )}
      <ul className="mt-4 divide-y divide-slate-200 bg-white">
        {escenarios.map((e) => (
          <li key={e.id} className="p-4">
            {editando === e.id ? (
              <EscenarioForm
                escenario={e}
                onGuardar={(datos) => guardar(datos, e.id)}
                onCancelar={() => setEditando(null)}
              />
            ) : (
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p
                    className="titular inline-block px-2 py-1 text-xl"
                    style={{ backgroundColor: colorDeEscenario(escenarios, e.id) }}
                  >
                    {e.nombre}
                  </p>
                  <p className="mt-1 text-slate-700">
                    {contarPersonas(e.aforo)}, de {e.hora_apertura}{" "}
                    a {e.hora_cierre}
                  </p>
                </div>
                {puedeEditar && (
                  <div className="flex shrink-0 gap-2">
                    <Boton
                      estilo="secundario"
                      pequeno
                      onClick={() => setEditando(e.id)}
                      aria-label={`Cambiar el escenario ${e.nombre}`}
                    >
                      Cambiar
                    </Boton>
                    <Boton
                      estilo="peligro"
                      pequeno
                      onClick={() => borrar(e)}
                      aria-label={`Borrar el escenario ${e.nombre}`}
                    >
                      Borrar
                    </Boton>
                  </div>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      {puedeEditar && (
        <div className="mt-4">
          {editando === "nuevo" ? (
            <div className="bg-white p-4">
              <EscenarioForm
                onGuardar={(datos) => guardar(datos)}
                onCancelar={() => setEditando(null)}
              />
            </div>
          ) : (
            <Boton estilo="secundario" onClick={() => setEditando("nuevo")}>
              Añadir un escenario
            </Boton>
          )}
        </div>
      )}
    </section>
  );
}

export default SeccionEscenarios;
