<?php
require_once __DIR__ . '/../../db.php';
require_once __DIR__ . '/../Artista.php';

class ArtistaRepository {
    private mysqli $db;

    public function __construct() {
        $this->db = (new db())->connect();
    }

    private function mapRow(array $row): Artista {
        return new Artista(
            (int)$row['id'],
            $row['usuario_id'] === null ? null : (int)$row['usuario_id'],
            $row['creado_por'] === null ? null : (int)$row['creado_por'],
            $row['nombre'],
            $row['descripcion'] ?? '',
            $row['necesidades_tecnicas'] ?? '',
            (int)$row['minutos_montaje'],
            $this->getGenerosDeArtista((int)$row['id'])
        );
    }

    private function getGenerosDeArtista(int $artistaId): array {
        $stmt = $this->db->prepare(
            'SELECT g.id, g.nombre FROM genero g
             JOIN artista_genero ag ON ag.genero_id = g.id
             WHERE ag.artista_id = ? ORDER BY g.nombre'
        );
        $stmt->bind_param('i', $artistaId);
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }

    /** Todos los géneros que se pueden elegir. */
    public function getGeneros(): array {
        // Con query() los id llegarían como texto ("1"); preparada llegan como número,
        // que es lo que React necesita para saber qué casillas marcar
        $stmt = $this->db->prepare('SELECT id, nombre FROM genero ORDER BY nombre');
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }

    /** @return Artista[] */
    public function getTodos(): array {
        $result = $this->db->query('SELECT * FROM artista ORDER BY nombre');
        return array_map($this->mapRow(...), $result->fetch_all(MYSQLI_ASSOC));
    }

    public function getById(int $id): ?Artista {
        $stmt = $this->db->prepare('SELECT * FROM artista WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    public function getByUsuario(int $usuarioId): ?Artista {
        $stmt = $this->db->prepare('SELECT * FROM artista WHERE usuario_id = ?');
        $stmt->bind_param('i', $usuarioId);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ? $this->mapRow($row) : null;
    }

    /**
     * Crea la ficha (id null) o cambia la que ya existe, junto con sus géneros.
     * Va en una transacción porque toca dos tablas.
     * $creadoPor solo se guarda al crearla: cambiar la ficha no cambia de quién es.
     */
    public function guardar(?int $id, array $datos, ?int $creadoPor = null): int {
        $this->db->begin_transaction();
        try {
            if ($id === null) {
                $stmt = $this->db->prepare(
                    'INSERT INTO artista (creado_por, nombre, descripcion, necesidades_tecnicas, minutos_montaje) VALUES (?, ?, ?, ?, ?)'
                );
                $stmt->bind_param('isssi', $creadoPor, $datos['nombre'], $datos['descripcion'],
                    $datos['necesidades_tecnicas'], $datos['minutos_montaje']);
                $stmt->execute();
                $id = (int)$this->db->insert_id;
            } else {
                $stmt = $this->db->prepare(
                    'UPDATE artista SET nombre = ?, descripcion = ?, necesidades_tecnicas = ?, minutos_montaje = ? WHERE id = ?'
                );
                $stmt->bind_param('sssii', $datos['nombre'], $datos['descripcion'],
                    $datos['necesidades_tecnicas'], $datos['minutos_montaje'], $id);
                $stmt->execute();
                $stmt = $this->db->prepare('DELETE FROM artista_genero WHERE artista_id = ?');
                $stmt->bind_param('i', $id);
                $stmt->execute();
            }
            $stmt = $this->db->prepare('INSERT INTO artista_genero (artista_id, genero_id) VALUES (?, ?)');
            foreach ($datos['generos'] as $generoId) {
                $stmt->bind_param('ii', $id, $generoId);
                $stmt->execute();
            }
            $this->db->commit();
            return $id;
        } catch (Throwable $e) {
            $this->db->rollback();
            throw $e;
        }
    }
}
