<?php
require_once __DIR__ . '/Actuacion.php';

/** Cambios que se proponen para un horario. No se guardan hasta que el organizador los acepta. */
class PropuestaHorario {
    public string $explicacion = '';
    /** Problemas de la respuesta de la IA, escritos para que pueda corregirlos. @var string[] */
    public array $fallos = [];
    /** Artistas para los que no se ha encontrado sitio. @var string[] */
    public array $sinColocar = [];
    /** @var array{antes: ?Actuacion, despues: ?Actuacion}[] */
    private array $cambios = [];

    public function anadir(Actuacion $nueva): void {
        $this->cambios[] = ['antes' => null, 'despues' => $nueva];
    }

    public function mover(Actuacion $antes, Actuacion $despues): void {
        $this->cambios[] = ['antes' => $antes, 'despues' => $despues];
    }

    public function quitar(Actuacion $actuacion): void {
        $this->cambios[] = ['antes' => $actuacion, 'despues' => null];
    }

    public function estaVacia(): bool {
        return $this->cambios === [];
    }

    /**
     * Cómo quedaría el horario.
     * @param Actuacion[] $actuales
     * @return Actuacion[]
     */
    public function aplicarA(array $actuales): array {
        $cambiadas = array_map(fn(array $c) => $c['antes']?->getId(), $this->cambios);
        $siguen = array_filter($actuales, fn(Actuacion $a) => !in_array($a->getId(), $cambiadas, true));
        return [...$siguen, ...array_filter(array_column($this->cambios, 'despues'))];
    }

    /** Ids de las que quedarían puestas o cambiadas. Las nuevas llevan un id negativo. */
    public function getIds(): array {
        return array_map(fn(Actuacion $a) => $a->getId(), array_filter(array_column($this->cambios, 'despues')));
    }

    public function toArray(): array {
        return [
            'explicacion' => $this->explicacion,
            'sin_colocar' => $this->sinColocar,
            'cambios' => array_map(fn(array $c) => [
                'antes' => $c['antes']?->toArray(),
                'despues' => $c['despues']?->toArray(),
            ], $this->cambios),
        ];
    }
}
