<?php
require_once __DIR__ . '/../../db.php';

/** Cuántas veces usa la IA cada persona al día, para que nadie gaste los usos de todos. */
class UsoIARepository {
    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    /** Apunta un uso más y devuelve cuántos lleva hoy. */
    public function sumar(int $usuarioId): int {
        // Sumar en la propia consulta evita perder usos si llegan dos peticiones a la vez
        $stmt = $this->db->prepare(
            'INSERT INTO uso_ia (usuario_id, dia, usos) VALUES (?, CURDATE(), 1)
             ON DUPLICATE KEY UPDATE usos = usos + 1'
        );
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();

        $stmt = $this->db->prepare('SELECT usos FROM uso_ia WHERE usuario_id = ? AND dia = CURDATE()');
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        return $stmt->get_result()->fetch_assoc()['usos'];
    }
}
