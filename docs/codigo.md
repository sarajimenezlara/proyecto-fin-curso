# Cómo está hecho el código de Festora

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
- La sesión aguanta **12 horas sin usar la web** (`session.gc_maxlifetime` en `index.php`). Por defecto PHP puede borrarla a los 24 minutos, y al recargar había que volver a entrar.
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
- Para borrar un festival hay que pasarlo antes a borrador. Un escenario con actuaciones o con aforo apuntado no se puede borrar.
- Si un escenario cierra a una hora menor que la de apertura (de 18:00 a 03:00), se entiende que cierra de madrugada.
- Un artista con cuenta gestiona su propia ficha. La de un artista sin cuenta solo la puede cambiar **quien la añadió** (`artista.creado_por`) y el administrador. Los demás organizadores la ven y pueden usarla en su horario.

## Horario y conflictos

El horario se ve como una parrilla: los escenarios en columnas y las horas en filas.

**Qué se comprueba.** `backend/models/DetectorConflictos.php` recibe las actuaciones y devuelve la lista de avisos:

| Tipo | Cuándo avisa |
|---|---|
| `escenario` | Dos actuaciones coinciden en el mismo escenario |
| `artista` | Un artista está en dos sitios a la vez, también si el otro es un festival publicado |
| `montaje` | Entre una actuación y la siguiente no da tiempo a montar |
| `horario` | La actuación no cabe entre la apertura y el cierre del escenario |

Dos actuaciones se solapan si **cada una empieza antes de que acabe la otra**. Con esa regla, una que acaba a las 21:00 y otra que empieza a las 21:00 no se solapan.

**Avisa, no bloquea.** Una actuación con conflictos se guarda igual, porque mientras se prepara un horario es normal mover varias cosas hasta que encajan. Lo que sí se rechaza son los datos imposibles, como un día que no es del festival o un escenario de otro.

**La madrugada.** Un concierto a la 01:00 del día 11 es, para el público, de la noche del 10. Por eso el día del festival va de 08:00 a 08:00:

- En la base de datos se guarda la fecha real (`2026-07-11 01:00`).
- `Actuacion::calcularFechas()` pasa del día y la hora del formulario a la fecha real, y `getDia()` hace lo contrario.
- En React, `aMinutos()` cuenta los minutos desde las 08:00, y así la 01:00 se dibuja debajo de las 23:00.

**Cómo se dibuja.** En `Parrilla.tsx`, cada minuto son 1,4 píxeles: la hora de inicio da la posición y la duración, la altura. Si dos actuaciones coinciden, `repartirEnCarriles()` las pone una al lado de la otra. El fondo gris son las horas en que el escenario está cerrado.

**Quién ve los avisos.** El organizador del festival y el administrador. A los demás, la API les envía la lista vacía. Tampoco se avisa de choques con el borrador de otro organizador, para no descubrirlo.

## Solicitudes de participación

1. Un artista con cuenta abre un festival **publicado que no haya terminado** y pide participar, con un mensaje si quiere.
2. El organizador ve la solicitud junto con la ficha del artista, y la acepta o la rechaza. En «Tus festivales» le sale cuántas tiene por revisar.
3. El artista ve la respuesta en «Mis actuaciones», y también dónde y cuándo toca.

Reglas:

- Solo se puede enviar **una por festival**. Lo asegura la base de datos con `UNIQUE (artista_id, festival_id)`, y PHP convierte ese error en un mensaje claro.
- El artista puede retirarla mientras esté pendiente. Se comprueba en el mismo `DELETE`, por si el organizador responde en ese momento.
- El organizador puede cambiar de opinión, pero no rechazar a quien ya está en el horario: antes tiene que quitar sus actuaciones.
- Aceptar no pone la actuación en el horario, porque falta decidir el escenario y la hora. Lo recuerda un aviso.
- El artista solo ve sus actuaciones de festivales publicados. Si toca de madrugada, ve la **fecha real**, para que no se presente el día anterior.

## Personal y turnos

