<?php
require_once __DIR__ . '/Actuacion.php';
require_once __DIR__ . '/Escenario.php';

/**
 * Busca los problemas de un horario. No usa la base de datos ni cambia nada:
 * recibe las actuaciones y devuelve la lista de avisos. Así servirá también
 * para comprobar los horarios que proponga la IA.
 *
 * Cada aviso es ['tipo' => ..., 'dia' => ..., 'mensaje' => ..., 'actuaciones' => [ids]].
 */
class DetectorConflictos {
    private array $conflictos = [];

    /**
     * @param Actuacion[] $actuaciones las del festival
     * @param Escenario[] $escenarios los del festival
     * @param Actuacion[] $enOtrosFestivales las que tienen esos artistas en otros festivales
     */
    public function detectar(array $actuaciones, array $escenarios, array $enOtrosFestivales = []): array {
        $this->conflictos = [];
        // Ordenadas por hora, al comparar dos ya se sabe cuál va antes
        usort($actuaciones, fn(Actuacion $a, Actuacion $b) => $a->getInicio() <=> $b->getInicio());

        foreach ($actuaciones as $i => $actuacion) {
            foreach (array_slice($actuaciones, $i + 1) as $otra) {
                $this->comparar($actuacion, $otra);
            }
            foreach ($enOtrosFestivales as $otra) {
                $this->compararConOtroFestival($actuacion, $otra);
            }
        }
        foreach ($escenarios as $escenario) {
            $suyas = array_values(array_filter(
                $actuaciones,
                fn(Actuacion $a) => $a->getEscenarioId() === $escenario->getId()
            ));
            $this->comprobarMontaje($suyas);
            foreach ($suyas as $actuacion) {
                $this->comprobarApertura($actuacion, $escenario);
            }
        }
        usort($this->conflictos, fn(array $a, array $b) => $a['dia'] <=> $b['dia']);
        return $this->conflictos;
    }

    /** Dos a la vez en el mismo escenario, o el mismo artista en dos escenarios. */
    private function comparar(Actuacion $a, Actuacion $b): void {
        if (!$a->seSolapaCon($b)) {
            return;
        }
        if ($a->getEscenarioId() === $b->getEscenarioId()) {
            $this->avisar('escenario', [$a, $b],
                "{$a->getEscenario()}: {$a->getArtista()} ({$a->getHoras()}) y {$b->getArtista()} ({$b->getHoras()}) coinciden.");
        } elseif ($a->getArtistaId() === $b->getArtistaId()) {
            $this->avisar('artista', [$a, $b],
                "{$a->getArtista()} está en dos sitios a la vez: {$a->getEscenario()} ({$a->getHoras()}) y {$b->getEscenario()} ({$b->getHoras()}).");
        }
    }

    private function compararConOtroFestival(Actuacion $a, Actuacion $otra): void {
        if ($a->getArtistaId() === $otra->getArtistaId() && $a->seSolapaCon($otra)) {
            $this->avisar('artista', [$a],
                "{$a->getArtista()} toca {$a->getHoras()}, pero a esa hora también actúa en {$otra->getFestival()} ({$otra->getHoras()}).");
        }
    }

    /** Entre una actuación y la siguiente tiene que dar tiempo a montar. */
    private function comprobarMontaje(array $actuaciones): void {
        $anterior = null; // la que acaba más tarde de las que ya han empezado
        foreach ($actuaciones as $actuacion) {
            // Si se solapan, ya se ha avisado de algo peor
            if ($anterior && !$anterior->seSolapaCon($actuacion)) {
                $hueco = Actuacion::minutosEntre($anterior->getFin(), $actuacion->getInicio());
                if ($hueco < $actuacion->getMinutosMontaje()) {
                    $this->avisar('montaje', [$anterior, $actuacion],
                        "{$actuacion->getEscenario()}: {$actuacion->getArtista()} necesita {$actuacion->getMinutosMontaje()} min para montar y hay $hueco desde que acaba {$anterior->getArtista()}.");
                }
            }
            if (!$anterior || $actuacion->getFin() > $anterior->getFin()) {
                $anterior = $actuacion;
            }
        }
    }

    /** Tiene que caber entera entre la apertura y el cierre del escenario. */
    private function comprobarApertura(Actuacion $actuacion, Escenario $escenario): void {
        $apertura = $escenario->getHoraApertura();
        $cierre = $escenario->getHoraCierre();
        $fecha = substr($actuacion->getInicio(), 0, 10);
        // De madrugada, el escenario sigue abierto desde el día anterior
        foreach ([$fecha, Actuacion::sumarDias($fecha, -1)] as $dia) {
            $abre = "$dia $apertura";
            $cierra = ($cierre <= $apertura ? Actuacion::sumarDias($dia, 1) : $dia) . " $cierre";
            if ($actuacion->getInicio() >= $abre && $actuacion->getFin() <= $cierra) {
                return;
            }
        }
        $this->avisar('horario', [$actuacion],
            "{$actuacion->getArtista()} toca {$actuacion->getHoras()}, pero {$escenario->getNombre()} abre de $apertura a $cierre.");
    }

    /** @param Actuacion[] $actuaciones */
    private function avisar(string $tipo, array $actuaciones, string $mensaje): void {
        $this->conflictos[] = [
            'tipo' => $tipo,
            'dia' => $actuaciones[0]->getDia(),
            'mensaje' => $mensaje,
            'actuaciones' => array_map(fn(Actuacion $a) => $a->getId(), $actuaciones),
        ];
    }
}
