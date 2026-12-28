<img src="frontend/public/acreditacion.svg" alt="Acreditación de festival con el nombre Festora" width="280">

# Festora

Plataforma de gestión de festivales y eventos musicales. Proyecto de fin de curso de 2º de Desarrollo de Aplicaciones Web (DAW).

El nombre viene de «festival» y «aura». Es una aplicación web para organizar festivales y conciertos. No vende entradas: ayuda a los organizadores a preparar el evento, reuniendo en un mismo sitio los artistas, los escenarios, los horarios y el personal.

> **Estado:** en desarrollo. Las funciones principales ya están hechas y se están puliendo los detalles.

## Qué tiene

- Cuentas de usuario con distintos roles: usuario, artista, trabajador, organizador y administrador.
- Horario visual por escenarios, con avisos cuando dos actuaciones chocan.
- Solicitudes de participación, turnos de trabajo y favoritos.
- Registro de aforo y estadísticas de asistencia.
- Inteligencia artificial para proponer horarios, buscar un plan B, recomendar artistas, escribir descripciones y sugerir a cada persona qué ver.

## Tecnologías

- **Servidor:** PHP, sin framework
- **Interfaz:** React, TypeScript, Vite y Tailwind
- **Base de datos:** MariaDB
- **Entorno:** Docker

## Cómo arrancarlo

Hace falta tener Docker.

```bash
cp .env.example .env      # y cambia las contraseñas
docker compose up -d
```

Las ayudas de la inteligencia artificial son opcionales. Para usarlas, crea una clave gratis en [Google AI Studio](https://aistudio.google.com/apikey) y ponla en `IA_CLAVE`, en el `.env`. Sin ella, el resto de la web funciona igual.

La primera vez tarda un poco, porque descarga las imágenes, crea la base de datos y carga los datos de prueba.

| Qué | Dónde |
|---|---|
| Web | http://localhost:5173 |
| API | http://localhost:8080/api/estado |
| MariaDB | `localhost:3307` |

Para pararlo: `docker compose down`. Los datos se conservan.

## Estructura

```
backend/         API en PHP
  public/        lo único que se ve desde la web (index.php)
  controllers/   reciben la petición, comprueban permisos y responden en JSON
  models/        clases y repositorios con las consultas
frontend/        aplicación en React
  src/pages/       una por cada pantalla
  src/components/  piezas que se reutilizan
  src/hooks/       lo que se recuerda al recargar la página
  src/services/    llamadas a la API
  src/types/       tipos de TypeScript
docs/diagrama/   diagrama entidad-relación
sql/             creación de la base de datos y datos de prueba
```

La explicación del código y las rutas de la API están en [docs/codigo.md](docs/codigo.md).

## Base de datos

![Diagrama entidad-relación](docs/diagrama/diagrama-er.png)

Docker la crea sola la primera vez con los archivos de `sql/`:

- `01_esquema.sql`: las tablas.
- `02_datos_prueba.sql`: cuentas y festivales inventados.
- `03_ejemplo_real.sql`: dos festivales reales de 2027, [Actual](https://actualfestival.com/programa/) y SanSan, para ver la web con datos de verdad. El archivo indica qué datos son oficiales y cuáles aproximados. Este proyecto no tiene relación con ellos.
- `04_festival_junio.sql`: Vuelta al Sol, un festival inventado del 14 al 20 de junio de 2027 con el horario completo, el equipo y los turnos. Sirve para enseñar la web con un festival que todavía no ha pasado.

Las cuentas de prueba son inventadas y usan la contraseña `prueba1234`. Son solo para desarrollo.

| Rol | Correo |
|---|---|
| Administrador | `admin@example.com` |
| Organizadora de «Marea Alta» | `organizadora@example.com` |
| Organizadora de «Noches de Otoño», que tiene conflictos a propósito | `nadia@example.com` |
| Trabajador | `trabajador@example.com` |
| Artista | `artista@example.com` |
| Usuario | `usuario@example.com` |
