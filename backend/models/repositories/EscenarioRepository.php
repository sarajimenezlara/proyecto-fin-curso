<?php
require_once __DIR__ . '/../../db.php';
require_once __DIR__ . '/../Escenario.php';

class EscenarioRepository {
    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    private function mapRow(array $row): Escenario {
        return new Escenario(
            (int)$row['id'],
            (int)$row['festival_id'],
            $row['nombre'],
            (int)$row['aforo'],
            $row['hora_apertura'],
            $row['hora_cierre']
        );
    }

    /** @return Escenario[] */
    public function getByFestival(int $festivalId): array {
        $stmt = $this->db->prepare('SELECT * FROM escenario WHERE festival_id = ? ORDER BY aforo DESC, nombre');
        $stmt->bind_param('i', $festivalId);
        $stmt->execute();
        return array_map($this->mapRow(...), $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }

    public function getById(int $id): ?Escenario {
        $stmt = $this->db->prepare('SELECT * FROM escenario WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    /** Devuelve el id, o null si el festival ya tiene un escenario con ese nombre. */
    public function crear(int $festivalId, array $datos): ?int {
        $stmt = $this->db->prepare(
            'INSERT INTO escenario (festival_id, nombre, aforo, hora_apertura, hora_cierre) VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->bind_param('isiss', $festivalId, $datos['nombre'], $datos['aforo'],
            $datos['hora_apertura'], $datos['hora_cierre']);
        return $this->ejecutarSinRepetir($stmt) ? (int)$this->db->insert_id : null;
    }

    /** Devuelve false si el festival ya tiene otro escenario con ese nombre. */
    public function actualizar(int $id, array $datos): bool {
        $stmt = $this->db->prepare(
            'UPDATE escenario SET nombre = ?, aforo = ?, hora_apertura = ?, hora_cierre = ? WHERE id = ?'
        );
        $stmt->bind_param('sissi', $datos['nombre'], $datos['aforo'],
            $datos['hora_apertura'], $datos['hora_cierre'], $id);
        return $this->ejecutarSinRepetir($stmt);
    }

    public function tieneActuaciones(int $id): bool {
        $stmt = $this->db->prepare('SELECT 1 FROM actuacion WHERE escenario_id = ? LIMIT 1');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        return $stmt->get_result()->num_rows > 0;
    }

    public function borrar(int $id): void {
        $stmt = $this->db->prepare('DELETE FROM escenario WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
    }

    private function ejecutarSinRepetir(mysqli_stmt $stmt): bool {
        try {
            return $stmt->execute();
        } catch (mysqli_sql_exception $e) {
            // 1062 = valor repetido en un campo UNIQUE
            if ($e->getCode() === 1062) {
                return false;
            }
            throw $e;
        }
    }
}
