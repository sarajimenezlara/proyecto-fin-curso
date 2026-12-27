<?php
require_once __DIR__ . '/../../db.php';
require_once __DIR__ . '/../Solicitud.php';

class SolicitudRepository {
    private const SELECT = 'SELECT s.*, f.nombre AS festival, f.estado AS estado_festival
        FROM solicitud s
        JOIN festival f ON f.id = s.festival_id';

    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    private function mapRow(array $row): Solicitud {
        return new Solicitud(
            (int)$row['id'],
            (int)$row['artista_id'],
            (int)$row['festival_id'],
            $row['festival'],
            $row['estado_festival'] === 'publicado',
            $row['mensaje'] ?? '',
            $row['estado'],
            $row['creada_en']
        );
    }

    /** Las que ha enviado un artista, de la más nueva a la más antigua. @return Solicitud[] */
    public function getByArtista(int $artistaId): array {
        $stmt = $this->db->prepare(self::SELECT . ' WHERE s.artista_id = ? ORDER BY s.creada_en DESC, s.id DESC');
        $stmt->bind_param('i', $artistaId);
        $stmt->execute();
        return array_map($this->mapRow(...), $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }

    /** Las que ha recibido un festival, por orden de llegada. @return Solicitud[] */
    public function getByFestival(int $festivalId): array {
        $stmt = $this->db->prepare(self::SELECT . ' WHERE s.festival_id = ? ORDER BY s.creada_en, s.id');
        $stmt->bind_param('i', $festivalId);
        $stmt->execute();
        return array_map($this->mapRow(...), $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }

    public function getById(int $id): ?Solicitud {
        $stmt = $this->db->prepare(self::SELECT . ' WHERE s.id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    /** Devuelve el id, o null si ese artista ya había enviado una a ese festival. */
    public function crear(int $artistaId, int $festivalId, string $mensaje): ?int {
        $stmt = $this->db->prepare('INSERT INTO solicitud (artista_id, festival_id, mensaje) VALUES (?, ?, ?)');
        $stmt->bind_param('iis', $artistaId, $festivalId, $mensaje);
        try {
            $stmt->execute();
        } catch (mysqli_sql_exception $e) {
            // 1062 = valor repetido en un campo UNIQUE
            if ($e->getCode() === 1062) {
                return null;
            }
            throw $e;
        }
        return (int)$this->db->insert_id;
    }

    public function cambiarEstado(int $id, string $estado): void {
        $stmt = $this->db->prepare('UPDATE solicitud SET estado = ? WHERE id = ?');
        $stmt->bind_param('si', $estado, $id);
        $stmt->execute();
    }

    /** Devuelve false si ya estaba respondida. Se comprueba en el propio DELETE por si la responden a la vez. */
    public function borrarSiPendiente(int $id): bool {
        $stmt = $this->db->prepare("DELETE FROM solicitud WHERE id = ? AND estado = 'pendiente'");
        $stmt->bind_param('i', $id);
        $stmt->execute();
        return $stmt->affected_rows > 0;
    }
}
