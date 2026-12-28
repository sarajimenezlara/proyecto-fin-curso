-- Vuelta al Sol: un festival inventado de una semana, con todo preparado para enseñar la web.
-- El festival y sus artistas son inventados. Es opcional, igual que 03_ejemplo_real.sql.
--
-- Para probar cosas queda sin hacer a propósito:
--   DJ Farola tiene la solicitud pendiente y hay sitio en la Carpa Luna el sábado a partir de las 02:00.
--   Telescopio Roto, Compás de Barro y Vera Candil no tocan: sirven para la recomendación y el plan B.
--   Uxue no ha guardado nada en su ruta, para usar «Montar mi ruta» desde cero.

SET NAMES utf8mb4;
USE festivales;
START TRANSACTION;

INSERT INTO genero (nombre) VALUES ('Flamenco') ON DUPLICATE KEY UPDATE nombre = nombre;

INSERT INTO festival (nombre, descripcion, lugar, tipo_musica, fecha_inicio, fecha_fin, estado) VALUES
  ('Vuelta al Sol', 'Siete días de conciertos junto al lago para recibir el verano. Entre semana, conciertos tranquilos al atardecer; de jueves a sábado, música hasta la madrugada.',
   'Parque del Lago', 'Indie, pop y electrónica', '2027-06-14', '2027-06-20', 'publicado');
SET @sol = LAST_INSERT_ID();

INSERT INTO escenario (festival_id, nombre, aforo, hora_apertura, hora_cierre) VALUES (@sol, 'Escenario Lago', 4000, '18:00', '02:30');
SET @lago = LAST_INSERT_ID();
INSERT INTO escenario (festival_id, nombre, aforo, hora_apertura, hora_cierre) VALUES (@sol, 'Escenario Bosque', 1500, '18:00', '01:30');
SET @bosque = LAST_INSERT_ID();
INSERT INTO escenario (festival_id, nombre, aforo, hora_apertura, hora_cierre) VALUES (@sol, 'Carpa Luna', 500, '19:00', '03:00');
SET @carpa = LAST_INSERT_ID();

INSERT INTO artista (creado_por, nombre, descripcion, necesidades_tecnicas, minutos_montaje) VALUES
  (2, 'Las Linternas',            'Pop luminoso a cuatro voces.',                       '4 micrófonos, 2 guitarras y batería',   25),
  (2, 'Marta y el Tejado',        'Canciones de indie y folk con violín.',              '3 micrófonos y línea para violín',      15),
  (2, 'Bruma y Sal',              'Dúo de folk con guitarra y acordeón.',               '2 micrófonos y 2 sillas',               15),
  (2, 'Tango Lunar',              'Folk y electrónica con bandoneón.',                  'Mesa de mezclas y 2 micrófonos',        20),
  (2, 'Abril en Obras',           'Indie rock con guitarras ruidosas.',                 'Batería completa y 3 amplificadores',   30),
  (2, 'Las Mareas Bajas',         'Indie tranquilo, para escuchar sentado.',            '3 micrófonos y un piano eléctrico',     20),
  (2, 'Sofía Ventisca',           'Cantautora de pop. Actúa con banda o sola.',         '1 micrófono y piano',                   15),
  (2, 'Trueno Pequeño',           'Trío de rock muy joven y muy rápido.',               'Batería y 2 amplificadores',            25),
  (2, 'Club de los Martes',       'Pop bailable de los que se cantan enteros.',         '5 micrófonos, teclado y batería',       30),
  (2, 'Cometa Nueve',             'Electrónica y pop con luces propias.',               'Mesa de mezclas y toma para luces',     30),
  (2, 'DJ Persiana',              'Sesiones de electrónica hasta que amanece.',         'Mesa de mezclas y 2 monitores',         10),
  (2, 'Gato con Prisa',           'Rock garajero con saxofón.',                         'Batería, 2 amplificadores y micrófono', 25),
  (2, 'Niebla Dulce',             'Indie de guitarras lentas.',                         '2 micrófonos y 3 amplificadores',       20),
  (2, 'Doña Centella',            'Flamenco y pop con palmas y sintetizador.',          '4 micrófonos y teclado',                20),
  (2, 'Selva de Cartón',          'Electrónica con instrumentos hechos a mano.',        'Mesa de mezclas y 6 líneas',            30),
  (2, 'Los Ascensores Lentos',    'Indie rock. Presentan su tercer disco.',             'Batería completa y 5 micrófonos',       30),
  (2, 'Perro Semáforo',           'Punk rock con mucho humor.',                         'Batería y 2 amplificadores',            20),
  (2, 'Los Primos de Vera',       'Folk de fiesta de pueblo, con gaita y tambor.',      '6 micrófonos',                          25),
  (2, 'Radio Azotea',             'Indie pop con aire de verano.',                      '3 micrófonos y batería',                25),
  (2, 'Nadadora Nocturna',        'Electrónica suave con voz.',                         'Mesa de mezclas y 1 micrófono',         15),
  (2, 'La Banda del Autobús 12',  'Diez músicos de pop y rock que se conocieron en el autobús.', '10 micrófonos, viento y batería', 30),
  (2, 'Cumbre Baja',              'Electrónica para bailar sin parar.',                 'Mesa de mezclas y 2 monitores',         10),
  (2, 'El Último Buzo',           'Indie y folk con historias del mar.',                '2 micrófonos y guitarra',               15),
  (2, 'Tranvía de Medianoche',    'Pop electrónico de los ochenta hecho ahora.',        '3 teclados y batería electrónica',      30),
  (2, 'Telescopio Roto',          'Rock espacial con proyecciones.',                    'Batería, proyector y pantalla',         30),
  (2, 'Compás de Barro',          'Flamenco con percusión de cerámica.',                '4 micrófonos',                          15),
  (2, 'Vera Candil',              'Cantautora de folk e indie.',                        '1 micrófono y 1 silla',                 10);

