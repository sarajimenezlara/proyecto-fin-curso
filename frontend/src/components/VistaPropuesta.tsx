import { useState } from "react";
import { mensajeDeError } from "../services/api";
import type { Escenario } from "../types/Festival";
import type { Actuacion } from "../types/Horario";
import type { Cambio, Propuesta } from "../types/Propuesta";
import { formatearDia } from "../utils/fechas";
import { aMinutos } from "../utils/horario";
import AvisosHorario from "./AvisosHorario";
import Boton from "./Boton";
import MensajeError from "./MensajeError";

type VistaPropuestaProps = {
  propuesta: Propuesta;
  escenarios: Escenario[];
  onVerDia: (dia: string) => void;
  onAceptar: () => Promise<void>;
  onDescartar: () => void;
};

// Resumen de lo que propone la IA, para aceptarlo o descartarlo
function VistaPropuesta({
  propuesta,
  escenarios,
  onVerDia,
  onAceptar,
  onDescartar,
}: VistaPropuestaProps) {
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function aceptar(): Promise<void> {
    setError("");
    setGuardando(true);
    try {
      await onAceptar(); // si va bien, esta vista desaparece
    } catch (e) {
      setError(mensajeDeError(e));
      setGuardando(false);
    }
  }

  // "Carpa, de 21:00 a 22:15"
  function lugarYHora(a: Actuacion): string {
    const escenario = escenarios.find((e) => e.id === a.escenario_id)?.nombre;
    return `${escenario}, de ${a.hora_inicio} a ${a.hora_fin}`;
  }

  // Por orden de día y hora, que es como se lee un horario
  const cambios = propuesta.cambios
    .flatMap((cambio) => {
      const actuacion = cambio.despues ?? cambio.antes;
      return actuacion ? [{ cambio, actuacion }] : [];
    })
    .toSorted(
      (a, b) =>
        a.actuacion.dia.localeCompare(b.actuacion.dia) ||
        aMinutos(a.actuacion.hora_inicio) - aMinutos(b.actuacion.hora_inicio),
    );

  function describir({ antes, despues }: Cambio): string {
    if (!despues) return "se quita del horario";
    if (!antes) return lugarYHora(despues);
    const otroDia = antes.dia === despues.dia ? "" : `${formatearDia(antes.dia)}, `;
    return `${lugarYHora(despues)} (antes, ${otroDia}${lugarYHora(antes)})`;
  }

  return (
    <div className="mt-4 rounded-md border border-teal-700 bg-teal-50 p-4">
      <h3 className="font-semibold">Propuesta de la IA, sin guardar</h3>
      {propuesta.explicacion && <p className="mt-1">{propuesta.explicacion}</p>}
      <ul className="mt-3 space-y-1">
        {cambios.map(({ cambio, actuacion }) => (
          <li key={actuacion.id}>
            <button
              type="button"
              onClick={() => onVerDia(actuacion.dia)}
              className="font-medium underline"
            >
              {formatearDia(actuacion.dia)}
            </button>{" "}
            <span className="font-medium">{actuacion.artista}</span>:{" "}
            {describir(cambio)}
          </li>
        ))}
      </ul>
      {propuesta.sin_colocar.length > 0 && (
        <p className="mt-3 text-red-800">
          No hay sitio para {propuesta.sin_colocar.join(", ")}.
        </p>
      )}
      <AvisosHorario conflictos={propuesta.conflictos} onVerDia={onVerDia} />
      <p className="mt-3 text-slate-700">
        Abajo puedes ver cómo quedaría. Después de aceptarla podrás cambiar lo que quieras.
      </p>
      <MensajeError texto={error} />
      <div className="mt-3 flex flex-wrap gap-3">
        <Boton onClick={aceptar} disabled={guardando}>
          Aceptar propuesta
        </Boton>
        <Boton estilo="secundario" onClick={onDescartar} disabled={guardando}>
          Descartar
        </Boton>
      </div>
    </div>
  );
}

export default VistaPropuesta;
