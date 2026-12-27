import { coloresDeFestival } from "../utils/colores";
import { formatearDiaLargo, partesDeFecha } from "../utils/fechas";

// Un día en grande, como en una hoja de calendario, con el color del festival
function Fecha({ dia, festivalId }: { dia: string; festivalId: number }) {
  const { fondo, claro } = coloresDeFestival(festivalId);
  const { semana, numero, mes } = partesDeFecha(dia);
  return (
    <time
      dateTime={dia}
      className="flex w-18 shrink-0 flex-col items-center self-start py-2.5 text-white"
      style={{ backgroundColor: fondo }}
    >
      {/* El lector de pantalla lee la fecha entera, no los trozos */}
      <span className="sr-only">{formatearDiaLargo(dia)}</span>
      <span aria-hidden="true" className="text-xs font-semibold" style={{ color: claro }}>
        {semana}
      </span>
      <span aria-hidden="true" className="titular text-4xl">
        {numero}
      </span>
      <span aria-hidden="true" className="text-xs font-semibold" style={{ color: claro }}>
        {mes}
      </span>
    </time>
  );
}

export default Fecha;
