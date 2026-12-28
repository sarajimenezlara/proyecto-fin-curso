-- Datos de prueba. Personas, artistas y festivales inventados.
-- Ejecutar una sola vez, después de 01_esquema.sql.
-- Todas las cuentas tienen la contraseña: prueba1234 (solo para desarrollo).

SET NAMES utf8mb4;
USE festivales;
START TRANSACTION;

SET @clave = '$2y$12$HVQcg4pnYbPiypD56dADd.6jcCji.QUyiOL9myzNuuaH8T7Y08Z4i';

INSERT INTO usuario (id, nombre, email, password_hash, rol, activo) VALUES
  (1, 'Admin',          'admin@example.com',        @clave, 'admin',   TRUE),
  (2, 'Olga Prieto',    'organizadora@example.com', @clave, 'usuario', TRUE),
  (3, 'Teo Marín',      'trabajador@example.com',   @clave, 'usuario', TRUE),
  (4, 'Nadia Costa',    'nadia@example.com',        @clave, 'usuario', TRUE),
  (5, 'Luna de Cobre',  'artista@example.com',      @clave, 'artista', TRUE),
  (6, 'DJ Farola',      'djfarola@example.com',     @clave, 'artista', TRUE),
  (7, 'Uxue Vidal',     'usuario@example.com',      @clave, 'usuario', TRUE),
  (8, 'Cuenta bloqueada','bloqueado@example.com',   @clave, 'usuario', FALSE);

INSERT INTO festival (id, nombre, descripcion, lugar, tipo_musica, fecha_inicio, fecha_fin, estado) VALUES
  (1, 'Marea Alta',      'Dos noches de música junto al mar.', 'Recinto del puerto', 'Indie',       '2026-07-10', '2026-07-11', 'publicado'),
  (2, 'Noches de Otoño', 'Ciclo de conciertos en sala.',       'Sala Norte',         'Electrónica', '2027-10-15', '2027-10-16', 'borrador');

-- Nadia es trabajadora en Marea Alta y organizadora en Noches de Otoño.
INSERT INTO miembro_festival (id, usuario_id, festival_id, rol) VALUES
  (1, 2, 1, 'organizador'),
  (2, 3, 1, 'trabajador'),
  (3, 4, 1, 'trabajador'),
  (4, 4, 2, 'organizador'),
  (5, 3, 2, 'trabajador');

INSERT INTO escenario (id, festival_id, nombre, aforo, hora_apertura, hora_cierre) VALUES
  (1, 1, 'Principal', 5000, '18:00', '03:00'),
  (2, 1, 'Carpa',     1200, '18:00', '02:00'),
  (3, 2, 'Sala A',     800, '20:00', '02:00'),
  (4, 2, 'Sala B',     300, '20:00', '02:00');

INSERT INTO genero (id, nombre) VALUES
  (1, 'Indie'), (2, 'Rock'), (3, 'Electrónica'), (4, 'Pop'), (5, 'Folk');

-- Los artistas 3 a 6 no tienen cuenta: el 5 lo añadió Nadia y los demás, Olga.
INSERT INTO artista (id, usuario_id, creado_por, nombre, descripcion, necesidades_tecnicas, minutos_montaje) VALUES
  (1, 5,    NULL, 'Luna de Cobre',       'Dúo de indie y folk.',            '2 micrófonos y 1 piano eléctrico', 20),
  (2, 6,    NULL, 'DJ Farola',           'Sesiones de electrónica.',        'Mesa de mezclas y 2 monitores',    10),
  (3, NULL, 2,    'Los Paraguas Rotos',  'Banda de rock de cinco personas.','Batería completa y 4 micrófonos',  30),
  (4, NULL, 2,    'Nube Norte',          'Pop con sintetizadores.',         '3 micrófonos y 2 teclados',        20),
  (5, NULL, 4,    'Verbena Eléctrica',   'Electrónica con percusión.',      'Percusión y mesa de mezclas',      25),
  (6, NULL, 2,    'Tres Estaciones',     'Trío de folk acústico.',          '3 micrófonos',                     15);

