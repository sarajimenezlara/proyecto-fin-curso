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

    public function toArray(): array {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'aforo' => $this->aforo,
            // MariaDB devuelve 18:00:00 y en la web basta con 18:00
            'hora_apertura' => substr($this->horaApertura, 0, 5),
            'hora_cierre' => substr($this->horaCierre, 0, 5),
        ];
    }
}
