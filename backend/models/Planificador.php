<?php
require_once __DIR__ . '/Actuacion.php';
require_once __DIR__ . '/Escenario.php';

/**
 * Busca hora para las actuaciones. La IA dice en qué escenario, qué día y en
 * qué orden; aquí se calcula a qué hora cabe cada una, dejando tiempo para el
 * montaje y sin chocar con lo que ya hay.
 *
 * Son cuentas exactas, y en eso una IA se equivoca. No usa la base de datos.
 */
class Planificador {
    /** Se prueban las horas de 5 en 5 minutos: 20:00, 20:05... */
    private const PASO = 5;

    /** @var array<int, Escenario> por id */
    private array $escenarios = [];
    /** Hora a la que se cierra un escenario por un imprevisto. La clave es "id día". @var array<string, string> */
    private array $cierres = [];
    /** Antes de este momento ya no se puede poner nada. */
    private string $ahora = '';

    /**
     * @param Escenario[] $escenarios los del festival
     * @param Actuacion[] $ocupadas las que ya están puestas y no se mueven
     * @param Actuacion[] $enOtrosFestivales las que tienen los artistas en otros sitios
     */
    public function __construct(array $escenarios, private array $ocupadas, private array $enOtrosFestivales) {
        foreach ($escenarios as $escenario) {
            $this->escenarios[$escenario->getId()] = $escenario;
        }
    }

    /**
     * Un imprevisto: ese escenario se cierra desde ese momento hasta el final de
     * la noche, y ya no se puede mover nada a una hora anterior.
     */
    public function cerrar(int $escenarioId, string $dia, string $desde): void {
        $this->cierres["$escenarioId $dia"] = $desde;
        $this->ahora = $desde;
    }

    public function tieneEscenario(int $id): bool {
        return isset($this->escenarios[$id]);
    }

    /**
     * Coloca la actuación en la primera hora en la que quepa y la deja puesta.
     * Devuelve null si no cabe.
     */
    public function colocar(Actuacion $actuacion, int $escenarioId, string $dia, int $minutos, string $desde = ''): ?Actuacion {
        return $this->ocupar($this->buscar($actuacion, $escenarioId, $dia, $minutos, $desde));
    }

    /** La coloca lo más cerca posible de una hora, sin alejarse más de $margen minutos. */
    public function colocarCerca(Actuacion $actuacion, int $escenarioId, string $dia, int $minutos, string $hora, int $margen): ?Actuacion {
        return $this->ocupar($this->buscar($actuacion, $escenarioId, $dia, $minutos, '', $hora, $margen));
    }

    private function ocupar(?Actuacion $mejor): ?Actuacion {
        if ($mejor) {
            $this->ocupadas[] = $mejor;
        }
        return $mejor;
    }

    /** Solo mira si hay sitio: no la deja puesta. */
    public function buscar(Actuacion $actuacion, int $escenarioId, string $dia, int $minutos, string $desde = '', string $cercaDe = '', int $margen = PHP_INT_MAX): ?Actuacion {
        $escenario = $this->escenarios[$escenarioId];
        $mejor = null;
        $menorDistancia = $margen;
        foreach ($this->aperturas($escenario, $dia) as [$abre, $cierra]) {
            $inicio = $this->redondear(max($abre, $desde));
            while (($fin = Fechas::sumarMinutos($inicio, $minutos)) <= $cierra) {
                $opcion = $actuacion->moverA($escenario, $inicio, $fin);
                if ($this->cabe($opcion)) {
                    if ($cercaDe === '') {
                        return $opcion;
                    }
                    $distancia = abs(Fechas::minutosEntre($cercaDe, $inicio));
                    if ($distancia < $menorDistancia || (!$mejor && $distancia === $margen)) {
                        [$mejor, $menorDistancia] = [$opcion, $distancia];
                    }
                }
                $inicio = Fechas::sumarMinutos($inicio, self::PASO);
            }
        }
        return $mejor;
    }

    /** Minutos que quedan libres ese día, contando también los de montaje. */
    public function minutosLibres(int $escenarioId, string $dia): int {
        $libres = 0;
        foreach ($this->aperturas($this->escenarios[$escenarioId], $dia) as [$abre, $cierra]) {
            $libres += Fechas::minutosEntre($abre, $cierra);
        }
        foreach ($this->ocupadas as $a) {
            if ($a->getEscenarioId() === $escenarioId && $a->getDia() === $dia && $a->getFin() > $this->ahora) {
                $libres -= $a->getMinutos() + $a->getMinutosMontaje();
            }
        }
        return max(0, $libres);
    }

    /** Ni choca con otra del escenario, ni quita tiempo de montaje, ni duplica al artista. */
    private function cabe(Actuacion $nueva): bool {
        foreach ([...$this->ocupadas, ...$this->enOtrosFestivales] as $otra) {
            if ($nueva->getArtistaId() === $otra->getArtistaId() && $nueva->seSolapaCon($otra)) {
                return false;
            }
            if ($nueva->getEscenarioId() !== $otra->getEscenarioId()) {
                continue;
            }
            $vaDespues = Fechas::sumarMinutos($otra->getFin(), $nueva->getMinutosMontaje()) <= $nueva->getInicio();
            $vaAntes = Fechas::sumarMinutos($nueva->getFin(), $otra->getMinutosMontaje()) <= $otra->getInicio();
            if (!$vaDespues && !$vaAntes) {
                return false;
            }
        }
        return true;
    }

    /**
     * Ratos [desde, hasta] en que está abierto ese día del festival, que va de
     * 08:00 a 08:00. Se mira también el día siguiente, por si abre de madrugada.
     */
    private function aperturas(Escenario $escenario, string $dia): array {
        $siguiente = Fechas::sumarDias($dia, 1);
        $aperturas = [];
        foreach ([$dia, $siguiente] as $fecha) {
            [$abre, $cierra] = Fechas::tramo($fecha, $escenario->getHoraApertura(), $escenario->getHoraCierre());
            $abre = max($abre, "$dia " . Actuacion::HORA_CORTE, $this->ahora);
            $finDelDia = "$siguiente " . Actuacion::HORA_CORTE;
            $cierra = min($cierra, $finDelDia, $this->cierres["{$escenario->getId()} $dia"] ?? $finDelDia);
            if ($abre < $cierra) {
                $aperturas[] = [$abre, $cierra];
            }
        }
        return $aperturas;
    }

    /** 20:12 -> 20:15 */
    private function redondear(string $momento): string {
        $sobran = (int)substr($momento, -2) % self::PASO;
        return $sobran === 0 ? $momento : Fechas::sumarMinutos($momento, self::PASO - $sobran);
    }
}
