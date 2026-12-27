import { useEffect, useState } from "react";
import AccesoForm from "./components/AccesoForm";
import Cabecera from "./components/Cabecera";
import MensajeError from "./components/MensajeError";
import PanelCuentas from "./components/PanelCuentas";
import PanelUsuario from "./components/PanelUsuario";
import { mensajeDeError } from "./services/api";
import { getYo, logout } from "./services/authApi";
import type { Usuario } from "./types/Usuario";

function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Al abrir la página se pregunta a PHP si ya había una sesión iniciada
  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        setUsuario(await getYo(controller.signal));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  async function handleSalir(): Promise<void> {
    setError("");
    try {
      await logout();
      setUsuario(null);
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 text-slate-900">
      <Cabecera usuario={usuario} onSalir={handleSalir} />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <MensajeError texto={error} />
        {cargando && <p>Cargando...</p>}
        {!cargando && !usuario && <AccesoForm onEntrar={setUsuario} />}
        {usuario && <PanelUsuario usuario={usuario} />}
        {usuario?.rol === "admin" && <PanelCuentas adminId={usuario.id} />}
      </main>
    </div>
  );
}

export default App;