INSERT INTO artista_genero (artista_id, genero_id)
SELECT a.id, g.id
FROM artista a
JOIN genero g ON FIND_IN_SET(g.nombre, CASE a.nombre
    WHEN 'Las Linternas'           THEN 'Pop,Indie'
    WHEN 'Marta y el Tejado'       THEN 'Indie,Folk'
    WHEN 'Bruma y Sal'             THEN 'Folk'
    WHEN 'Tango Lunar'             THEN 'Folk,Electrónica'
    WHEN 'Abril en Obras'          THEN 'Indie,Rock'
    WHEN 'Las Mareas Bajas'        THEN 'Indie'
    WHEN 'Sofía Ventisca'          THEN 'Pop'
    WHEN 'Trueno Pequeño'          THEN 'Rock'
    WHEN 'Club de los Martes'      THEN 'Pop'
    WHEN 'Cometa Nueve'            THEN 'Electrónica,Pop'
    WHEN 'DJ Persiana'             THEN 'Electrónica'
    WHEN 'Gato con Prisa'          THEN 'Rock'
    WHEN 'Niebla Dulce'            THEN 'Indie'
    WHEN 'Doña Centella'           THEN 'Flamenco,Pop'
    WHEN 'Selva de Cartón'         THEN 'Electrónica,Folk'
    WHEN 'Los Ascensores Lentos'   THEN 'Indie,Rock'
    WHEN 'Perro Semáforo'          THEN 'Rock'
    WHEN 'Los Primos de Vera'      THEN 'Folk,Pop'
    WHEN 'Radio Azotea'            THEN 'Indie,Pop'
    WHEN 'Nadadora Nocturna'       THEN 'Electrónica,Indie'
    WHEN 'La Banda del Autobús 12' THEN 'Pop,Rock'
    WHEN 'Cumbre Baja'             THEN 'Electrónica'
    WHEN 'El Último Buzo'          THEN 'Folk,Indie'
    WHEN 'Tranvía de Medianoche'   THEN 'Pop,Electrónica'
    WHEN 'Telescopio Roto'         THEN 'Rock'
    WHEN 'Compás de Barro'         THEN 'Flamenco'
    WHEN 'Vera Candil'             THEN 'Folk,Indie'
  END)