INSERT INTO artista_genero (artista_id, genero_id) VALUES
  (1,1), (1,5), (2,3), (3,2), (4,4), (4,3), (5,3), (6,5);

INSERT INTO actuacion (id, artista_id, escenario_id, inicio, fin) VALUES
  -- Marea Alta: horario sin conflictos
  (1, 6, 1, '2026-07-10 19:00', '2026-07-10 20:00'),
  (2, 1, 1, '2026-07-10 21:00', '2026-07-10 22:15'),
  (3, 3, 1, '2026-07-10 23:30', '2026-07-11 01:00'),   -- pasa de medianoche
  (4, 4, 2, '2026-07-10 21:30', '2026-07-10 22:30'),
  (5, 2, 2, '2026-07-11 00:00', '2026-07-11 01:45'),   -- madrugada del día 10
  (6, 5, 1, '2026-07-11 22:00', '2026-07-11 23:30'),
  -- Noches de Otoño: conflictos A PROPÓSITO para probar los avisos
  (7, 2, 3, '2027-10-15 21:00', '2027-10-15 22:30'),
  (8, 5, 3, '2027-10-15 22:00', '2027-10-15 23:00'),   -- se solapa con la 7 en la Sala A
  (9, 2, 4, '2027-10-15 22:00', '2027-10-15 23:00'),   -- DJ Farola en dos salas a la vez
  (10,4, 4, '2027-10-16 19:00', '2027-10-16 20:00');   -- antes de abrir la sala

INSERT INTO solicitud (artista_id, festival_id, mensaje, estado, creada_en) VALUES
  (1, 1, 'Nos encantaría tocar al atardecer.', 'aceptada',  '2026-03-02 10:15'),
  (2, 1, 'Puedo cerrar la noche en la carpa.', 'aceptada',  '2026-03-05 18:40'),
  (1, 2, 'Tenemos un formato para sala.',      'pendiente', '2026-12-10 12:00');

INSERT INTO turno (miembro_festival_id, zona, inicio, fin) VALUES
  (2, 'Entrada',          '2026-07-10 17:00', '2026-07-10 21:00'),
  (2, 'Escenario Principal', '2026-07-10 21:30', '2026-07-11 02:00'),
  (3, 'Carpa',            '2026-07-10 18:00', '2026-07-11 02:00');

-- Uxue tiene en su ruta dos actuaciones que se solapan (la 2 y la 4) para probar el aviso.
INSERT INTO ruta (usuario_id, actuacion_id) VALUES
  (7, 2), (7, 4), (7, 3), (4, 6);

INSERT INTO registro_aforo (escenario_id, usuario_id, personas, registrado_en) VALUES
  (1, 3, 1400, '2026-07-10 19:30'),
  (1, 3, 3100, '2026-07-10 21:45'),
  (1, 3, 4650, '2026-07-11 00:15'),
  (2, 4,  620, '2026-07-10 22:00'),
  (2, 4, 1130, '2026-07-11 00:45'),
  (1, 3,  450, '2026-07-10 18:30'),
  (1, 3, 2200, '2026-07-10 20:30'),
  (1, 3, 3600, '2026-07-10 23:00'),
  (1, 3, 2900, '2026-07-11 01:15'),
  (2, 4,  140, '2026-07-10 19:15'),
  (2, 4,  480, '2026-07-10 23:15'),
  (2, 4, 1240, '2026-07-11 01:15'),   -- supera el aforo A PROPÓSITO, para ver el aviso
  (1, 3, 1200, '2026-07-11 21:00'),
  (1, 3, 3900, '2026-07-11 22:45'),
  (1, 3, 3700, '2026-07-11 23:20');

COMMIT;
