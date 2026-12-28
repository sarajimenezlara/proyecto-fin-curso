import { avisoDeAforo, formatearNumero, porcentaje } from "../utils/aforo";

type BarraAforoProps = { personas: number; aforo: number };

// Cómo de lleno está un escenario. El rojo es solo para cuando se pasa del aforo.
function BarraAforo({ personas, aforo }: BarraAforoProps) {
  const lleno = porcentaje(personas, aforo);
  const aviso = avisoDeAforo(personas, aforo);
  return (
    <div>
      {/* El texto ya dice el porcentaje, así que la barra es de adorno */}
      <div aria-hidden="true" className="h-2.5 bg-slate-200">
        <div
          className={`h-full rounded-r-sm ${aviso?.grave ? "bg-red-700" : "bg-acento"}`}
          style={{ width: `${Math.min(lleno, 100)}%` }}
        />
      </div>
      <p className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-sm text-slate-700">
        {`${lleno}\u00a0% de ${formatearNumero(aforo)}`}
        {aviso && (
          <span
            className={`px-1.5 font-semibold ${
              aviso.grave ? "bg-red-700 text-white" : "bg-amber-200 text-tinta"
            }`}
          >
            {aviso.texto}
          </span>
        )}
      </p>
    </div>
  );
}

export default BarraAforo;
