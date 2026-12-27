<?php
class Artista {
    /** @param array $generos lista de ['id' => 1, 'nombre' => 'Indie'] */
    public function __construct(
        private int $id,
        private ?int $usuarioId,
        private ?int $creadoPor,
        private string $nombre,
        private string $descripcion,
        private string $necesidadesTecnicas,
        private int $minutosMontaje,
        private array $generos = []
    ) {}

    public function getId(): int { return $this->id; }
    public function getUsuarioId(): ?int { return $this->usuarioId; }
    public function getCreadoPor(): ?int { return $this->creadoPor; }
    public function getNombre(): string { return $this->nombre; }
    public function getDescripcion(): string { return $this->descripcion; }
    public function getMinutosMontaje(): int { return $this->minutosMontaje; }
    /** @return string[] */
    public function getNombresGeneros(): array { return array_column($this->generos, 'nombre'); }

    /** Lo que puede ver cualquiera. El resto de la ficha es solo para organizadores. */
    public function toArrayPublico(): array {
        return ['id' => $this->id, 'nombre' => $this->nombre, 'generos' => $this->generos];
    }

    public function toArray(): array {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'descripcion' => $this->descripcion,
            'necesidades_tecnicas' => $this->necesidadesTecnicas,
            'minutos_montaje' => $this->minutosMontaje,
            'generos' => $this->generos,
            'tiene_cuenta' => $this->usuarioId !== null,
        ];
    }
}
