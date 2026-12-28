import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router";
import AccesoForm from "./components/AccesoForm";
import Cabecera from "./components/Cabecera";
import MensajeError from "./components/MensajeError";
import AforoPage from "./pages/AforoPage";
import ArtistasPage from "./pages/ArtistasPage";
import CuentasPage from "./pages/CuentasPage";
import EstadisticasPage from "./pages/EstadisticasPage";
import FavoritosPage from "./pages/FavoritosPage";
import FestivalNuevoPage from "./pages/FestivalNuevoPage";
import FestivalPage from "./pages/FestivalPage";
import InicioPage from "./pages/InicioPage";
import MiFichaPage from "./pages/MiFichaPage";
import MiRutaPage from "./pages/MiRutaPage";
import MisActuacionesPage from "./pages/MisActuacionesPage";
import MisTurnosPage from "./pages/MisTurnosPage";
import { mensajeDeError } from "./services/api";
import { getYo, logout } from "./services/authApi";
import type { Usuario } from "./types/Usuario";
import { coloresDeApartado } from "./utils/colores";
import { recordarSoloPara } from "./utils/recordar";

function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Con otra cuenta se olvida lo que la anterior dejó a medias
  function cambiarUsuario(nuevo: Usuario | null): void {
    recordarSoloPara(nuevo?.id ?? 0);
    setUsuario(nuevo);
  }

  // Al abrir la página se pregunta a PHP si ya había una sesión iniciada
  useEffect(() => {
    const controller = new AbortController();
    async function cargar(): Promise<void> {
      try {
        cambiarUsuario(await getYo(controller.signal));
      } catch (e) {
        if (!controller.signal.aborted) setError(mensajeDeError(e));
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    cargar();
    return () => controller.abort();
  }, []);

  // Después de crear o cambiar un festival, para que se actualicen los roles
  async function recargarUsuario(): Promise<void> {
    setUsuario(await getYo());
  }

  async function handleSalir(): Promise<void> {
    setError("");
    try {
      await logout();
      cambiarUsuario(null);
      navigate("/");
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  const entrar = <Navigate to="/entrar" replace />;

  return (
    <div
      className="min-h-screen bg-[color-mix(in_srgb,var(--pastel)_40%,white)] text-tinta"
      style={coloresDeApartado(pathname)}
    >
      <Cabecera usuario={usuario} onSalir={handleSalir} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
        <MensajeError texto={error} />
        {cargando ? (
          <p>Cargando...</p>
        ) : (
          <Routes>
            <Route path="/" element={<InicioPage usuario={usuario} />} />
            <Route
              path="/entrar"
              element={
                usuario ? (
                  <Navigate to="/" replace />
                ) : (
                  <AccesoForm onEntrar={cambiarUsuario} />
                )
              }
            />
            <Route
              path="/festivales/nuevo"
              element={
                usuario ? <FestivalNuevoPage onCambio={recargarUsuario} /> : entrar
              }
            />
            {/* La key cambia al entrar o salir, y así se vuelve a pedir el festival */}
            <Route
              path="/festivales/:id"
              element={
                <FestivalPage
                  key={usuario?.id ?? 0}
                  usuario={usuario}
                  onCambio={recargarUsuario}
                />
              }
            />
            <Route path="/festivales/:id/aforo" element={usuario ? <AforoPage /> : entrar} />
            <Route
              path="/festivales/:id/estadisticas"
              element={usuario ? <EstadisticasPage /> : entrar}
            />
            <Route path="/artistas" element={usuario ? <ArtistasPage /> : entrar} />
            <Route
              path="/mis-actuaciones"
              element={usuario ? <MisActuacionesPage /> : entrar}
            />
            <Route path="/favoritos" element={usuario ? <FavoritosPage /> : entrar} />
            <Route path="/mi-ruta" element={usuario ? <MiRutaPage /> : entrar} />
            <Route path="/mis-turnos" element={usuario ? <MisTurnosPage /> : entrar} />
            <Route path="/mi-ficha" element={usuario ? <MiFichaPage /> : entrar} />
            <Route
              path="/cuentas"
              element={usuario ? <CuentasPage adminId={usuario.id} /> : entrar}
            />
            <Route path="*" element={<h1 className="titular text-5xl">Esta página no existe</h1>} />
          </Routes>
        )}
      </main>
    </div>
  );
}

export default App;
