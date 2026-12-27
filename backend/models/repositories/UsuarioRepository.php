<?php
require_once __DIR__ . '/../../db.php';
require_once __DIR__ . '/../Usuario.php';

class UsuarioRepository {
    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    private function mapRow(array $row): Usuario {
        return new Usuario(
            (int)$row['id'],
            $row['nombre'],
            $row['email'],
            $row['password_hash'],
            $row['rol'],
            (bool)$row['activo'],
            $row['creado_en']
        );
    }

    public function getById(int $id): ?Usuario {
        $stmt = $this->db->prepare('SELECT * FROM usuario WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    public function getByEmail(string $email): ?Usuario {
        $stmt = $this->db->prepare('SELECT * FROM usuario WHERE email = ?');
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    /** @return Usuario[] */
    public function getTodos(): array {
        $result = $this->db->query('SELECT * FROM usuario ORDER BY nombre');
        return array_map($this->mapRow(...), $result->fetch_all(MYSQLI_ASSOC));
    }

    /**
     * Crea la cuenta y devuelve su id, o null si el correo ya existe.
     * Si es un artista, crea también su ficha. Va en una transacción
     * para que no quede una cuenta de artista sin ficha.
     */
    public function crear(string $nombre, string $email, string $password, string $rol): ?int {
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $this->db->begin_transaction();
        try {
            $stmt = $this->db->prepare('INSERT INTO usuario (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)');
            $stmt->bind_param('ssss', $nombre, $email, $hash, $rol);
            $stmt->execute();
            $id = (int)$this->db->insert_id;

            if ($rol === 'artista') {
                $stmt = $this->db->prepare('INSERT INTO artista (usuario_id, nombre) VALUES (?, ?)');
                $stmt->bind_param('is', $id, $nombre);
                $stmt->execute();
            }
            $this->db->commit();
            return $id;
        } catch (mysqli_sql_exception $e) {
            $this->db->rollback();
            // 1062 = valor repetido en un campo UNIQUE
            if ($e->getCode() === 1062) {
                return null;
            }
            throw $e;
        }
    }

    public function cambiarActivo(int $id, bool $activo): void {
        $valor = (int)$activo;
        $stmt = $this->db->prepare('UPDATE usuario SET activo = ? WHERE id = ?');
        $stmt->bind_param('ii', $valor, $id);
        $stmt->execute();
    }
}