WHERE a.creado_por = 2;

-- Horario sin conflictos. Los que coinciden están en escenarios distintos, para tener que elegir.
INSERT INTO actuacion (artista_id, escenario_id, inicio, fin)
SELECT a.id, p.escenario_id, p.inicio, p.fin
FROM artista a
JOIN (
  -- lunes 14
  SELECT 'Tres Estaciones' AS nombre, @bosque AS escenario_id, '2027-06-14 19:30' AS inicio, '2027-06-14 20:30' AS fin
  UNION ALL SELECT 'Marta y el Tejado',       @bosque, '2027-06-14 21:00', '2027-06-14 22:15'
  UNION ALL SELECT 'Las Linternas',           @lago,   '2027-06-14 22:30', '2027-06-15 00:00'
  -- martes 15
  UNION ALL SELECT 'Bruma y Sal',             @carpa,  '2027-06-15 19:30', '2027-06-15 20:30'
  UNION ALL SELECT 'Tango Lunar',             @bosque, '2027-06-15 20:45', '2027-06-15 22:00'
  UNION ALL SELECT 'Abril en Obras',          @lago,   '2027-06-15 22:30', '2027-06-16 00:00'
  -- miércoles 16
  UNION ALL SELECT 'Las Mareas Bajas',        @bosque, '2027-06-16 19:30', '2027-06-16 20:30'
  UNION ALL SELECT 'Sofía Ventisca',          @carpa,  '2027-06-16 20:45', '2027-06-16 22:00'
  UNION ALL SELECT 'Nube Norte',              @lago,   '2027-06-16 22:30', '2027-06-17 00:00'
  -- jueves 17
  UNION ALL SELECT 'Trueno Pequeño',          @bosque, '2027-06-17 19:30', '2027-06-17 20:30'
  UNION ALL SELECT 'Club de los Martes',      @lago,   '2027-06-17 21:00', '2027-06-17 22:15'
  UNION ALL SELECT 'Luna de Cobre',           @bosque, '2027-06-17 22:00', '2027-06-17 23:15'
  UNION ALL SELECT 'Cometa Nueve',            @lago,   '2027-06-17 23:00', '2027-06-18 00:30'
  UNION ALL SELECT 'DJ Persiana',             @carpa,  '2027-06-18 00:45', '2027-06-18 02:15'
  -- viernes 18
  UNION ALL SELECT 'Gato con Prisa',          @lago,   '2027-06-18 19:30', '2027-06-18 20:30'
  UNION ALL SELECT 'Niebla Dulce',            @bosque, '2027-06-18 20:00', '2027-06-18 21:00'
  UNION ALL SELECT 'Doña Centella',           @lago,   '2027-06-18 21:00', '2027-06-18 22:15'
  UNION ALL SELECT 'Selva de Cartón',         @bosque, '2027-06-18 21:45', '2027-06-18 23:00'
  UNION ALL SELECT 'Los Ascensores Lentos',   @lago,   '2027-06-18 23:00', '2027-06-19 00:30'
  UNION ALL SELECT 'Perro Semáforo',          @carpa,  '2027-06-18 23:30', '2027-06-19 00:45'
  UNION ALL SELECT 'Verbena Eléctrica',       @lago,   '2027-06-19 01:00', '2027-06-19 02:15'
  -- sábado 19
  UNION ALL SELECT 'Sofía Ventisca',          @carpa,  '2027-06-19 19:15', '2027-06-19 20:15'
  UNION ALL SELECT 'Los Primos de Vera',      @lago,   '2027-06-19 19:30', '2027-06-19 20:30'
  UNION ALL SELECT 'Radio Azotea',            @bosque, '2027-06-19 20:45', '2027-06-19 22:00'
  UNION ALL SELECT 'Los Paraguas Rotos',      @lago,   '2027-06-19 21:15', '2027-06-19 22:45'
  UNION ALL SELECT 'Nadadora Nocturna',       @bosque, '2027-06-19 22:45', '2027-06-20 00:00'
  UNION ALL SELECT 'La Banda del Autobús 12', @lago,   '2027-06-19 23:30', '2027-06-20 01:00'
  UNION ALL SELECT 'Cumbre Baja',             @carpa,  '2027-06-20 00:30', '2027-06-20 01:45'
  UNION ALL SELECT 'DJ Persiana',             @lago,   '2027-06-20 01:30', '2027-06-20 02:30'
  -- domingo 20
  UNION ALL SELECT 'Marta y el Tejado',       @bosque, '2027-06-20 18:30', '2027-06-20 19:30'
  UNION ALL SELECT 'El Último Buzo',          @lago,   '2027-06-20 20:00', '2027-06-20 21:00'
  UNION ALL SELECT 'Bruma y Sal',             @bosque, '2027-06-20 20:30', '2027-06-20 21:30'
  UNION ALL SELECT 'Tranvía de Medianoche',   @lago,   '2027-06-20 21:45', '2027-06-20 23:15'
) p ON p.nombre = a.nombre;

