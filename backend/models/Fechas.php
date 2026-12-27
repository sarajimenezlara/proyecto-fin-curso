<?php
/** Cuentas con fechas. Las usan las actuaciones y los turnos. */
class Fechas {
    public static function sumarDias(string $dia, int $dias): string {
        return (new DateTimeImmutable($dia))->modify("$dias days")->format('Y-m-d');
    }

    /** ('2027-10-15 23:30', 45) -> '2027-10-16 00:15' */
    public static function sumarMinutos(string $momento, int $minutos): string {
        return (new DateTimeImmutable($momento, new DateTimeZone('UTC')))->modify("$minutos minutes")->format('Y-m-d H:i');
    }

    /** En UTC, para que el cambio de hora de marzo y octubre no sume ni quite una hora. */
    public static function minutosEntre(string $desde, string $hasta): int {
        $utc = new DateTimeZone('UTC');
        $segundos = (new DateTimeImmutable($hasta, $utc))->getTimestamp() - (new DateTimeImmutable($desde, $utc))->getTimestamp();
        return intdiv($segundos, 60);
    }

    /**
     * [inicio, fin] como '2027-10-15 22:30'. Si la hora de fin no es posterior
     * a la de inicio, se entiende que acaba al día siguiente.
     */
    public static function tramo(string $fecha, string $horaInicio, string $horaFin): array {
        $fechaFin = $horaFin <= $horaInicio ? self::sumarDias($fecha, 1) : $fecha;
        return ["$fecha $horaInicio", "$fechaFin $horaFin"];
    }
}
