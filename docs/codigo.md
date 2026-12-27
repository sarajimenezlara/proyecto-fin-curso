# Cómo está hecho el código

## El recorrido de una petición

1. React llama a `/api/...` con las funciones de `frontend/src/services/`.
2. Vite pasa esa petición a PHP. Así el navegador ve una sola web y la cookie de sesión funciona sin configurar CORS.
3. `backend/public/index.php` recibe todas las peticiones y elige el controlador según la ruta: `/api/recurso/accion`.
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

React oculta lo que no toca ver, pero solo por comodidad. El usuario se lee de la base de datos en cada petición, así que una cuenta bloqueada pierde el acceso al momento.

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

## Decisiones

- **Sin framework:** el código es más largo, pero se ve y se puede explicar cada paso.
- **Al registrarse como artista** se crea también su ficha, dentro de una transacción: o se guardan las dos cosas o ninguna.
- **Nadie puede registrarse como administrador:** PHP rechaza ese valor aunque se envíe a mano.
