import type { ActuacionConPublico } from "../types/Aforo";
import type { Escenario } from "../types/Festival";
import { formatearNumero } from "../utils/aforo";
import { formatearDia } from "../utils/fechas";
import BarraAforo from "./BarraAforo";

type TablaPublicoProps = {
  actuaciones: ActuacionConPublico[];
  escenarios: Escenario[];
  conPublico: boolean; // false antes del festival, cuando aún no se ha apuntado nada
};

// Los artistas ordenados por el público que tuvieron o, antes del festival,
// por cuánta gente los tiene en su ruta
function TablaPublico({ actuaciones, escenarios, conPublico }: TablaPublicoProps) {
  const ordenadas = actuaciones.toSorted(
    (a, b) => (b.publico ?? -1) - (a.publico ?? -1) || b.en_rutas - a.en_rutas,
  );
  return (
    <table className="mt-4 w-full bg-white text-left">
      <thead className="bg-pastel">
        <tr>
          <th className="px-3 sm:px-4 py-2">Artista</th>
          {conPublico && <th className="w-2/5 px-3 sm:px-4 py-2">Público</th>}
          <th className="px-3 sm:px-4 py-2 text-right">En rutas</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-200">
        {ordenadas.map((a) => {
          const escenario = escenarios.find((e) => e.id === a.escenario_id);
          return (
            <tr key={a.id} className="align-top">
              <th scope="row" className="px-3 sm:px-4 py-3 font-normal">
                <span className="titular text-xl">{a.artista}</span>
                <span className="block text-sm text-slate-700">
                  {escenario?.nombre}, {formatearDia(a.dia)}, a las {a.hora_inicio}
                </span>
              </th>
              {conPublico && (
                <td className="px-3 sm:px-4 py-3">
                  {a.publico === null || !escenario ? (
                    <span className="text-slate-700">Sin apuntar</span>
                  ) : (
                    <>
                      <p className="mb-1 font-semibold">{formatearNumero(a.publico)}</p>
                      <BarraAforo personas={a.publico} aforo={escenario.aforo} />
                    </>
                  )}
                </td>
              )}
              <td className="px-3 sm:px-4 py-3 text-right tabular-nums">{a.en_rutas}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default TablaPublico;
