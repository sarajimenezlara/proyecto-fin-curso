# Plataforma de gestión de festivales y eventos musicales

Proyecto de fin de curso de 2º de Desarrollo de Aplicaciones Web (DAW).

Aplicación web para organizar festivales y conciertos. No vende entradas: ayuda a los organizadores a preparar el evento, reuniendo en un mismo sitio los artistas, los escenarios, los horarios y el personal.

> **Estado:** en desarrollo. De momento están el diseño y la base de datos.

## Qué va a tener

- Cuentas de usuario con distintos roles: usuario, artista, trabajador, organizador y administrador.
- Horario visual por escenarios, con avisos cuando dos actuaciones chocan.
- Solicitudes de participación, turnos de trabajo y favoritos.
- Registro de aforo y estadísticas de asistencia.
- Inteligencia artificial para proponer horarios, escribir descripciones y recomendar artistas.

## Tecnologías

- **Servidor:** PHP, sin framework
- **Interfaz:** React
- **Base de datos:** MariaDB
- **Entorno:** Docker

## Estructura

```
docs/diagrama/   diagrama entidad-relación
sql/             creación de la base de datos y datos de prueba
```

## Base de datos

![Diagrama entidad-relación](docs/diagrama/diagrama-er.png)

Para crearla y cargar los datos de prueba, con un usuario de MariaDB que pueda crear bases de datos:

```bash
mariadb -u TU_USUARIO -p < sql/01_esquema.sql
mariadb -u TU_USUARIO -p < sql/02_datos_prueba.sql
```

Las cuentas de prueba son inventadas y usan la contraseña `prueba1234`. Son solo para desarrollo.

| Rol | Correo |
|---|---|
| Administrador | `admin@example.com` |
| Organizadora | `organizadora@example.com` |
| Trabajador | `trabajador@example.com` |
| Artista | `artista@example.com` |
| Usuario | `usuario@example.com` |
