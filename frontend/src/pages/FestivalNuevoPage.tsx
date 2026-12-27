import { useNavigate } from "react-router";
import FestivalForm from "../components/FestivalForm";
import { crearFestival } from "../services/festivalesApi";
import type { DatosFestival } from "../types/Festival";

type FestivalNuevoPageProps = { onCambio: () => Promise<void> };

function FestivalNuevoPage({ onCambio }: FestivalNuevoPageProps) {
  const navigate = useNavigate();

  async function guardar(datos: DatosFestival): Promise<void> {
    const festival = await crearFestival(datos);
    await onCambio(); // ahora el usuario organiza un festival más
    navigate(`/festivales/${festival.id}`);
  }

  return (
    <div className="max-w-xl">
      <h1 className="titular text-5xl">Crear un festival</h1>
      <p className="mb-6 mt-2 text-slate-700">
        Se guarda como borrador. Solo lo verá tu equipo hasta que lo publiques.
      </p>
      <div className="bg-white p-5 sm:p-6">
        <FestivalForm onGuardar={guardar} onCancelar={() => navigate("/")} />
      </div>
    </div>
  );
}

export default FestivalNuevoPage;
