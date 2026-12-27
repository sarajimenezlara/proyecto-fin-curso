<?php
/** Petición de un artista para participar en un festival. */
class Solicitud {
    public function __construct(
        private int $id,
        private int $artistaId,
        private int $festivalId,
        private string $festival,
        private bool $festivalPublicado,
        private string $mensaje,
        private string $estado,
        private string $creadaEn
    ) {}

    public function getId(): int { return $this->id; }
    public function getArtistaId(): int { return $this->artistaId; }
    public function getEstado(): string { return $this->estado; }
    public function getFestivalId(): int { return $this->festivalId; }

    public function toArray(): array {
        return [
            'id' => $this->id,
            'festival_id' => $this->festivalId,
            'festival' => $this->festival,
            'festival_publicado' => $this->festivalPublicado,
            'mensaje' => $this->mensaje,
            'estado' => $this->estado,
            'creada_en' => $this->creadaEn,
        ];
    }
}
