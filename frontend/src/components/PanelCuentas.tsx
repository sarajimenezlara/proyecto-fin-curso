import { useEffect, useState } from "react";
import { mensajeDeError } from "../services/api";
import { cambiarActivo, getUsuarios } from "../services/usuariosApi";
import type { Cuenta } from "../types/Usuario";
import MensajeError from "./MensajeError";

// Solo lo ve el administrador. Aunque alguien lo abriera, PHP respondería 403.
function PanelCuentas({ adminId }: { adminId: number }) {
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        setCuentas(await getUsuarios(controller.signal));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  async function handleActivo(cuenta: Cuenta): Promise<void> {
    setError("");
    try {
      const cambiada = await cambiarActivo(cuenta.id, !cuenta.activo);
      setCuentas((anteriores) =>
        anteriores.map((c) => (c.id === cambiada.id ? cambiada : c)),
      );
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  return (
    <section className="mt-10">
      <h2 className="mb-3 text-xl font-semibold">Cuentas</h2>
      <MensajeError texto={error} />
      {cargando ? (
        <p>Cargando cuentas...</p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
          <table className="w-full text-left">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-2">Nombre</th>
                <th className="px-4 py-2">Correo</th>
                <th className="px-4 py-2">Tipo</th>
                <th className="px-4 py-2">Estado</th>
                <th className="px-4 py-2">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {cuentas.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-2 font-medium">{c.nombre}</td>
                  <td className="px-4 py-2">{c.email}</td>
                  <td className="px-4 py-2">{c.rol}</td>
                  <td className="px-4 py-2">{c.activo ? "Activa" : "Bloqueada"}</td>
                  <td className="px-4 py-2">
                    {c.id !== adminId && (
                      <button
                        type="button"
                        onClick={() => handleActivo(c)}
                        aria-label={`${c.activo ? "Bloquear" : "Desbloquear"} a ${c.nombre}`}
                        className="font-semibold text-orange-800 underline"
                      >
                        {c.activo ? "Bloquear" : "Desbloquear"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default PanelCuentas;
