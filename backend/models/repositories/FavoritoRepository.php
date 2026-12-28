<?php
require_once __DIR__ . '/../../db.php';

/** Festivales y artistas favoritos de cada persona. */
class FavoritoRepository {
    // Los dos tipos funcionan igual y solo cambia la tabla. Un nombre de tabla no se
    // puede pasar con un ?, así que sale siempre de aquí y nunca de la petición.
    private const TABLAS = [
        'festival' => ['favorito_festival', 'festival_id'],
        'artista' => ['favorito_artista', 'artista_id'],
    ];

    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    public static function existeTipo(string $tipo): bool {
        return isset(self::TABLAS[$tipo]);
    }

    /** @return int[] */
    public function getIds(string $tipo, int $usuarioId): array {
        [$tabla, $campo] = self::TABLAS[$tipo];
        $stmt = $this->db->prepare("SELECT $campo FROM $tabla WHERE usuario_id = ?");
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        return array_column($stmt->get_result()->fetch_all(MYSQLI_ASSOC), $campo);
    }

    /** Cuánta gente ha marcado un festival o un artista. */
    public function contar(string $tipo, int $id): int {
        [$tabla, $campo] = self::TABLAS[$tipo];
        $stmt = $this->db->prepare("SELECT COUNT(*) AS personas FROM $tabla WHERE $campo = ?");
        $stmt->bind_param('i', $id);
        $stmt->execute();
        return (int)$stmt->get_result()->fetch_assoc()['personas'];
    }

    /** Si ya era favorito no pasa nada: se queda como estaba. */
    public function guardar(string $tipo, int $usuarioId, int $id): void {
        [$tabla, $campo] = self::TABLAS[$tipo];
        $stmt = $this->db->prepare(
            "INSERT INTO $tabla (usuario_id, $campo) VALUES (?, ?) ON DUPLICATE KEY UPDATE $campo = $campo"
        );
        $stmt->bind_param('ii', $usuarioId, $id);
        $stmt->execute();
    }

    public function borrar(string $tipo, int $usuarioId, int $id): void {
        [$tabla, $campo] = self::TABLAS[$tipo];
        $stmt = $this->db->prepare("DELETE FROM $tabla WHERE usuario_id = ? AND $campo = ?");
        $stmt->bind_param('ii', $usuarioId, $id);
        $stmt->execute();
    }
}
