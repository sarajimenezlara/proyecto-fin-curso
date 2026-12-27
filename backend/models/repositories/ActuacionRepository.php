<?php
require_once __DIR__ . '/../../db.php';
require_once __DIR__ . '/../Actuacion.php';

class ActuacionRepository {
    // Todas las consultas necesitan los mismos datos de las tablas relacionadas
    private const SELECT = 'SELECT a.*, ar.nombre AS artista, ar.minutos_montaje,
            e.nombre AS escenario, e.festival_id, f.nombre AS festival
        FROM actuacion a
        JOIN artista ar ON ar.id = a.artista_id
        JOIN escenario e ON e.id = a.escenario_id
        JOIN festival f ON f.id = e.festival_id';

    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    private function mapRow(array $row): Actuacion {
        return new Actuacion(
            (int)$row['id'],
            (int)$row['artista_id'],
            $row['artista'],
            (int)$row['minutos_montaje'],
            (int)$row['escenario_id'],
            $row['escenario'],
            (int)$row['festival_id'],
            $row['festival'],
            // Sin los segundos: 2027-10-15 22:30
            substr($row['inicio'], 0, 16),
            substr($row['fin'], 0, 16)
        );
    }

    /** @return Actuacion[] */
    public function getByFestival(int $festivalId): array {
        $stmt = $this->db->prepare(self::SELECT . ' WHERE e.festival_id = ? ORDER BY a.inicio, a.id');
        $stmt->bind_param('i', $festivalId);
        $stmt->execute();
        return array_map($this->mapRow(...), $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }

    /**
     * Dónde más actúan estos artistas, aparte de este festival. Solo cuenta los
     * publicados, para no contarle a nadie lo que otro tiene en borrador.
     * @param int[] $artistaIds
     * @return Actuacion[]
     */
    public function getEnOtrosFestivales(int $festivalId, array $artistaIds): array {
        if (!$artistaIds) {
            return [];
        }
        // Un ? por cada artista: los valores nunca se escriben dentro de la consulta
        $huecos = implode(', ', array_fill(0, count($artistaIds), '?'));
        $stmt = $this->db->prepare(self::SELECT . " WHERE f.estado = 'publicado' AND f.id <> ? AND a.artista_id IN ($huecos)");
        $stmt->execute([$festivalId, ...$artistaIds]);
        return array_map($this->mapRow(...), $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }

    /** Dónde y cuándo toca un artista, solo en festivales publicados. @return Actuacion[] */
    public function getPublicadasByArtista(int $artistaId): array {
        $stmt = $this->db->prepare(self::SELECT . " WHERE a.artista_id = ? AND f.estado = 'publicado' ORDER BY a.inicio");
        $stmt->bind_param('i', $artistaId);
        $stmt->execute();
        return array_map($this->mapRow(...), $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }

    /** La ruta de una persona, por orden de hora y solo de festivales publicados. @return Actuacion[] */
    public function getFavoritas(int $usuarioId): array {
        $stmt = $this->db->prepare(self::SELECT . "
            JOIN favorito fa ON fa.actuacion_id = a.id
            WHERE fa.usuario_id = ? AND f.estado = 'publicado'
            ORDER BY a.inicio, a.fin");
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        return array_map($this->mapRow(...), $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
    }

    public function getById(int $id): ?Actuacion {
        $stmt = $this->db->prepare(self::SELECT . ' WHERE a.id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    /** Si alguna actuación quedaría fuera al cambiar las fechas del festival. */
    public function hayFueraDeFechas(int $festivalId, string $fechaInicio, string $fechaFin): bool {
        foreach ($this->getByFestival($festivalId) as $actuacion) {
            if ($actuacion->getDia() < $fechaInicio || $actuacion->getDia() > $fechaFin) {
                return true;
            }
        }
        return false;
    }

    public function crear(array $datos): int {
        $stmt = $this->db->prepare('INSERT INTO actuacion (artista_id, escenario_id, inicio, fin) VALUES (?, ?, ?, ?)');
        $stmt->bind_param('iiss', $datos['artista_id'], $datos['escenario_id'], $datos['inicio'], $datos['fin']);
        $stmt->execute();
        return (int)$this->db->insert_id;
    }

    public function actualizar(int $id, array $datos): void {
        $stmt = $this->db->prepare('UPDATE actuacion SET artista_id = ?, escenario_id = ?, inicio = ?, fin = ? WHERE id = ?');
        $stmt->bind_param('iissi', $datos['artista_id'], $datos['escenario_id'], $datos['inicio'], $datos['fin'], $id);
        $stmt->execute();
    }

    /**
     * Guarda de una vez los cambios de una propuesta: o todos o ninguno.
     * @param array[] $nuevas datos de cada una
     * @param array<int, array> $cambiadas datos de cada una, por id
     * @param int[] $quitadas ids
     */
    public function guardarCambios(array $nuevas, array $cambiadas, array $quitadas): void {
        $this->db->begin_transaction();
        try {
            array_walk($quitadas, fn(int $id) => $this->borrar($id));
            foreach ($cambiadas as $id => $datos) {
                $this->actualizar($id, $datos);
            }
            array_walk($nuevas, fn(array $datos) => $this->crear($datos));
            $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollback();
            throw $e;
        }
    }

    public function borrar(int $id): void {
        $stmt = $this->db->prepare('DELETE FROM actuacion WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
    }
}
