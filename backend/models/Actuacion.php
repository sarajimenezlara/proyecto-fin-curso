<?php
require_once __DIR__ . '/Fechas.php';
require_once __DIR__ . '/Artista.php';
require_once __DIR__ . '/Escenario.php';
require_once __DIR__ . '/Festival.php';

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

    /** Una que todavía no está guardada ni tiene escenario ni hora. */
    public static function nueva(int $id, Artista $artista, Festival $festival): self {
        return new self($id, $artista->getId(), $artista->getNombre(), $artista->getMinutosMontaje(),
            0, '', $festival->getId(), $festival->getNombre(), '', '');
    }

    /** Copia de esta en otro escenario y a otra hora. La original no cambia. */
    public function moverA(Escenario $escenario, string $inicio, string $fin): self {
        return new self($this->id, $this->artistaId, $this->artista, $this->minutosMontaje,
            $escenario->getId(), $escenario->getNombre(), $this->festivalId, $this->festival, $inicio, $fin);
    }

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
    public function getMinutos(): int { return Fechas::minutosEntre($this->inicio, $this->fin); }

    /** Día del festival al que pertenece: la 01:00 del 11 de julio es la noche del 10. */
    public function getDia(): string {
        $dia = substr($this->inicio, 0, 10);
        return substr($this->inicio, 11) < self::HORA_CORTE ? Fechas::sumarDias($dia, -1) : $dia;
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
        $fecha = $horaInicio < self::HORA_CORTE ? Fechas::sumarDias($dia, 1) : $dia;
        return Fechas::tramo($fecha, $horaInicio, $horaFin);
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

    /** Para las listas que mezclan festivales: «Mis actuaciones» y «Mi ruta». */
    public function toArrayConFestival(): array {
        return [
            ...$this->toArray(),
            // El día real: a la 01:00 hay que saber que ya es el día siguiente
            'fecha' => substr($this->inicio, 0, 10),
            'escenario' => $this->escenario,
            'festival_id' => $this->festivalId,
            'festival' => $this->festival,
        ];
    }
}
