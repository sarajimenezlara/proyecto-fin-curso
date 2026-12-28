<?php
require_once __DIR__ . '/Actuacion.php';
require_once __DIR__ . '/RegistroAforo.php';

/** Junta lo que se ha apuntado del aforo con el horario, para saber cuánta gente vio a cada artista. */
class Estadisticas {
    /**
     * @param Actuacion[] $actuaciones
     * @param RegistroAforo[] $registros del más antiguo al más nuevo
     * @param array<int, int> $enRutas cuántas personas han guardado cada actuación, por id
     */
    public function __construct(
        private array $actuaciones,
        private array $registros,
        private array $enRutas
    ) {}

    /** Cada actuación con su público, o null si nadie lo apuntó mientras tocaba. */
    public function porActuacion(): array {
        return array_map(fn(Actuacion $a) => [
            ...$a->toArray(),
            'publico' => $this->maximo($this->durante($a)),
            'en_rutas' => (int)($this->enRutas[$a->getId()] ?? 0),
        ], $this->actuaciones);
    }

    /** Lo apuntado en su escenario mientras tocaba. @return RegistroAforo[] */
    private function durante(Actuacion $actuacion): array {
        return array_filter($this->registros, fn(RegistroAforo $r) =>
            $r->getEscenarioId() === $actuacion->getEscenarioId()
            && $r->getMomento() >= $actuacion->getInicio()
            && $r->getMomento() < $actuacion->getFin());
    }

    /** Se usa el número más alto, porque al empezar y al acabar siempre hay menos gente. */
    private function maximo(array $registros): ?int {
        return $registros ? max(array_map(fn(RegistroAforo $r) => $r->getPersonas(), $registros)) : null;
    }
}