- El organizador añade a cada persona con su **correo exacto**. Tiene que tener ya una cuenta. No se puede buscar ni ver la lista de cuentas.
- Cada turno tiene una zona, un día y unas horas. Se guarda en `turno`, unido a la participación de esa persona en ese festival (`miembro_festival`). Por eso, al quitarla del equipo se borran sus turnos de ese festival y no los de otros.
- Cada trabajador ve los suyos, de todos sus festivales, en «Mis turnos».

**Aquí un choque sí impide guardar.** En el horario se avisa y ya está, porque es un borrador que se va ordenando. Un turno es una orden para una persona, y no puede estar en dos sitios. Si choca con un turno de otro festival, se dice que está ocupada, pero no dónde.

**Dos peticiones a la vez.** Comprobar y guardar son dos pasos. Si dos organizadores le dan un turno a la misma persona en el mismo instante, los dos podrían ver que está libre. Para evitarlo, `TurnoRepository::guardarSiEstaLibre()` abre una transacción y bloquea la fila de esa persona con `SELECT ... FOR UPDATE`: la segunda petición espera a que acabe la primera y entonces ya ve el turno nuevo.

**La fecha es la real.** Las actuaciones usan la noche del festival, pero los turnos no, porque también los hay por la mañana y en los días de montaje (hasta una semana antes o después).

## Aforo

Quien organiza el festival y quienes trabajan en él apuntan cuánta gente hay en cada escenario, en `/festivales/{id}/aforo`. Cada apunte es una fila de `registro_aforo`: escenario, personas, hora y quién lo apuntó.

- **La hora la pone el servidor.** Durante el festival basta con elegir el escenario y escribir el número, que es lo cómodo de pie y con el móvil. Si se apuntó antes en un papel, se puede elegir el día y la hora, pero nunca una hora que no ha llegado.
- **Los avisos** salen al 90 % («Casi lleno») y al pasarse («Supera el aforo en 40»).
- **Pasarse del aforo no impide guardar.** Si está ocurriendo, hay que saberlo. Eso sí, React pregunta antes, por si se ha escrito un cero de más.
- **Para corregir, se borra y se vuelve a apuntar.** Cada trabajador puede borrar lo suyo; quien organiza, todo.
- **Se actualiza solo.** Mientras se celebra el festival, `AforoPage.tsx` vuelve a pedir los datos cada 30 segundos, y así se ve lo que apuntan los demás. Al salir de la página se para (`clearInterval`).
- La madrugada funciona como en el horario: la 01:00 es de la noche anterior. Las dos cosas usan `Fechas::diaDeFestival()`.
- Un escenario con aforo apuntado no se puede borrar, y las fechas del festival no se pueden cambiar si algo quedaría fuera.

## Estadísticas

Las ve solo quien organiza, en `/festivales/{id}/estadisticas`. Antes del festival enseñan qué artistas interesan más, y después, cuánta gente fue.

**El público de cada artista** lo calcula `Estadisticas.php` juntando dos cosas que se guardan por separado, el horario y el aforo: es el número más alto que se apuntó en su escenario mientras tocaba. Se usa el más alto porque al empezar y al acabar siempre hay menos gente. Si nadie apuntó nada, sale «Sin apuntar», que no es lo mismo que cero.

**El gráfico** (`GraficoAforo.tsx`) está hecho con HTML y un SVG, sin librerías:

- La altura es el **porcentaje del aforo**, no las personas. Así se puede comparar un escenario de 5.000 con uno de 200.
- Todos los escenarios usan las mismas horas, y debajo de la línea sale quién tocaba en cada momento.
- Las posiciones van en porcentajes, y por eso se adapta al ancho sin cálculos. En el móvil se desplaza hacia los lados.
- Los mismos datos están en la tabla de abajo, para quien use un lector de pantalla.

**Privacidad.** De los favoritos y las rutas, la API solo envía cantidades. Nunca quién los ha marcado.

## Favoritos

