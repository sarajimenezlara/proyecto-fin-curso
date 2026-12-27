<?php
/** Horas de trabajo de una persona en una zona de un festival. */
class Turno {
    public function __construct(
        private int $id,
        private int $miembroId,
        private int $festivalId,
        private string $festival,
        private string $zona,
        private string $inicio,
        private string $fin
    ) {}

    public function getId(): int { return $this->id; }
    public function getMiembroId(): int { return $this->miembroId; }
    public function getFestivalId(): int { return $this->festivalId; }

    /** "Entrada, el 10/07/2026 de 17:00 a 21:00", para los avisos. */
    public function getResumen(): string {
        $fecha = (new DateTimeImmutable($this->inicio))->format('d/m/Y');
        return "$this->zona, el $fecha de " . substr($this->inicio, 11) . ' a ' . substr($this->fin, 11);
    }

    public function toArray(): array {
        return [
            'id' => $this->id,
            'miembro_id' => $this->miembroId,
            'festival_id' => $this->festivalId,
            'festival' => $this->festival,
            'zona' => $this->zona,
            'fecha' => substr($this->inicio, 0, 10),
            'hora_inicio' => substr($this->inicio, 11),
            'hora_fin' => substr($this->fin, 11),
            'terminado' => $this->fin < date('Y-m-d H:i'),
        ];
    }
}
