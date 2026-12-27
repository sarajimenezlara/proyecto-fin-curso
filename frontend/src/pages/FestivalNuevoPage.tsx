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
      <h1 className="text-3xl font-bold">Crear un festival</h1>
      <p className="mb-6 mt-2 text-slate-700">
        Se guarda como borrador. Solo lo verá tu equipo hasta que lo publiques.
      </p>
      <FestivalForm onGuardar={guardar} onCancelar={() => navigate("/")} />
    </div>
  );
}

export default FestivalNuevoPage;
