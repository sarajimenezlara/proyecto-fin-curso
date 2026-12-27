const PARTES = [
  { id: "solicitudes", texto: "Solicitudes" },
  { id: "recomendacion", texto: "Recomendación" },
  { id: "horario", texto: "Horario" },
  { id: "escenarios", texto: "Escenarios" },
  { id: "personal", texto: "Personal" },
];

// Atajos a cada parte de la página, que para quien organiza es larga
function IndiceFestival() {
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
    </nav>
  );
}

export default IndiceFestival;
