<?php
class Escenario {
    public function __construct(
        private int $id,
        private int $festivalId,
        private string $nombre,
        private int $aforo,
        private string $horaApertura,
        private string $horaCierre
    ) {}

    public function getId(): int { return $this->id; }
    public function getFestivalId(): int { return $this->festivalId; }
    public function getNombre(): string { return $this->nombre; }
    public function getAforo(): int { return $this->aforo; }
    // MariaDB devuelve 18:00:00 y en la web basta con 18:00
    public function getHoraApertura(): string { return substr($this->horaApertura, 0, 5); }
    public function getHoraCierre(): string { return substr($this->horaCierre, 0, 5); }

    public function toArray(): array {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'aforo' => $this->aforo,
            'hora_apertura' => $this->getHoraApertura(),
            'hora_cierre' => $this->getHoraCierre(),
        ];
    }
}
