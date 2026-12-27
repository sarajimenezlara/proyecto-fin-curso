import { useState } from "react";
import { login, registrar, type DatosRegistro } from "../services/authApi";
import type { Usuario } from "../types/Usuario";
import Campo from "./Campo";
import Formulario from "./Formulario";

type AccesoFormProps = { onEntrar: (usuario: Usuario) => void };

// Formulario para entrar o para crear una cuenta
function AccesoForm({ onEntrar }: AccesoFormProps) {
  const [esRegistro, setEsRegistro] = useState(false);

  async function entrar(formData: FormData): Promise<void> {
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));
    const usuario = esRegistro
      ? await registrar({
          nombre: String(formData.get("nombre")),
          email,
          password,
          rol: formData.get("rol") as DatosRegistro["rol"],
        })
      : await login(email, password);
    onEntrar(usuario);
  }

  return (
    <section className="mx-auto max-w-md">
      <h1 className="mb-6 text-3xl font-bold">
        {esRegistro ? "Crea tu cuenta" : "Entra en tu cuenta"}
      </h1>
      {/* Con key distinta, React empieza un formulario nuevo al cambiar */}
      <Formulario
        key={esRegistro ? "registro" : "login"}
        textoBoton={esRegistro ? "Crear cuenta" : "Entrar"}
        onGuardar={entrar}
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
      </Formulario>
      <p className="mt-6">
        {esRegistro ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?"}{" "}
        <button
          type="button"
          onClick={() => setEsRegistro(!esRegistro)}
          className="font-semibold text-orange-800 underline"
        >
          {esRegistro ? "Entra aquí" : "Crea una"}
        </button>
      </p>
    </section>
  );
}

export default AccesoForm;
