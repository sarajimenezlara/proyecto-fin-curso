import { formatearDia } from "../utils/fechas";
import Selector from "./Selector";

type SelectorDiaProps = {
  dias: string[];
  dia: string;
  onCambiar: (dia: string) => void;
};

// Un botón por día, o una lista si el festival dura más de una semana
function SelectorDia({ dias, dia, onCambiar }: SelectorDiaProps) {
  if (dias.length > 7) {
    return (
      <Selector
        id="dia-visible"
        etiqueta="Día"
        value={dia}
        onChange={(e) => onCambiar(e.target.value)}
      >
        {dias.map((d) => (
          <option key={d} value={d}>
            {formatearDia(d)}
          </option>
        ))}
      </Selector>
    );
  }
  return (
    <div role="group" aria-label="Día" className="flex flex-wrap gap-2">
      {dias.map((d) => (
        <button
          key={d}
          type="button"
          aria-pressed={d === dia}
          onClick={() => onCambiar(d)}
          className={`rounded-md border px-3 py-1.5 font-medium ${
            d === dia
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-400 bg-white hover:bg-slate-100"
          }`}
        >
          {formatearDia(d)}
        </button>
      ))}
    </div>
  );
}

export default SelectorDia;
