import { useEffect, useState } from "react";
import { pedir } from "./services/api";

type Estado = { api: boolean; festivales: number };

function App() {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    pedir<Estado>("estado", { signal: controller.signal })
      .then(setEstado)
      .catch((e: Error) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold text-slate-900">Gestión de festivales</h1>
      {error && <p role="alert">{error}</p>}
      {estado && (
        <p>Todo conectado. Hay {estado.festivales} festivales guardados.</p>
      )}
    </main>
  );
}

export default App;
