<?php
require_once __DIR__ . '/../../db.php';
require_once __DIR__ . '/../RegistroAforo.php';

class AforoRepository {
    private const SELECT = 'SELECT r.*, e.festival_id, u.nombre AS usuario
        FROM registro_aforo r
        JOIN escenario e ON e.id = r.escenario_id
        JOIN usuario u ON u.id = r.usuario_id';

    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    private function mapRow(array $row): RegistroAforo {
        return new RegistroAforo(
            (int)$row['id'],
            (int)$row['festival_id'],
            (int)$row['escenario_id'],
            (int)$row['usuario_id'],
            $row['usuario'],
            (int)$row['personas'],
            // Sin los segundos: 2027-10-15 22:30
            substr($row['registrado_en'], 0, 16)
        );
    }

    /** Del más antiguo al más nuevo. @return RegistroAforo[] */
    public function getByFestival(int $festivalId): array {
        $stmt = $this->db->prepare(self::SELECT . ' WHERE e.festival_id = ? ORDER BY r.registrado_en, r.id');
        $stmt->bind_param('i', $festivalId);
        $stmt->execute();
        return array_map($this->mapRow(...), $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }

    public function getById(int $id): ?RegistroAforo {
        $stmt = $this->db->prepare(self::SELECT . ' WHERE r.id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    public function crear(int $escenarioId, int $usuarioId, int $personas, string $momento): int {
        $stmt = $this->db->prepare('INSERT INTO registro_aforo (escenario_id, usuario_id, personas, registrado_en) VALUES (?, ?, ?, ?)');
        $stmt->bind_param('iiis', $escenarioId, $usuarioId, $personas, $momento);
        $stmt->execute();
        return (int)$this->db->insert_id;
    }

    public function borrar(int $id): void {
        $stmt = $this->db->prepare('DELETE FROM registro_aforo WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
    }

    /** Si hay algo apuntado en un escenario. */
    public function tieneRegistros(int $escenarioId): bool {
        $stmt = $this->db->prepare('SELECT 1 FROM registro_aforo WHERE escenario_id = ? LIMIT 1');
        $stmt->bind_param('i', $escenarioId);
        $stmt->execute();
        return $stmt->get_result()->num_rows > 0;
    }

    /** Si algo de lo apuntado quedaría fuera al cambiar las fechas del festival. */
    public function hayFueraDeFechas(int $festivalId, string $fechaInicio, string $fechaFin): bool {
        return array_any(
            $this->getByFestival($festivalId),
            fn(RegistroAforo $r) => $r->getDia() < $fechaInicio || $r->getDia() > $fechaFin
        );
    }
}