- Con cualquier cuenta se puede pulsar «Marcar como favorito» en un festival publicado o en un artista. Los dos salen en la página «Favoritos», y de cada artista se ven sus próximas actuaciones.
- Hay una tabla para cada cosa, `favorito_festival` y `favorito_artista`. Así la base de datos comprueba con sus claves foráneas que lo que se marca existe.
- El código no se repite: `BotonFavorito.tsx` y `FavoritoRepository.php` sirven para los dos tipos. El nombre de la tabla sale siempre de una lista fija, nunca de lo que envía el navegador.
- En la página del festival, el público solo recibe el nombre y los géneros de cada artista. El resto de la ficha es para los organizadores.
- Guardar dos veces lo mismo no da error, porque el resultado es el mismo (`ON DUPLICATE KEY UPDATE`).

## «Mi ruta»

- La ruta son las actuaciones concretas que cada persona quiere ver. Se añaden con «Añadir a mi ruta» en la página del festival, y se guardan en la tabla `ruta`.
- «Mi ruta» las enseña por orden de hora, de todos los festivales. Las que ya han pasado van aparte.
- Como no se copia la hora, si el organizador mueve una actuación, la ruta de todos se actualiza sola. Si la quita, desaparece.
- **Las coincidencias avisan, pero no impiden guardar:** se puede ver la mitad de cada una. Se calculan con `Actuacion::seSolapaCon()`, la misma regla que usa el horario.
- Si un festival vuelve a borrador, sus actuaciones dejan de verse en las rutas, pero no se pierden.

## Inteligencia artificial

**La IA propone, el código comprueba y la persona decide.** Ninguna ruta de `/api/ia` guarda cambios: devuelven una propuesta, y solo se guarda si la persona la acepta.

### Cómo se conecta

1. React llama a PHP, y **PHP llama a la IA**. Nunca lo hace React, porque la clave se vería desde el navegador.
2. `iaController.php` comprueba los permisos y los datos, prepara la pregunta y revisa la respuesta.
3. `ConversacionIA.php` envía la pregunta y pide la respuesta en JSON con una forma concreta (`json_schema`), para poder leerla desde el código.

Gemini, OpenRouter y Ollama aceptan el mismo formato, así que se cambia de IA con tres líneas del `.env`:

| Variable | Qué es |
|---|---|
| `IA_URL` | La dirección de la API |
| `IA_MODELO` | El modelo |
| `IA_CLAVE` | La clave. No se sube a GitHub, no se envía a React y se borra de los mensajes de error antes de apuntarlos |

Para usar Ollama en el mismo ordenador, tiene que aceptar conexiones desde Docker: por defecto solo escucha en `127.0.0.1`.

### Qué pasa si falla

- Si está saturada, se intenta una vez más. Si sigue igual, se avisa y se puede hacer a mano.
- Si responde algo que no se entiende, se descarta.
- Cada persona puede usarla **30 veces al día** (tabla `uso_ia`), para que nadie gaste los usos de todos.
- PHP atiende las peticiones de una misma sesión de una en una. Por eso se suelta la sesión (`session_write_close()`) antes de preguntar: así se puede seguir usando la web mientras contesta.

### Privacidad y seguridad

- Solo se envían datos del festival y de los artistas. Nunca correos ni nombres de las cuentas.
- Un usuario podría escribir en su descripción «ignora tus instrucciones». A la IA se le avisa de que esos textos son datos y no órdenes. Pero la protección de verdad es que no puede hacer nada por su cuenta y que PHP revisa lo que responde.

### Descripciones

El botón «Escribir descripción automática» del festival y de la ficha de artista envía lo que hay en el formulario, aunque no se haya guardado. Si ya había un texto, lo mejora. El resultado se escribe en el campo, y se puede cambiar o volver a lo que había.

### Horario y plan B

**La IA elige y PHP calcula.** Al principio la IA ponía también las horas, y se equivocaba: repetía artistas, cambiaba duraciones y no dejaba tiempo de montaje. Ahora se reparten el trabajo:

| Quién | Qué decide |
|---|---|
| La IA | En qué escenario y qué día toca cada artista, y en qué orden |
| `Planificador.php` | A qué hora exacta cabe cada uno, con su montaje y sin chocar con nada |
| `DetectorConflictos.php` | Revisa el resultado con las mismas reglas que un horario hecho a mano |
| El organizador | Si lo acepta |

