import { Link } from "react-router";

const PARTES = [
  { id: "solicitudes", texto: "Solicitudes" },
  { id: "recomendacion", texto: "Recomendación" },
  { id: "horario", texto: "Horario" },
  { id: "escenarios", texto: "Escenarios" },
  { id: "personal", texto: "Personal" },
];

// Atajos a cada parte de la página, que para quien organiza es larga
function IndiceFestival({ festivalId }: { festivalId: number }) {
  return (
    <nav
      aria-label="Partes del festival"
      className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-y border-slate-300 py-3"
    >
      {PARTES.map((p) => (
        <a key={p.id} href={`#${p.id}`} className="font-semibold hover:underline">
          {p.texto}
        </a>
      ))}
      {/* Estas dos tienen su propia página */}
      <Link to={`/festivales/${festivalId}/aforo`} className="font-semibold hover:underline">
        Aforo
      </Link>
      <Link
        to={`/festivales/${festivalId}/estadisticas`}
        className="font-semibold hover:underline"
      >
        Estadísticas
      </Link>
    </nav>
  );
}

export default IndiceFestival;
