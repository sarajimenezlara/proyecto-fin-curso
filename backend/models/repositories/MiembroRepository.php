<?php
require_once __DIR__ . '/../../db.php';

/** Roles por festival: quién es organizador o trabajador, y de cuál. */
class MiembroRepository {
    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    /** Festivales en los que participa un usuario y con qué rol. Si los organiza, también cuántas solicitudes le esperan. */
    public function getParticipaciones(int $usuarioId): array {
        $stmt = $this->db->prepare(
            "SELECT f.id AS festival_id, f.nombre AS festival, f.estado, m.rol,
                (SELECT COUNT(*) FROM solicitud s
                 WHERE s.festival_id = f.id AND s.estado = 'pendiente' AND m.rol = 'organizador') AS solicitudes_pendientes
             FROM miembro_festival m
             JOIN festival f ON f.id = m.festival_id
             WHERE m.usuario_id = ?
             ORDER BY f.fecha_inicio DESC"
        );
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }

    /** Rol de un usuario en un festival, o null si no participa. */
    public function getRol(int $usuarioId, int $festivalId): ?string {
        $stmt = $this->db->prepare('SELECT rol FROM miembro_festival WHERE usuario_id = ? AND festival_id = ?');
        $stmt->bind_param('ii', $usuarioId, $festivalId);
        $stmt->execute();
        return $stmt->get_result()->fetch_assoc()['rol'] ?? null;
    }
}