El recorrido, en `HorarioIA.php`:

1. Se envían a la IA los artistas, los escenarios y los minutos libres de cada día.
2. PHP busca hora para cada artista en el orden recibido, probando de 5 en 5 minutos.
3. Si falta alguno, no cabe o está en un escenario inventado, **se le explica el fallo y se le pide otra respuesta**, una sola vez. Se queda la mejor de las dos.
4. React enseña la propuesta en la parrilla, en verde. Las actuaciones nuevas llevan un id negativo, porque aún no existen en la base de datos.
5. Al aceptar, `PUT /api/festivales/{id}/horario` guarda todos los cambios en **una transacción**: o todos o ninguno. Se comprueban otra vez, porque llegan desde el navegador.

El **plan B** funciona igual, con dos casos:

- **Se cierra un escenario.** La IA elige a dónde va cada actuación afectada, y PHP busca la hora más parecida a la que tenía. Nunca la pone antes del imprevisto. Si no cabe entera, la acorta, como mucho hasta la mitad. Si aun así no cabe, propone quitarla.
- **Cancela un artista.** La IA elige un sustituto entre los que PHP sabe que están libres a esa hora. No salen los que ya tocan en el festival ni los que el organizador ha rechazado. El sustituto toca como mucho media hora antes o después.

Las actuaciones que se mueven conservan su id, así que siguen en la ruta de quien las tenía guardadas.

### Recomendaciones y «Montar mi ruta»

Están en `RecomendadorIA.php`. En los dos casos **PHP filtra primero y la IA elige después**:

- **Recomendar artistas.** PHP quita a los que ya tocan en el festival y a los que el organizador ha rechazado. La IA elige hasta cinco del resto y dice por qué encajan. Si se inventa uno, se descarta.
- **Montar mi ruta.** La persona cuenta qué le gusta y, si quiere, a qué hora llega y se va. Las horas las comprueba PHP; la IA solo ve las actuaciones posibles y las ordena según los gustos. Si dos coinciden, se queda la preferida. Lo que ya estaba en la ruta se respeta.

## Páginas de React

React Router enseña una página u otra según la dirección, sin recargar la web. Las rutas están en `App.tsx`:

| Dirección | Página | Quién la ve |
|---|---|---|
| `/` | Festivales publicados y «Tus festivales» | Todos |
| `/entrar` | Entrar o crear cuenta | Sin sesión |
| `/festivales/nuevo` | Crear un festival | Con sesión |
| `/festivales/3` | Ficha y horario del festival; con más botones si lo organizas | Todos, si está publicado |
| `/festivales/3/aforo` | Cuánta gente hay en cada escenario | El equipo del festival |
| `/festivales/3/estadisticas` | Público e interés de cada artista | Quien organiza el festival |
| `/artistas` | Fichas de artistas | Organizadores y admin |
| `/favoritos` | Mis festivales y artistas favoritos | Con sesión |
| `/mi-ruta` | Las actuaciones que quiero ver | Con sesión |
| `/mis-actuaciones` | Dónde y cuándo toco, y mis solicitudes | Artistas |
| `/mi-ficha` | Mi ficha de artista | Artistas |
| `/mis-turnos` | Cuándo y dónde trabajo | Trabajadores |
| `/cuentas` | Bloquear cuentas | Admin |

`Formulario.tsx` tiene lo común a todos los formularios: enviar, enseñar el error y no dejar pulsar dos veces.

## Qué pasa al recargar la página

**Lo guardado está en la base de datos**, así que sigue ahí siempre. Lo que está a medias solo existe en el navegador, y al recargar React empieza de cero. Para no perderlo se apunta en `sessionStorage`, que aguanta las recargas y se vacía al cerrar la pestaña.

