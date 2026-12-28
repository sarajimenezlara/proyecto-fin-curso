<?php
require_once __DIR__ . '/Fechas.php';

class Festival {
    public function __construct(
        private int $id,
        private string $nombre,
        private string $descripcion,
        private string $lugar,
        private string $tipoMusica,
        private string $fechaInicio,
        private string $fechaFin,
        private string $estado
    ) {}

    public function getId(): int { return $this->id; }
    public function getNombre(): string { return $this->nombre; }
    public function getDescripcion(): string { return $this->descripcion; }
    public function getTipoMusica(): string { return $this->tipoMusica; }
    public function getFechaInicio(): string { return $this->fechaInicio; }
    public function getFechaFin(): string { return $this->fechaFin; }
    /** Todos sus días, del primero al último. @return string[] */
    public function getDias(): array {
        $dias = [];
        for ($dia = $this->fechaInicio; $dia <= $this->fechaFin; $dia = Fechas::sumarDias($dia, 1)) {
            $dias[] = $dia;
        }
        return $dias;
    }

    /** Las fechas van como texto 2027-01-06, así que se pueden comparar directamente. */
    public function haTerminado(): bool { return $this->fechaFin < date('Y-m-d'); }
    /** Si uno de sus días es este, contando la madrugada como la noche anterior. */
    public function incluyeDia(string $dia): bool { return $dia >= $this->fechaInicio && $dia <= $this->fechaFin; }
    public function isPublicado(): bool { return $this->estado === 'publicado'; }

    public function toArray(): array {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'descripcion' => $this->descripcion,
            'lugar' => $this->lugar,
            'tipo_musica' => $this->tipoMusica,
            'fecha_inicio' => $this->fechaInicio,
            'fecha_fin' => $this->fechaFin,
            'estado' => $this->estado,
            'terminado' => $this->haTerminado(),
        ];
    }
}
