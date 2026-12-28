import { useRecordado } from "../hooks/useRecordado";
import { login, registrar, type DatosRegistro } from "../services/authApi";
import type { Usuario } from "../types/Usuario";
import Campo from "./Campo";
import Formulario from "./Formulario";

type AccesoFormProps = { onEntrar: (usuario: Usuario) => void };

// Formulario para entrar o para crear una cuenta
function AccesoForm({ onEntrar }: AccesoFormProps) {
  const [esRegistro, setEsRegistro] = useRecordado("registro", false);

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
      <div className="grid place-items-center bg-[#ffe3d3] p-4 md:order-2 md:p-8">
        <img
          src="/acreditacion.svg"
          alt=""
          width={320}
          height={274}
          className="h-32 w-auto md:h-auto md:w-full"
        />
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
