<?php
require_once __DIR__ . '/../../db.php';
require_once __DIR__ . '/../Festival.php';

class FestivalRepository {
    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    private function mapRow(array $row): Festival {
        return new Festival(
            (int)$row['id'],
            $row['nombre'],
            $row['descripcion'] ?? '',
            $row['lugar'],
            $row['tipo_musica'],
            $row['fecha_inicio'],
            $row['fecha_fin'],
            $row['estado']
        );
    }

    /** Los que ve cualquiera: primero los próximos y luego los que ya han pasado. @return Festival[] */
    public function getPublicados(): array {
        $result = $this->db->query(
            "SELECT * FROM festival WHERE estado = 'publicado'
             ORDER BY fecha_fin < CURDATE(), ABS(DATEDIFF(fecha_inicio, CURDATE()))"
        );
        return array_map($this->mapRow(...), $result->fetch_all(MYSQLI_ASSOC));
    }

    public function getById(int $id): ?Festival {
        $stmt = $this->db->prepare('SELECT * FROM festival WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    /**
     * Crea el festival en borrador y pone a quien lo crea como organizador.
     * Va en una transacción para que no quede un festival sin organizador.
     */
    public function crear(array $datos, int $usuarioId): int {
        $this->db->begin_transaction();
        try {
            $stmt = $this->db->prepare(
                'INSERT INTO festival (nombre, descripcion, lugar, tipo_musica, fecha_inicio, fecha_fin)
                 VALUES (?, ?, ?, ?, ?, ?)'
            );
            $stmt->bind_param('ssssss', $datos['nombre'], $datos['descripcion'], $datos['lugar'],
                $datos['tipo_musica'], $datos['fecha_inicio'], $datos['fecha_fin']);
            $stmt->execute();
            $id = (int)$this->db->insert_id;

            $stmt = $this->db->prepare("INSERT INTO miembro_festival (usuario_id, festival_id, rol) VALUES (?, ?, 'organizador')");
            $stmt->bind_param('ii', $usuarioId, $id);
            $stmt->execute();

            $this->db->commit();
            return $id;
        } catch (Throwable $e) {
            $this->db->rollback();
            throw $e;
        }
    }

    public function actualizar(int $id, array $datos): void {
        $stmt = $this->db->prepare(
            'UPDATE festival
             SET nombre = ?, descripcion = ?, lugar = ?, tipo_musica = ?, fecha_inicio = ?, fecha_fin = ?
             WHERE id = ?'
        );
        $stmt->bind_param('ssssssi', $datos['nombre'], $datos['descripcion'], $datos['lugar'],
            $datos['tipo_musica'], $datos['fecha_inicio'], $datos['fecha_fin'], $id);
        $stmt->execute();
    }

    public function cambiarEstado(int $id, string $estado): void {
        $stmt = $this->db->prepare('UPDATE festival SET estado = ? WHERE id = ?');
        $stmt->bind_param('si', $estado, $id);
        $stmt->execute();
    }

    /** Sus escenarios, actuaciones y turnos se borran con él (ON DELETE CASCADE). */
    public function borrar(int $id): void {
        $stmt = $this->db->prepare('DELETE FROM festival WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
    }
}