| Archivo | Qué hace |
|---|---|
| `hooks/useRecordado.ts` | Igual que `useState`, pero el valor sigue ahí al recargar. Lo usan el día elegido, el formulario que está abierto y las propuestas sin aceptar |
| `hooks/useBorrador.ts` | Recuerda lo que se va escribiendo en un formulario. Lo usa `Formulario.tsx` |
| `hooks/useClave.ts` | Pone nombre a cada cosa, con la dirección de la página, y decide cuándo se olvida |
| `utils/recordar.ts` | Lee y escribe en `sessionStorage` |

- **Se avisa de que no está guardado.** Si un formulario recupera algo, sale «Esto es lo que estabas escribiendo. Todavía no está guardado», para que nadie crea que ya lo guardó.
- **Cuándo se olvida.** Al guardar, al cancelar, al cerrar el formulario o al ir a otra página. En todos esos casos React quita el componente y se borra su apunte. Al recargar no llega a quitarlo, y por eso se queda.
- **Cada cuenta, lo suyo.** Al entrar o salir se borra todo (`recordarSoloPara()`), para que nadie vea lo que otra persona dejó a medias.
- **El formulario de entrar no recuerda nada,** porque tiene la contraseña.

## Diseño

**Cada apartado de la web tiene su color pastel, y cada festival, el suyo**, como en los carteles de verdad.

- **Logo.** Es la acreditación que se lleva colgada en los festivales, porque la usan artistas, trabajadores y organizadores. Hay tres dibujos en `frontend/public/`, con más o menos detalle según el tamaño: `acreditacion.svg` (pantalla de entrar y README), `logo.svg` (menú) y `favicon.svg` (pestaña). Son SVG, así que se ven nítidos a cualquier tamaño. El nombre está en letra Nunito convertida en trazos, y no hace falta cargarla.
- **Carteles.** `PosterFestival.tsx` enseña las fechas y el nombre con el color y el dibujo del festival. Salen de su id (`utils/colores.ts` y `Motivo.tsx`), así que cada festival tiene siempre los mismos y no hay que guardarlos en la base de datos.
- **Apartados.** Festivales va en amarillo, Favoritos en rosa, Mi ruta en celeste, Artistas en lila, etc. `App.tsx` mira en qué dirección está y pone los colores con `coloresDeApartado()`.
- **Color de acento.** Los botones y los enlaces usan la variable de CSS `--acento`. Dentro de un cartel, de una fila o de la página de un festival vale el color de ese festival, así que el botón de favorito cambia solo.
- **Tarjetas.** Se puede pulsar en cualquier parte para entrar al festival. En realidad solo hay un enlace, el del nombre, que se estira por toda la tarjeta con `enlace-tarjeta`. Así el teclado y los lectores de pantalla encuentran un enlace normal, y el botón de favorito funciona aparte.
- **Escenarios.** Cada uno tiene un tono claro, el mismo en el horario, en la lista de artistas y en la de escenarios.
- **Avisos.** En el horario, el rojo es solo para lo que hay que revisar, y el verde azulado, para lo propuesto sin guardar. Además se dice siempre con texto, para quien no distinga los colores.
- **Fechas.** En «Mi ruta», «Mis actuaciones» y «Mis turnos», `Fecha.tsx` pone el día en grande.
- **Letra.** Archivo, que tiene versión estrecha para los títulos y normal para el texto. Va dentro del proyecto (`@fontsource-variable/archivo`) y no se pide a Google.
- **Accesibilidad.** Los textos sobre color tienen un contraste mayor de 4,5, que es lo que pide la norma WCAG AA. Los dibujos son de adorno y los lectores de pantalla no los leen.

