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

    /** Una participación: ['id', 'usuario_id', 'festival_id', 'rol'], o null si no existe. */
    public function getById(int $id): ?array {
        $stmt = $this->db->prepare('SELECT id, usuario_id, festival_id, rol FROM miembro_festival WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        return $stmt->get_result()->fetch_assoc();
    }

    /** Las personas que trabajan en un festival. */
    public function getTrabajadores(int $festivalId): array {
        $stmt = $this->db->prepare(
            "SELECT m.id, u.nombre, u.email
             FROM miembro_festival m
             JOIN usuario u ON u.id = m.usuario_id
             WHERE m.festival_id = ? AND m.rol = 'trabajador'
             ORDER BY u.nombre"
        );
        $stmt->bind_param('i', $festivalId);
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }

    /** Devuelve false si esa persona ya estaba en el festival, con el rol que sea. */
    public function crearTrabajador(int $usuarioId, int $festivalId): bool {
        $stmt = $this->db->prepare("INSERT INTO miembro_festival (usuario_id, festival_id, rol) VALUES (?, ?, 'trabajador')");
        $stmt->bind_param('ii', $usuarioId, $festivalId);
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

    /** Sus turnos se borran con él (ON DELETE CASCADE). */
    public function borrar(int $id): void {
        $stmt = $this->db->prepare('DELETE FROM miembro_festival WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
    }
}
