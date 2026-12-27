<?php
require_once __DIR__ . '/../../db.php';
require_once __DIR__ . '/../Turno.php';

class TurnoRepository {
    private const SELECT = 'SELECT t.*, m.festival_id, f.nombre AS festival
        FROM turno t
        JOIN miembro_festival m ON m.id = t.miembro_festival_id
        JOIN festival f ON f.id = m.festival_id';

    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    private function mapRow(array $row): Turno {
        return new Turno(
            (int)$row['id'],
            (int)$row['miembro_festival_id'],
            (int)$row['festival_id'],
            $row['festival'],
            $row['zona'],
            // Sin los segundos: 2027-10-15 22:30
            substr($row['inicio'], 0, 16),
            substr($row['fin'], 0, 16)
        );
    }

    /** @return Turno[] */
    public function getByFestival(int $festivalId): array {
        $stmt = $this->db->prepare(self::SELECT . ' WHERE m.festival_id = ? ORDER BY t.inicio');
        $stmt->bind_param('i', $festivalId);
        $stmt->execute();
        return array_map($this->mapRow(...), $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }

    /** Los de una persona en todos sus festivales. @return Turno[] */
    public function getByUsuario(int $usuarioId): array {
        $stmt = $this->db->prepare(self::SELECT . ' WHERE m.usuario_id = ? ORDER BY t.inicio');
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        return array_map($this->mapRow(...), $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }

    public function getById(int $id): ?Turno {
        $stmt = $this->db->prepare(self::SELECT . ' WHERE t.id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    /**
     * Crea el turno (id null) o cambia el que ya existe, si esa persona está libre.
     * Devuelve el id guardado, o el turno con el que choca.
     *
     * FOR UPDATE hace esperar a otra petición sobre la misma persona. Sin eso, dos
     * organizadores podrían darle a la vez dos turnos que chocan sin que nadie lo viera.
     */
    public function guardarSiEstaLibre(?int $id, int $usuarioId, array $datos): int|Turno {
        $this->db->begin_transaction();
        try {
            $stmt = $this->db->prepare('SELECT id FROM usuario WHERE id = ? FOR UPDATE');
            $stmt->bind_param('i', $usuarioId);
            $stmt->execute();
            $stmt->get_result();

            $choque = $this->getSolapado($usuarioId, $datos['inicio'], $datos['fin'], $id ?? 0);
            if ($choque) {
                $this->db->rollback();
                return $choque;
            }
            if ($id === null) {
                $stmt = $this->db->prepare('INSERT INTO turno (miembro_festival_id, zona, inicio, fin) VALUES (?, ?, ?, ?)');
                $stmt->bind_param('isss', $datos['miembro_id'], $datos['zona'], $datos['inicio'], $datos['fin']);
                $stmt->execute();
                $id = (int)$this->db->insert_id;
            } else {
                $stmt = $this->db->prepare('UPDATE turno SET miembro_festival_id = ?, zona = ?, inicio = ?, fin = ? WHERE id = ?');
                $stmt->bind_param('isssi', $datos['miembro_id'], $datos['zona'], $datos['inicio'], $datos['fin'], $id);
                $stmt->execute();
            }
            $this->db->commit();
            return $id;
        } catch (Throwable $e) {
            $this->db->rollback();
            throw $e;
        }
    }

    /** Turno de esa persona, en cualquier festival, que coincide con esas horas. */
    private function getSolapado(int $usuarioId, string $inicio, string $fin, int $exceptoId): ?Turno {
        $stmt = $this->db->prepare(self::SELECT . '
            WHERE m.usuario_id = ? AND t.inicio < ? AND t.fin > ? AND t.id <> ?
            ORDER BY t.inicio LIMIT 1');
        $stmt->bind_param('issi', $usuarioId, $fin, $inicio, $exceptoId);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    public function borrar(int $id): void {
        $stmt = $this->db->prepare('DELETE FROM turno WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
    }
}