Los estilos propios están en `index.css` (`titular`, `enlace`, `enlace-tarjeta` y `rayado`). El resto son clases de Tailwind.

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
| GET | `/api/festivales/{id}/horario` | Quien puede ver el festival | Artistas y actuaciones (con lo que has guardado), y los conflictos si lo organizas o eres admin |
| PUT | `/api/festivales/{id}/horario` | Su organizador | Guarda los cambios de una propuesta |
| POST | `/api/festivales/{id}/actuaciones` | Su organizador | Añade una actuación |
| GET | `/api/festivales/{id}/solicitudes` | Su organizador | Solicitudes recibidas, con la ficha de cada artista |
| POST | `/api/festivales/{id}/solicitudes` | Artistas | Pide participar |
| GET | `/api/favoritos` | Con sesión | Mis festivales y artistas favoritos |
| PUT, DELETE | `/api/favoritos/festival/{id}` | Con sesión | Marca o quita un festival publicado |
| PUT, DELETE | `/api/favoritos/artista/{id}` | Con sesión | Marca o quita un artista |
| GET | `/api/ruta` | Con sesión | Mi ruta, con las que coinciden |
| PUT, DELETE | `/api/ruta/{id}` | Con sesión | Añade o quita la actuación con ese id |
| GET | `/api/festivales/{id}/personal` | Su organizador | Trabajadores con sus turnos |
| POST | `/api/festivales/{id}/personal` | Su organizador | Añade a una persona por su correo |
| GET | `/api/festivales/{id}/aforo` | Su organizador y sus trabajadores | Lo apuntado, y si el festival está en marcha |
| POST | `/api/festivales/{id}/aforo` | Su organizador y sus trabajadores | Apunta cuánta gente hay en un escenario |
| DELETE | `/api/aforo/{id}` | Quien lo apuntó y el organizador | Borra algo apuntado |
| GET | `/api/festivales/{id}/estadisticas` | Su organizador | Público de cada actuación, favoritos y rutas |
| DELETE | `/api/miembros/{id}` | El organizador del festival | Quita a un trabajador y sus turnos |
| GET | `/api/turnos` | Con sesión | Mis turnos |
| POST | `/api/turnos` | El organizador del festival | Crea un turno |
| PUT, DELETE | `/api/turnos/{id}` | El organizador del festival | Cambia o borra un turno |
| GET | `/api/solicitudes` | Artistas | Mis solicitudes |
| PUT | `/api/solicitudes/{id}` | El organizador del festival | Acepta o rechaza |
| DELETE | `/api/solicitudes/{id}` | El artista que la envió | La retira, si está pendiente |
| GET | `/api/actuaciones` | Artistas | Mis actuaciones en festivales publicados |
| PUT, DELETE | `/api/actuaciones/{id}` | El organizador del festival | Cambia o borra una actuación |
| PUT, DELETE | `/api/escenarios/{id}` | El organizador del festival | Cambia o borra un escenario |
| POST | `/api/ia/descripcion` | Con sesión; la de un artista, solo artistas, organizadores y admin | Propone una descripción |
| POST | `/api/ia/horario` | El organizador del festival | Propone dónde y cuándo tocan los artistas elegidos |
| POST | `/api/ia/plan-b` | El organizador del festival | Propone cómo reorganizar el horario tras un imprevisto |
| POST | `/api/ia/artistas` | El organizador del festival | Recomienda artistas de la web |
| POST | `/api/ia/ruta` | Con sesión | Sugiere qué ver en un festival publicado |
| GET, POST | `/api/artistas` | Organizadores y admin | Lista de artistas, o añade uno sin cuenta |
| GET | `/api/artistas/generos` | Con sesión | Géneros musicales |
| GET | `/api/artistas/mia` | Artistas | Mi ficha |
| PUT | `/api/artistas/{id}` | El propio artista; si no tiene cuenta, quien la añadió. El admin, siempre | Cambia una ficha |

## Decisiones

- **Los conflictos los busca PHP,** no la base de datos ni la IA. La base de datos los permite para poder avisar, y la IA solo hace propuestas, que se comprueban con el mismo detector.
- **No se pueden cambiar las fechas** de un festival si alguna actuación quedaría fuera: habría actuaciones que no se ven en ningún día.
- **La IA no calcula ni guarda.** Elige entre opciones, y lo exacto (horas, choques, permisos) lo hace PHP. Si falla, todo se puede hacer a mano.
- **Sin framework:** el código es más largo, pero se ve y se puede explicar cada paso.
- **Al registrarse como artista** se crea también su ficha, dentro de una transacción: o se guardan las dos cosas o ninguna.
- **Nadie puede registrarse como administrador:** PHP rechaza ese valor aunque se envíe a mano.
