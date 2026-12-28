<?php
require_once __DIR__ . '/Fechas.php';

/** Cuánta gente había en un escenario a una hora, y quién lo apuntó. */
class RegistroAforo {
    public function __construct(
        private int $id,
        private int $festivalId,
        private int $escenarioId,
        private int $usuarioId,
        private string $usuario,
        private int $personas,
        private string $momento
    ) {}

    public function getId(): int { return $this->id; }
    public function getFestivalId(): int { return $this->festivalId; }
    public function getEscenarioId(): int { return $this->escenarioId; }
    public function getUsuarioId(): int { return $this->usuarioId; }
    public function getPersonas(): int { return $this->personas; }
    public function getMomento(): string { return $this->momento; }
    public function getDia(): string { return Fechas::diaDeFestival($this->momento); }

    public function toArray(): array {
        return [
            'id' => $this->id,
            'escenario_id' => $this->escenarioId,
            'personas' => $this->personas,
            'dia' => $this->getDia(),
            'hora' => substr($this->momento, 11),
            'usuario' => $this->usuario,
        ];
    }
}
