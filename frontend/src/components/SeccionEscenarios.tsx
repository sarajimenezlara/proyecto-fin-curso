import { useState } from "react";
import { mensajeDeError } from "../services/api";
import { borrarEscenario, guardarEscenario } from "../services/festivalesApi";
import type { DatosEscenario, Escenario } from "../types/Festival";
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
  const [editando, setEditando] = useState<number | "nuevo" | null>(null);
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
    <section className="mt-10">
      <h2 className="text-xl font-semibold">Escenarios</h2>
      <MensajeError texto={error} />
      {escenarios.length === 0 && (
        <p className="mt-2 text-slate-700">Todavía no hay escenarios.</p>
      )}
      <ul className="mt-3 space-y-3">
        {escenarios.map((e) => (
          <li key={e.id} className="rounded-md border border-slate-200 bg-white p-4">
            {editando === e.id ? (
              <EscenarioForm
                escenario={e}
                onGuardar={(datos) => guardar(datos, e.id)}
                onCancelar={() => setEditando(null)}
              />
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{e.nombre}</p>
                  <p className="text-slate-700">
                    {e.aforo.toLocaleString("es-ES")} personas, de {e.hora_apertura}{" "}
                    a {e.hora_cierre}
                  </p>
                </div>
                {puedeEditar && (
                  <div className="flex gap-2">
                    <Boton
                      estilo="secundario"
                      onClick={() => setEditando(e.id)}
                      aria-label={`Cambiar el escenario ${e.nombre}`}
                    >
                      Cambiar
                    </Boton>
                    <Boton
                      estilo="peligro"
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
            <div className="rounded-md border border-slate-200 bg-white p-4">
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
