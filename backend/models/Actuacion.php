<?php
/**
 * Un artista en un escenario, con fecha y hora de inicio y de fin.
 * Las fechas son textos como '2027-10-15 22:30': en ese orden se pueden
 * comparar con < y > igual que si fueran números.
 */
class Actuacion {
    /** Lo que empieza antes de esta hora cuenta como la madrugada del día anterior. */
    public const HORA_CORTE = '08:00';

    public function __construct(
        private int $id,
        private int $artistaId,
        private string $artista,
        private int $minutosMontaje,
        private int $escenarioId,
        private string $escenario,
        private int $festivalId,
        private string $festival,
        private string $inicio,
        private string $fin
    ) {}

    public function getId(): int { return $this->id; }
    public function getArtistaId(): int { return $this->artistaId; }
    public function getArtista(): string { return $this->artista; }
    public function getMinutosMontaje(): int { return $this->minutosMontaje; }
    public function getEscenarioId(): int { return $this->escenarioId; }
    public function getEscenario(): string { return $this->escenario; }
    public function getFestivalId(): int { return $this->festivalId; }
    public function getFestival(): string { return $this->festival; }
    public function getInicio(): string { return $this->inicio; }
    public function getFin(): string { return $this->fin; }

    /** Día del festival al que pertenece: la 01:00 del 11 de julio es la noche del 10. */
    public function getDia(): string {
        $dia = substr($this->inicio, 0, 10);
        return substr($this->inicio, 11) < self::HORA_CORTE ? self::sumarDias($dia, -1) : $dia;
    }

    /** "de 21:00 a 22:30", para los avisos. */
    public function getHoras(): string {
        return 'de ' . substr($this->inicio, 11) . ' a ' . substr($this->fin, 11);
    }

    /** Dos actuaciones se solapan si cada una empieza antes de que acabe la otra. */
    public function seSolapaCon(Actuacion $otra): bool {
        return $this->inicio < $otra->fin && $otra->inicio < $this->fin;
    }

    /** Pasa del día del festival y las horas del formulario a fechas completas: [inicio, fin]. */
    public static function calcularFechas(string $dia, string $horaInicio, string $horaFin): array {
        $diaInicio = $horaInicio < self::HORA_CORTE ? self::sumarDias($dia, 1) : $dia;
        $diaFin = $horaFin <= $horaInicio ? self::sumarDias($diaInicio, 1) : $diaInicio;
        return ["$diaInicio $horaInicio", "$diaFin $horaFin"];
    }

    public static function sumarDias(string $dia, int $dias): string {
        return (new DateTimeImmutable($dia))->modify("$dias days")->format('Y-m-d');
    }

    /** En UTC, para que el cambio de hora de marzo y octubre no sume ni quite una hora. */
    public static function minutosEntre(string $desde, string $hasta): int {
        $utc = new DateTimeZone('UTC');
        $segundos = (new DateTimeImmutable($hasta, $utc))->getTimestamp() - (new DateTimeImmutable($desde, $utc))->getTimestamp();
        return intdiv($segundos, 60);
    }

    public function toArray(): array {
        return [
            'id' => $this->id,
            'artista_id' => $this->artistaId,
            'artista' => $this->artista,
            'escenario_id' => $this->escenarioId,
            'dia' => $this->getDia(),
            'hora_inicio' => substr($this->inicio, 11),
            'hora_fin' => substr($this->fin, 11),
        ];
    }
}
