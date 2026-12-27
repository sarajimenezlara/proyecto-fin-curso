-- Plataforma de gestión de festivales y eventos musicales
-- Crea la base de datos y sus 15 tablas (MariaDB).
-- No borra nada: si las tablas ya existen, se para con un error.

CREATE DATABASE IF NOT EXISTS festivales
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE festivales;

-- Cuentas de la plataforma. "rol" es el rol general;
-- organizador y trabajador se guardan por festival en miembro_festival.
CREATE TABLE usuario (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,              -- password_hash() de PHP, nunca la contraseña
  rol           ENUM('usuario','artista','admin') NOT NULL DEFAULT 'usuario',
  activo        BOOLEAN NOT NULL DEFAULT TRUE,      -- FALSE = cuenta bloqueada por el administrador
  creado_en     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE festival (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(150) NOT NULL,
  descripcion  TEXT NULL,
  lugar        VARCHAR(150) NOT NULL,
  tipo_musica  VARCHAR(60)  NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin    DATE NOT NULL,
  estado       ENUM('borrador','publicado') NOT NULL DEFAULT 'borrador',
  CONSTRAINT chk_festival_fechas CHECK (fecha_fin >= fecha_inicio)
) ENGINE=InnoDB;

-- Quién participa en cada festival y con qué rol (uno por persona y festival).
CREATE TABLE miembro_festival (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id  INT UNSIGNED NOT NULL,
  festival_id INT UNSIGNED NOT NULL,
  rol         ENUM('organizador','trabajador') NOT NULL,
  CONSTRAINT uq_miembro UNIQUE (usuario_id, festival_id),
  CONSTRAINT fk_miembro_usuario  FOREIGN KEY (usuario_id)  REFERENCES usuario(id)  ON DELETE CASCADE,
  CONSTRAINT fk_miembro_festival FOREIGN KEY (festival_id) REFERENCES festival(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Si hora_cierre es menor que hora_apertura, el escenario cierra de madrugada.
CREATE TABLE escenario (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  festival_id   INT UNSIGNED NOT NULL,
  nombre        VARCHAR(100) NOT NULL,
  aforo         INT UNSIGNED NOT NULL,
  hora_apertura TIME NOT NULL,
  hora_cierre   TIME NOT NULL,
  CONSTRAINT uq_escenario UNIQUE (festival_id, nombre),
  CONSTRAINT chk_escenario_aforo CHECK (aforo > 0),
  CONSTRAINT fk_escenario_festival FOREIGN KEY (festival_id) REFERENCES festival(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- usuario_id es la cuenta del artista. Es NULL si lo ha añadido un organizador:
-- entonces creado_por dice quién fue, que es quien puede cambiar la ficha.
CREATE TABLE artista (
  id                   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id           INT UNSIGNED NULL UNIQUE,
  creado_por           INT UNSIGNED NULL,
  nombre               VARCHAR(120) NOT NULL,
  descripcion          TEXT NULL,
  necesidades_tecnicas TEXT NULL,
  minutos_montaje      INT UNSIGNED NOT NULL DEFAULT 15,
  CONSTRAINT fk_artista_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE SET NULL,
  CONSTRAINT fk_artista_creador FOREIGN KEY (creado_por) REFERENCES usuario(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE genero (
  id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE artista_genero (
  artista_id INT UNSIGNED NOT NULL,
  genero_id  INT UNSIGNED NOT NULL,
  PRIMARY KEY (artista_id, genero_id),
  CONSTRAINT fk_ag_artista FOREIGN KEY (artista_id) REFERENCES artista(id) ON DELETE CASCADE,
  CONSTRAINT fk_ag_genero  FOREIGN KEY (genero_id)  REFERENCES genero(id)
) ENGINE=InnoDB;

-- Fecha y hora completas para que los conciertos puedan pasar de medianoche.
-- Los solapes los comprueba PHP: aquí se permiten para poder avisar al organizador.
CREATE TABLE actuacion (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  artista_id   INT UNSIGNED NOT NULL,
  escenario_id INT UNSIGNED NOT NULL,
  inicio       DATETIME NOT NULL,
  fin          DATETIME NOT NULL,
  CONSTRAINT chk_actuacion_horas CHECK (fin > inicio),
  INDEX idx_actuacion_escenario (escenario_id, inicio),
  INDEX idx_actuacion_artista (artista_id, inicio),
  CONSTRAINT fk_actuacion_artista   FOREIGN KEY (artista_id)   REFERENCES artista(id),
  CONSTRAINT fk_actuacion_escenario FOREIGN KEY (escenario_id) REFERENCES escenario(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Un artista solo puede tener una solicitud por festival.
CREATE TABLE solicitud (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  artista_id  INT UNSIGNED NOT NULL,
  festival_id INT UNSIGNED NOT NULL,
  mensaje     TEXT NULL,
  estado      ENUM('pendiente','aceptada','rechazada') NOT NULL DEFAULT 'pendiente',
  creada_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_solicitud UNIQUE (artista_id, festival_id),
  CONSTRAINT fk_solicitud_artista  FOREIGN KEY (artista_id)  REFERENCES artista(id)  ON DELETE CASCADE,
  CONSTRAINT fk_solicitud_festival FOREIGN KEY (festival_id) REFERENCES festival(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE turno (
  id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  miembro_festival_id INT UNSIGNED NOT NULL,
  zona                VARCHAR(100) NOT NULL,
  inicio              DATETIME NOT NULL,
  fin                 DATETIME NOT NULL,
  CONSTRAINT chk_turno_horas CHECK (fin > inicio),
  INDEX idx_turno_miembro (miembro_festival_id, inicio),
  CONSTRAINT fk_turno_miembro FOREIGN KEY (miembro_festival_id) REFERENCES miembro_festival(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Las actuaciones que cada persona quiere ver («Mi ruta»).
CREATE TABLE ruta (
  usuario_id   INT UNSIGNED NOT NULL,
  actuacion_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (usuario_id, actuacion_id),
  CONSTRAINT fk_ruta_usuario   FOREIGN KEY (usuario_id)   REFERENCES usuario(id)   ON DELETE CASCADE,
  CONSTRAINT fk_ruta_actuacion FOREIGN KEY (actuacion_id) REFERENCES actuacion(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE favorito_festival (
  usuario_id  INT UNSIGNED NOT NULL,
  festival_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (usuario_id, festival_id),
  CONSTRAINT fk_ff_usuario  FOREIGN KEY (usuario_id)  REFERENCES usuario(id)  ON DELETE CASCADE,
  CONSTRAINT fk_ff_festival FOREIGN KEY (festival_id) REFERENCES festival(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE favorito_artista (
  usuario_id INT UNSIGNED NOT NULL,
  artista_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (usuario_id, artista_id),
  CONSTRAINT fk_fa_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
  CONSTRAINT fk_fa_artista FOREIGN KEY (artista_id) REFERENCES artista(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Cuánta gente hay en un escenario a una hora y quién lo apuntó.
CREATE TABLE registro_aforo (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  escenario_id  INT UNSIGNED NOT NULL,
  usuario_id    INT UNSIGNED NOT NULL,
  personas      INT UNSIGNED NOT NULL,
  registrado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_registro_escenario (escenario_id, registrado_en),
  CONSTRAINT fk_registro_escenario FOREIGN KEY (escenario_id) REFERENCES escenario(id) ON DELETE CASCADE,
  CONSTRAINT fk_registro_usuario   FOREIGN KEY (usuario_id)   REFERENCES usuario(id)
) ENGINE=InnoDB;

-- Cuántas veces ha usado la IA cada persona cada día, para poner un límite.
CREATE TABLE uso_ia (
  usuario_id INT UNSIGNED NOT NULL,
  dia        DATE NOT NULL,
  usos       INT UNSIGNED NOT NULL,
  PRIMARY KEY (usuario_id, dia),
  CONSTRAINT fk_uso_ia_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
) ENGINE=InnoDB;
