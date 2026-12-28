<?php
require_once __DIR__ . '/../../db.php';

/** La ruta de cada persona: las actuaciones que quiere ver. */
class RutaRepository {
    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    /** Ids de las actuaciones que ha guardado una persona. @return int[] */
    public function getIds(int $usuarioId): array {
        $stmt = $this->db->prepare('SELECT actuacion_id FROM ruta WHERE usuario_id = ?');
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        return array_column($stmt->get_result()->fetch_all(MYSQLI_ASSOC), 'actuacion_id');
    }

    /** Cuánta gente ha guardado cada actuación de un festival. @return array<int, int> por id de actuación */
    public function contarPorActuacion(int $festivalId): array {
        $stmt = $this->db->prepare(
            'SELECT r.actuacion_id, COUNT(*) AS personas FROM ruta r
             JOIN actuacion a ON a.id = r.actuacion_id
             JOIN escenario e ON e.id = a.escenario_id
             WHERE e.festival_id = ? GROUP BY r.actuacion_id'
        );
        $stmt->bind_param('i', $festivalId);
        $stmt->execute();
        return array_column($stmt->get_result()->fetch_all(MYSQLI_ASSOC), 'personas', 'actuacion_id');
    }

    /** Cuántas personas han guardado al menos una actuación de un festival. */
    public function contarPersonas(int $festivalId): int {
        $stmt = $this->db->prepare(
            'SELECT COUNT(DISTINCT r.usuario_id) AS personas FROM ruta r
             JOIN actuacion a ON a.id = r.actuacion_id
             JOIN escenario e ON e.id = a.escenario_id
             WHERE e.festival_id = ?'
        );
        $stmt->bind_param('i', $festivalId);
        $stmt->execute();
        return (int)$stmt->get_result()->fetch_assoc()['personas'];
    }

    /** Si ya estaba guardada no pasa nada: se queda como estaba. */
    public function guardar(int $usuarioId, int $actuacionId): void {
        $stmt = $this->db->prepare(
            'INSERT INTO ruta (usuario_id, actuacion_id) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE actuacion_id = actuacion_id'
        );
        $stmt->bind_param('ii', $usuarioId, $actuacionId);
        $stmt->execute();
    }

    public function borrar(int $usuarioId, int $actuacionId): void {
        $stmt = $this->db->prepare('DELETE FROM ruta WHERE usuario_id = ? AND actuacion_id = ?');
        $stmt->bind_param('ii', $usuarioId, $actuacionId);
        $stmt->execute();
    }
}
