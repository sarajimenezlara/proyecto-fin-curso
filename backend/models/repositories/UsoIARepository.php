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
        // Suma y devuelve el resultado en la misma consulta: si llegan varias
        // peticiones a la vez, cada una recibe su propio número
        $stmt = $this->db->prepare(
            'INSERT INTO uso_ia (usuario_id, dia, usos) VALUES (?, CURDATE(), 1)
             ON DUPLICATE KEY UPDATE usos = LAST_INSERT_ID(usos + 1)'
        );
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        return (int)$this->db->insert_id ?: 1; // 0 si es el primero del día
    }
}
