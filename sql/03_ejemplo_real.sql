-- Dos festivales reales, para ver la web con datos de verdad.
-- Es opcional: si no los quieres, borra este archivo antes de crear la base de datos.
--
-- De verdad (consultado el 27-12-2026):
--   Actual 2027: artistas, recintos, días y horas de inicio, de https://actualfestival.com/programa/
--     (solo una parte del programa).
--   SanSan 2027: fechas y lugar. Su horario todavía no se ha publicado.
--   Aforos del Palacio de los Deportes, Riojaforum y Sala Fundición, según portales de entradas y Wikipedia.
-- Aproximado, porque no está publicado:
--   Las horas de fin, los horarios de apertura, el tiempo de montaje y el aforo del Círculo Logroñés.
-- Estos artistas no tienen cuenta aquí, y los organizadores de prueba no tienen relación con los festivales.

SET NAMES utf8mb4;
USE festivales;
START TRANSACTION;

INSERT INTO genero (nombre) VALUES ('Flamenco');

INSERT INTO festival (nombre, descripcion, lugar, tipo_musica, fecha_inicio, fecha_fin, estado) VALUES
  ('Actual 2027', 'Festival con el que Logroño empieza el año. Ejemplo hecho con parte del programa oficial (actualfestival.com). Las horas de fin son aproximadas.',
   'Logroño, varios recintos', 'Indie, rock y pop', '2027-01-02', '2027-01-06', 'publicado');
SET @actual = LAST_INSERT_ID();

INSERT INTO festival (nombre, descripcion, lugar, tipo_musica, fecha_inicio, fecha_fin, estado) VALUES
  ('SanSan Festival 2027', 'Ejemplo de un festival real que todavía no ha publicado su horario.',
   'Benicàssim, Castellón', 'Indie', '2027-03-25', '2027-03-27', 'publicado');
SET @sansan = LAST_INSERT_ID();

INSERT INTO miembro_festival (usuario_id, festival_id, rol) VALUES
  (2, @actual, 'organizador'), (2, @sansan, 'organizador');

INSERT INTO escenario (festival_id, nombre, aforo, hora_apertura, hora_cierre) VALUES (@actual, 'Escenario UNIR', 3809, '20:30', '03:00');
SET @unir = LAST_INSERT_ID();   -- en el Palacio de los Deportes de La Rioja
INSERT INTO escenario (festival_id, nombre, aforo, hora_apertura, hora_cierre) VALUES (@actual, 'Riojaforum', 1223, '20:00', '23:00');
SET @riojaforum = LAST_INSERT_ID();
INSERT INTO escenario (festival_id, nombre, aforo, hora_apertura, hora_cierre) VALUES (@actual, 'Círculo Logroñés', 150, '16:30', '19:00');
SET @circulo = LAST_INSERT_ID();
INSERT INTO escenario (festival_id, nombre, aforo, hora_apertura, hora_cierre) VALUES (@actual, 'Sala Fundición', 200, '19:00', '00:30');
SET @fundicion = LAST_INSERT_ID();

INSERT INTO artista (creado_por, nombre, descripcion) VALUES
  (2, 'Chicarela',         'Banda navarra, ganadora de la Guerra de Bandas de Actual 2026.'),
  (2, 'Iván Ferreiro',     'Gira «Hoy x Ayer», por sus 35 años de trayectoria.'),
  (2, 'Xoel López',        'Indie, pop y folk con influencias latinoamericanas.'),
  (2, 'Modelo',            'Dúo zaragozano de pop, electrónica e indie.'),
  (2, 'Ciclonautas',       'Banda hispanoargentina de rock.'),
  (2, 'La Plazuela',       'Dúo granadino de flamenco, funk, pop y electrónica.'),
  (2, 'Los Delinqüentes',  'Vuelven para celebrar los 25 años de su primer disco.'),
  (2, 'Kiko Veneno',       'Con la Banda del Retumbe.'),
  (2, 'Begut',             NULL),
  (2, 'Guille Galván',     NULL),
  (2, 'María Rodés',       'En trío acústico.'),
  (2, 'Los Coronas',       NULL),
  (2, 'Kamikaze Helmets',  NULL);

INSERT INTO artista_genero (artista_id, genero_id)
SELECT a.id, g.id
FROM artista a
JOIN genero g ON FIND_IN_SET(g.nombre, CASE a.nombre
    WHEN 'Chicarela'        THEN 'Rock'
    WHEN 'Iván Ferreiro'    THEN 'Indie,Rock'
    WHEN 'Xoel López'       THEN 'Indie,Pop,Folk'
    WHEN 'Modelo'           THEN 'Pop,Electrónica,Indie'
    WHEN 'Ciclonautas'      THEN 'Rock'
    WHEN 'La Plazuela'      THEN 'Flamenco,Pop,Electrónica'
    WHEN 'Los Delinqüentes' THEN 'Flamenco,Rock'
    WHEN 'Kiko Veneno'      THEN 'Flamenco,Pop,Rock'
    WHEN 'Guille Galván'    THEN 'Indie'
    WHEN 'Los Coronas'      THEN 'Rock'
  END)
WHERE a.creado_por = 2;

INSERT INTO actuacion (artista_id, escenario_id, inicio, fin)
SELECT a.id, p.escenario_id, p.inicio, p.fin
FROM artista a
JOIN (
  SELECT 'Begut' AS nombre, @circulo AS escenario_id, '2027-01-02 17:00' AS inicio, '2027-01-02 18:15' AS fin
  UNION ALL SELECT 'Chicarela',        @unir,       '2027-01-02 21:00', '2027-01-02 21:45'
  UNION ALL SELECT 'Iván Ferreiro',    @unir,       '2027-01-02 22:00', '2027-01-02 23:30'
  UNION ALL SELECT 'Xoel López',       @unir,       '2027-01-02 23:55', '2027-01-03 01:10'
  UNION ALL SELECT 'Modelo',           @unir,       '2027-01-03 01:30', '2027-01-03 02:30'
  UNION ALL SELECT 'Guille Galván',    @circulo,    '2027-01-03 17:00', '2027-01-03 18:15'
  UNION ALL SELECT 'Ciclonautas',      @unir,       '2027-01-03 21:00', '2027-01-03 21:50'
  UNION ALL SELECT 'La Plazuela',      @unir,       '2027-01-03 22:10', '2027-01-03 23:25'
  UNION ALL SELECT 'Los Delinqüentes', @unir,       '2027-01-03 23:50', '2027-01-04 01:15'
  UNION ALL SELECT 'María Rodés',      @circulo,    '2027-01-04 17:00', '2027-01-04 18:15'
  UNION ALL SELECT 'Kiko Veneno',      @riojaforum, '2027-01-04 20:30', '2027-01-04 22:00'
  UNION ALL SELECT 'Los Coronas',      @fundicion,  '2027-01-05 22:00', '2027-01-05 23:30'
  UNION ALL SELECT 'Kamikaze Helmets', @fundicion,  '2027-01-06 20:00', '2027-01-06 21:00'
) p ON p.nombre = a.nombre
WHERE a.creado_por = 2;

-- Solicitudes inventadas, de los dos artistas de prueba que sí tienen cuenta
INSERT INTO solicitud (artista_id, festival_id, mensaje, estado, creada_en) VALUES
  (1, @sansan, 'Tenemos un directo de 45 minutos y podemos tocar cualquiera de los tres días.', 'pendiente', '2026-12-26 11:20'),
  (2, @sansan, 'Puedo cerrar la noche con una sesión de dos horas.', 'pendiente', '2026-12-27 09:05');

COMMIT;
