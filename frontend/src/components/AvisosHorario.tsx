import type { Conflicto } from "../types/Horario";
import { formatearDia } from "../utils/fechas";

type AvisosHorarioProps = {
  conflictos: Conflicto[];
  onVerDia: (dia: string) => void;
};

// Lista de conflictos de todo el festival. Al pulsar el día, se va a él.
function AvisosHorario({ conflictos, onVerDia }: AvisosHorarioProps) {
  return (
    // role="status": el lector de pantalla lee los cambios al guardar
    <div role="status">
      {conflictos.length > 0 && (
        <div className="mt-3 rounded-sm border border-red-300 bg-red-50 p-4 text-red-900">
          <p className="titular text-xl">
            {conflictos.length === 1
              ? "Hay 1 cosa que revisar"
              : `Hay ${conflictos.length} cosas que revisar`}
          </p>
          <ul className="mt-2 space-y-1">
            {conflictos.map((c) => (
              <li key={`${c.tipo}-${c.mensaje}`}>
                <button
                  type="button"
                  onClick={() => onVerDia(c.dia)}
                  className="font-medium underline"
                >
                  {formatearDia(c.dia)}
                </button>{" "}
                {c.mensaje}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default AvisosHorario;
