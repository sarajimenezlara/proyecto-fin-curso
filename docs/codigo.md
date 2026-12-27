# Cómo está hecho el código

## El recorrido de una petición

1. React llama a `/api/...` con las funciones de `frontend/src/services/`.
2. Vite pasa esa petición a PHP. Así el navegador ve una sola web y la cookie de sesión funciona sin configurar CORS.
3. `backend/public/index.php` recibe todas las peticiones y elige el controlador según la ruta: `/api/recurso/accion/extra`. Por ejemplo, `/api/festivales/3/escenarios`.
4. El **controlador** comprueba los permisos y los datos.
5. El **repositorio** hace la consulta a MariaDB, siempre con consultas preparadas.
6. El controlador responde en JSON. Si algo falla, el JSON lleva un campo `error` y React lo enseña.

Solo la carpeta `backend/public` es visible desde la web. El resto del código queda fuera.

## Sesiones y contraseñas

- Las contraseñas se guardan cifradas con `password_hash()` y se comprueban con `password_verify()`. Nunca se envían a React.
- Al entrar se crea un identificador de sesión nuevo (`session_regenerate_id`).
- La cookie es `HttpOnly` (JavaScript no puede leerla) y `SameSite=Lax`.
- La API solo acepta datos en JSON, así que un formulario de otra web no puede hacerse pasar por el usuario (CSRF).

## Roles

Hay dos tipos de rol:

| Rol | Dónde se guarda | Valores |
|---|---|---|
| General | `usuario.rol` | usuario, artista, admin |
| En un festival | `miembro_festival.rol` | organizador, trabajador |

Por eso una persona puede organizar un festival y trabajar en otro.

Los permisos se comprueban **siempre en PHP**, en `mainController.php`:

- `exigirLogin()` responde 401 si no hay sesión.
- `exigirRol('admin')` responde 403 si la cuenta no es de ese tipo.
- `exigirRolEnFestival('organizador', $id)` responde 403 si no organiza **ese** festival, aunque organice otro.

React oculta lo que no toca ver, pero solo por comodidad. El usuario se lee de la base de datos en cada petición, así que una cuenta bloqueada pierde el acceso al momento.

## Festivales, escenarios y artistas

- Cualquiera con cuenta puede crear un festival. Quien lo crea queda como **organizador**, en la misma transacción.
- Un festival nace en **borrador**. Solo lo ven su equipo y el administrador; para los demás, la API responde 404, como si no existiera.
- El administrador puede **retirar** un festival publicado (pasarlo a borrador), pero no cambiarlo ni publicarlo.
- Para borrar un festival hay que pasarlo antes a borrador. Un escenario con actuaciones no se puede borrar.
- Si un escenario cierra a una hora menor que la de apertura (de 18:00 a 03:00), se entiende que cierra de madrugada.
- Un artista con cuenta gestiona su propia ficha. Las de artistas sin cuenta las puede cambiar cualquier organizador.

## Páginas de React

React Router enseña una página u otra según la dirección, sin recargar la web. Las rutas están en `App.tsx`:

| Dirección | Página | Quién la ve |
|---|---|---|
| `/` | Festivales publicados y «Tus festivales» | Todos |
| `/entrar` | Entrar o crear cuenta | Sin sesión |
| `/festivales/nuevo` | Crear un festival | Con sesión |
| `/festivales/3` | Ficha del festival; con más botones si lo organizas | Todos, si está publicado |
| `/artistas` | Fichas de artistas | Organizadores y admin |
| `/mi-ficha` | Mi ficha de artista | Artistas |
| `/cuentas` | Bloquear cuentas | Admin |

`Formulario.tsx` tiene lo común a todos los formularios: enviar, enseñar el error y no dejar pulsar dos veces.

## Rutas de la API

| Método | Ruta | Quién | Qué hace |
|---|---|---|---|
| GET | `/api/estado` | Todos | Comprueba la API y la base de datos |
| POST | `/api/auth/registro` | Todos | Crea una cuenta de usuario o de artista |
| POST | `/api/auth/login` | Todos | Inicia sesión |
| POST | `/api/auth/logout` | Todos | Cierra la sesión |
| GET | `/api/auth/yo` | Todos | Quién ha iniciado sesión y en qué festivales participa |
| GET | `/api/usuarios` | Admin | Lista de cuentas |
| PUT | `/api/usuarios/{id}` | Admin | Bloquea o desbloquea una cuenta |
| GET | `/api/festivales` | Todos | Festivales publicados |
| POST | `/api/festivales` | Con sesión | Crea un festival en borrador |
| GET | `/api/festivales/{id}` | Todos si está publicado; si no, su equipo y el admin | Festival con sus escenarios |
| PUT | `/api/festivales/{id}` | Su organizador | Cambia sus datos |
| DELETE | `/api/festivales/{id}` | Su organizador | Lo borra, si está en borrador |
| PUT | `/api/festivales/{id}/estado` | Su organizador; el admin solo para retirarlo | Lo publica o lo pasa a borrador |
| POST | `/api/festivales/{id}/escenarios` | Su organizador | Añade un escenario |
| PUT, DELETE | `/api/escenarios/{id}` | El organizador del festival | Cambia o borra un escenario |
| GET, POST | `/api/artistas` | Organizadores y admin | Lista de artistas, o añade uno sin cuenta |
| GET | `/api/artistas/generos` | Con sesión | Géneros musicales |
| GET | `/api/artistas/mia` | Artistas | Mi ficha |
| PUT | `/api/artistas/{id}` | El propio artista; si no tiene cuenta, los organizadores | Cambia una ficha |

## Decisiones

- **Sin framework:** el código es más largo, pero se ve y se puede explicar cada paso.
- **Al registrarse como artista** se crea también su ficha, dentro de una transacción: o se guardan las dos cosas o ninguna.
- **Nadie puede registrarse como administrador:** PHP rechaza ese valor aunque se envíe a mano.
