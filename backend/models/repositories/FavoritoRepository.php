<?php
require_once __DIR__ . '/../../db.php';

/** Actuaciones que cada persona quiere ver. */
class FavoritoRepository {
    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    /** Ids de las actuaciones que ha guardado una persona. @return int[] */
    public function getIds(int $usuarioId): array {
        $stmt = $this->db->prepare('SELECT actuacion_id FROM favorito WHERE usuario_id = ?');
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        return array_column($stmt->get_result()->fetch_all(MYSQLI_ASSOC), 'actuacion_id');
    }

    /** Si ya estaba guardada no pasa nada: se queda como estaba. */
    public function guardar(int $usuarioId, int $actuacionId): void {
        $stmt = $this->db->prepare(
            'INSERT INTO favorito (usuario_id, actuacion_id) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE actuacion_id = actuacion_id'
        );
        $stmt->bind_param('ii', $usuarioId, $actuacionId);
        $stmt->execute();
    }

    public function borrar(int $usuarioId, int $actuacionId): void {
        $stmt = $this->db->prepare('DELETE FROM favorito WHERE usuario_id = ? AND actuacion_id = ?');
        $stmt->bind_param('ii', $usuarioId, $actuacionId);
        $stmt->execute();
    }
}
