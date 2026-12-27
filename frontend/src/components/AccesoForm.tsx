import { useState } from "react";
import { login, registrar, type DatosRegistro } from "../services/authApi";
import type { Usuario } from "../types/Usuario";
import { coloresDeFestival } from "../utils/colores";
import Campo from "./Campo";
import Formulario from "./Formulario";
import Motivo from "./Motivo";

const CARTELES = [0, 1, 2, 3, 4, 5]; // un cartel de cada color, de adorno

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
    <section className="mx-auto max-w-4xl bg-white md:grid md:grid-cols-2">
      <div aria-hidden="true" className="grid grid-cols-6 md:order-2 md:grid-cols-2">
        {CARTELES.map((id) => {
          const { fondo, claro } = coloresDeFestival(id);
          return (
            <div
              key={id}
              className="aspect-square md:aspect-auto"
              style={{ backgroundColor: fondo, color: claro }}
            >
              <Motivo id={id} className="size-full" />
            </div>
          );
        })}
      </div>
      <div className="p-5 sm:p-8">
        <h1 className="mb-6 titular text-5xl">
          {esRegistro ? "Crea tu cuenta en Festora" : "Entra en Festora"}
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
              <legend className="font-medium">¿Cómo vas a usar Festora?</legend>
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
            className="enlace"
          >
            {esRegistro ? "Entra aquí" : "Crea una"}
          </button>
        </p>
      </div>
    </section>
  );
}

export default AccesoForm;
