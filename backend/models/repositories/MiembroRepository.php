<?php
require_once __DIR__ . '/../../db.php';

/** Roles por festival: quién es organizador o trabajador, y de cuál. */
class MiembroRepository {
    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    /** Festivales en los que participa un usuario y con qué rol. */
    public function getParticipaciones(int $usuarioId): array {
        $stmt = $this->db->prepare(
            'SELECT f.id AS festival_id, f.nombre AS festival, m.rol
             FROM miembro_festival m
             JOIN festival f ON f.id = m.festival_id
             WHERE m.usuario_id = ?
             ORDER BY f.fecha_inicio DESC'
        );
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }
}
