import { useState } from "react";
import { mensajeDeError } from "../services/api";
import { login, registrar, type DatosRegistro } from "../services/authApi";
import type { Usuario } from "../types/Usuario";
import Campo from "./Campo";
import MensajeError from "./MensajeError";

type AccesoFormProps = { onEntrar: (usuario: Usuario) => void };

// Formulario para entrar o para crear una cuenta
function AccesoForm({ onEntrar }: AccesoFormProps) {
  const [esRegistro, setEsRegistro] = useState(false);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(formData: FormData): Promise<void> {
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));
    setError("");
    setEnviando(true);
    try {
      const usuario = esRegistro
        ? await registrar({
            nombre: String(formData.get("nombre")),
            email,
            password,
            rol: formData.get("rol") as DatosRegistro["rol"],
          })
        : await login(email, password);
      onEntrar(usuario);
    } catch (e) {
      setError(mensajeDeError(e));
      setEnviando(false);
    }
  }

  function cambiarModo() {
    setEsRegistro((anterior) => !anterior);
    setError("");
  }

  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold">
        {esRegistro ? "Crea tu cuenta" : "Entra en tu cuenta"}
      </h1>
      {/* Con onSubmit no se borra lo escrito si hay un error */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          entrar(new FormData(e.currentTarget));
        }}
        className="mt-6 space-y-4"
      >
        {esRegistro && (
          <Campo id="nombre" etiqueta="Nombre" autoComplete="name" maxLength={100} />
        )}
        <Campo id="email" etiqueta="Correo" type="email" autoComplete="email" />
        <Campo
          id="password"
          etiqueta="Contraseña"
          type="password"
          autoComplete={esRegistro ? "new-password" : "current-password"}
          minLength={esRegistro ? 8 : undefined}
          ayuda={esRegistro ? "Mínimo 8 caracteres." : undefined}
        />
        {esRegistro && (
          <fieldset>
            <legend className="font-medium">¿Cómo vas a usar la plataforma?</legend>
            <label className="mt-2 flex items-center gap-2">
              <input type="radio" name="rol" value="usuario" defaultChecked />
              Como público, organizador o trabajador
            </label>
            <label className="mt-2 flex items-center gap-2">
              <input type="radio" name="rol" value="artista" />
              Como artista
            </label>
          </fieldset>
        )}
        <MensajeError texto={error} />
        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-md bg-orange-700 px-4 py-2 font-semibold text-white hover:bg-orange-800 disabled:opacity-60"
        >
          {esRegistro ? "Crear cuenta" : "Entrar"}
        </button>
      </form>
      <p className="mt-6">
        {esRegistro ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?"}{" "}
        <button
          type="button"
          onClick={cambiarModo}
          className="font-semibold text-orange-800 underline"
        >
          {esRegistro ? "Entra aquí" : "Crea una"}
        </button>
      </p>
    </section>
  );
}

export default AccesoForm;