INSERT INTO solicitud (artista_id, festival_id, mensaje, estado, creada_en) VALUES
  (1, @sol, 'Nos gustaría tocar en el Bosque al anochecer.', 'aceptada', '2026-12-15 17:30'),
  (2, @sol, 'Puedo cerrar el sábado en la Carpa Luna con una sesión de 45 minutos.', 'pendiente', '2026-12-20 12:10');

-- El equipo. Olga organiza; Teo y Nadia trabajan.
INSERT INTO miembro_festival (usuario_id, festival_id, rol) VALUES (2, @sol, 'organizador');
INSERT INTO miembro_festival (usuario_id, festival_id, rol) VALUES (3, @sol, 'trabajador');
SET @teo = LAST_INSERT_ID();
INSERT INTO miembro_festival (usuario_id, festival_id, rol) VALUES (4, @sol, 'trabajador');
SET @nadia = LAST_INSERT_ID();

INSERT INTO turno (miembro_festival_id, zona, inicio, fin) VALUES
  (@teo,   'Montaje',          '2027-06-13 10:00', '2027-06-13 14:00'),   -- el día antes de empezar
  (@teo,   'Entrada',          '2027-06-14 18:00', '2027-06-14 22:00'),
  (@teo,   'Escenario Bosque', '2027-06-17 18:30', '2027-06-17 23:30'),
  (@teo,   'Escenario Lago',   '2027-06-19 20:00', '2027-06-20 02:30'),
  (@nadia, 'Escenario Lago',   '2027-06-15 21:30', '2027-06-16 00:30'),
  (@nadia, 'Carpa Luna',       '2027-06-18 23:00', '2027-06-19 03:00'),
  (@nadia, 'Entrada',          '2027-06-20 17:30', '2027-06-20 22:00');

INSERT INTO favorito_festival (usuario_id, festival_id) VALUES (1, @sol), (3, @sol), (4, @sol), (5, @sol);

-- Lo que han guardado las cuentas de prueba, para que las estadísticas tengan datos antes del festival
INSERT INTO ruta (usuario_id, actuacion_id)
SELECT u.id, a.id
FROM actuacion a
JOIN escenario e ON e.id = a.escenario_id AND e.festival_id = @sol
JOIN artista ar ON ar.id = a.artista_id
JOIN usuario u ON FIND_IN_SET(u.id, CASE ar.nombre
    WHEN 'La Banda del Autobús 12' THEN '1,2,3,4,5,6'
    WHEN 'Los Ascensores Lentos'   THEN '1,3,4,5,6'
    WHEN 'Las Linternas'           THEN '1,3,4,5'
    WHEN 'Luna de Cobre'           THEN '2,3,4,6'
    WHEN 'Cometa Nueve'            THEN '3,4,6'
    WHEN 'Doña Centella'           THEN '1,2,5'
    WHEN 'Tranvía de Medianoche'   THEN '3,5'
    WHEN 'Radio Azotea'            THEN '4,5'
    WHEN 'Perro Semáforo'          THEN '1'
    WHEN 'Nadadora Nocturna'       THEN '6'
    WHEN 'Abril en Obras'          THEN '4'
  END);

COMMIT;
