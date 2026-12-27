<?php
require_once __DIR__ . '/Artista.php';
require_once __DIR__ . '/Festival.php';
require_once __DIR__ . '/ConversacionIA.php';
require_once __DIR__ . '/Planificador.php';
require_once __DIR__ . '/PropuestaHorario.php';

/**
 * Le pide a la IA que reparta actuaciones y convierte su respuesta en una
 * propuesta con horas. Si algo no cuadra, se lo dice para que lo corrija.
 */
class HorarioIA {
    private const INTENTOS = 2;
    /** Un sustituto toca como mucho media hora antes o después de lo previsto. */
    public const MARGEN_SUSTITUTO = 30;
    private const TEXTO = ['type' => 'string'];
    private const NUMERO = ['type' => 'integer'];

    /** @param Escenario[] $escenarios */
    public function __construct(
        private ConversacionIA $ia,
        private Festival $festival,
        private array $escenarios,
        private Planificador $planificador
    ) {}

    /**
     * Reparte artistas nuevos entre los escenarios y los días.
     * @param Artista[] $artistas
     * @param array<int, int> $minutos cuánto toca cada uno, por id de artista
     * @param Actuacion[] $puestas las que ya hay en el horario, que no se mueven
     */
    public function repartir(array $artistas, array $minutos, array $puestas, string $indicaciones): PropuestaHorario {
        $porId = [];
        foreach ($artistas as $artista) {
            $porId[$artista->getId()] = $artista;
        }
        $pregunta = 'Reparte a estos artistas entre los escenarios y los días del festival.
- Pon a cada artista una sola vez.
- El orden de la lista es el orden en que tocarán en cada escenario y día. No calcules horas: lo hace el programa.
- Reparte de forma equilibrada: usa todos los escenarios y días, salvo que haya muy pocos artistas.
- En un escenario y día, la suma de minutos_concierto y minutos_montaje no puede pasar de minutos_libres.
- Junta estilos parecidos y deja lo más bailable para el final de la noche.
- no_antes_de: déjalo vacío, salvo que las indicaciones pidan una hora para ese artista (formato 21:30).
- Las indicaciones del organizador mandan sobre lo demás.
- explicacion: una o dos frases para el organizador, sin mencionar ids.
Datos: ' . $this->json([
            ...$this->datosFestival(),
            'ya_puestas' => array_map(fn(Actuacion $a) => $a->toArray(), $puestas),
            'artistas' => array_map(fn(Artista $a) => [
                'id' => $a->getId(),
                'nombre' => $a->getNombre(),
                'generos' => $a->getNombresGeneros(),
                'minutos_concierto' => $minutos[$a->getId()],
                'minutos_montaje' => $a->getMinutosMontaje(),
            ], $artistas),
            'indicaciones' => $indicaciones,
        ]);
        $campos = ['artista_id' => self::NUMERO, 'escenario_id' => self::NUMERO, 'dia' => self::TEXTO, 'no_antes_de' => self::TEXTO];

        return $this->preguntar($pregunta, $campos, function (array $lista, PropuestaHorario $propuesta, Planificador $plan) use ($porId, $minutos) {
            $ultimaHora = []; // cuándo acaba la última puesta en cada escenario y día
            foreach ($lista as $i => $dato) {
                $artista = $porId[$dato['artista_id']] ?? null;
                if (!$artista) {
                    continue; // repetido o inventado: si falta alguno, ya sale en la lista de abajo
                }
                [$escenarioId, $dia] = [$dato['escenario_id'], $dato['dia']];
                if (!$this->existe($escenarioId, $dia)) {
                    continue;
                }
                $desde = $ultimaHora["$escenarioId $dia"] ?? '';
                if (preg_match('/^([01]\d|2[0-3]):[0-5]\d$/D', $dato['no_antes_de'])) {
                    $desde = max($desde, Actuacion::calcularFechas($dia, $dato['no_antes_de'], $dato['no_antes_de'])[0]);
                }
                // Id negativo: todavía no existe en la base de datos
                $nueva = Actuacion::nueva(-$i - 1, $artista, $this->festival);
                $puesta = $plan->colocar($nueva, $escenarioId, $dia, $minutos[$artista->getId()], $desde);
                if ($puesta) {
                    $propuesta->anadir($puesta);
                    $ultimaHora["$escenarioId $dia"] = $puesta->getFin();
                    unset($porId[$artista->getId()]);
                }
            }
            foreach ($porId as $artista) {
                $propuesta->sinColocar[] = $artista->getNombre();
                $propuesta->fallos[] = "{$artista->getNombre()} (id {$artista->getId()}) no está o no cabe donde lo has puesto.";
            }
        });
    }

    /**
     * Busca otro sitio para las actuaciones de un escenario que se cierra.
     * El planificador ya sabe que está cerrado.
     * @param Actuacion[] $afectadas
     * @param Actuacion[] $resto las que no cambian
     * @param array<int, int> $seguidores cuánta gente tiene cada una en su ruta, por id
     */
    public function recolocar(array $afectadas, array $resto, array $seguidores, string $motivo, string $indicaciones): PropuestaHorario {
        $porId = [];
        foreach ($afectadas as $actuacion) {
            $porId[$actuacion->getId()] = $actuacion;
        }
        $pregunta = "$motivo Elige a qué escenario y día pasa cada actuación afectada, cambiando lo mínimo.
- Si se puede, el mismo día; si no, uno de los siguientes. El programa buscará la hora más parecida a la que tenía.
- Mira minutos_libres: ahí tienen que caber el concierto y el montaje.
- Pon primero las más importantes (con más seguidores): se colocan en ese orden.
- Ten en cuenta el aforo: con muchos seguidores, mejor un escenario grande.
- Las indicaciones del organizador mandan sobre lo demás.
- explicacion: una o dos frases para el organizador, sin mencionar ids.
Datos: " . $this->json([
            ...$this->datosFestival(),
            'no_cambian' => array_map(fn(Actuacion $a) => $a->toArray(), $resto),
            'afectadas' => array_map(fn(Actuacion $a) => [
                'actuacion_id' => $a->getId(),
                'artista' => $a->getArtista(),
                'dia' => $a->getDia(),
                'hora' => $a->getHoras(),
                'minutos_concierto' => $a->getMinutos(),
                'minutos_montaje' => $a->getMinutosMontaje(),
                'seguidores' => $seguidores[$a->getId()] ?? 0,
            ], $afectadas),
            'indicaciones' => $indicaciones,
        ]);
        $campos = ['actuacion_id' => self::NUMERO, 'escenario_id' => self::NUMERO, 'dia' => self::TEXTO];

        return $this->preguntar($pregunta, $campos, function (array $lista, PropuestaHorario $propuesta, Planificador $plan) use ($porId) {
            foreach ($lista as $dato) {
                $actuacion = $porId[$dato['actuacion_id']] ?? null;
                if (!$actuacion || !$this->existe($dato['escenario_id'], $dato['dia'])) {
                    continue;
                }
                $hora = substr($actuacion->getInicio(), 11);
                $cercaDe = Actuacion::calcularFechas($dato['dia'], $hora, $hora)[0];
                $puesta = $this->colocarAcortando($plan, $actuacion, $dato['escenario_id'], $dato['dia'], $actuacion->getMinutos(), $cercaDe, 24 * 60);
                if ($puesta) {
                    $propuesta->mover($actuacion, $puesta);
                    unset($porId[$actuacion->getId()]);
                }
            }
            foreach ($porId as $actuacion) {
                $propuesta->quitar($actuacion);
                $propuesta->sinColocar[] = $actuacion->getArtista();
                $propuesta->fallos[] = "{$actuacion->getArtista()} (actuacion_id {$actuacion->getId()}) no está o no cabe donde la has puesto.";
            }
        });
    }

    /**
     * Busca quién puede ocupar los huecos de un artista que cancela.
     * @param Actuacion[] $huecos sus actuaciones
     * @param array<int, Artista> $candidatos por id
     * @param int[] $solicitantes ids de los que han pedido participar
     */
    public function sustituir(array $huecos, array $candidatos, array $solicitantes, string $motivo, string $indicaciones): PropuestaHorario {
        $porId = [];
        foreach ($huecos as $actuacion) {
            $porId[$actuacion->getId()] = $actuacion;
        }
        $pregunta = "$motivo Elige a un artista de la lista de candidatos para cada hueco.
- Busca un estilo parecido al de quien cancela o al del festival.
- Entre dos parecidos, prefiere al que ha pedido participar.
- No repitas candidato. Si ninguno encaja en el estilo, pon artista_id 0 y el hueco se quedará libre.
- Las indicaciones del organizador mandan sobre lo demás.
- explicacion: una o dos frases para el organizador sobre por qué encaja, sin mencionar ids.
Datos: " . $this->json([
            ...$this->datosFestival(),
            'huecos' => array_map(fn(Actuacion $a) => [
                'actuacion_id' => $a->getId(),
                'escenario' => $a->getEscenario(),
                'dia' => $a->getDia(),
                'hora' => $a->getHoras(),
            ], $huecos),
            'candidatos' => array_map(fn(Artista $a) => [
                'artista_id' => $a->getId(),
                'nombre' => $a->getNombre(),
                'generos' => $a->getNombresGeneros(),
                'descripcion' => mb_substr($a->getDescripcion(), 0, 200),
                'ha_pedido_participar' => in_array($a->getId(), $solicitantes, true),
            ], array_values($candidatos)),
            'indicaciones' => $indicaciones,
        ]);
        $campos = ['actuacion_id' => self::NUMERO, 'artista_id' => self::NUMERO];

        return $this->preguntar($pregunta, $campos, function (array $lista, PropuestaHorario $propuesta, Planificador $plan) use ($porId, $candidatos) {
            foreach ($porId as $hueco) {
                $propuesta->quitar($hueco);
            }
            foreach ($lista as $i => $dato) {
                $hueco = $porId[$dato['actuacion_id']] ?? null;
                if (!$hueco || $dato['artista_id'] === 0) {
                    continue;
                }
                $artista = $candidatos[$dato['artista_id']] ?? null;
                if (!$artista) {
                    $propuesta->fallos[] = "El artista_id {$dato['artista_id']} no está entre los candidatos o ya lo has usado.";
                    continue;
                }
                $nueva = Actuacion::nueva(-$i - 1, $artista, $this->festival);
                $puesta = $this->colocarAcortando($plan, $nueva, $hueco->getEscenarioId(), $hueco->getDia(), $hueco->getMinutos(), $hueco->getInicio(), self::MARGEN_SUSTITUTO);
                if ($puesta) {
                    $propuesta->anadir($puesta);
                    unset($porId[$hueco->getId()], $candidatos[$artista->getId()]);
                } else {
                    $propuesta->fallos[] = "{$artista->getNombre()} no cabe en el hueco {$hueco->getId()}.";
                }
            }
        });
    }

    /** Si no cabe entera, se acorta de 5 en 5 minutos, como mucho hasta la mitad. */
    private function colocarAcortando(Planificador $plan, Actuacion $actuacion, int $escenarioId, string $dia, int $minutos, string $cercaDe, int $margen): ?Actuacion {
        for ($m = $minutos; $m >= $minutos / 2; $m -= 5) {
            $puesta = $plan->colocarCerca($actuacion, $escenarioId, $dia, $m, $cercaDe, $margen);
            if ($puesta) {
                return $puesta;
            }
        }
        return null;
    }

    /**
     * Pregunta, interpreta la respuesta y, si tiene fallos, pide que la corrija.
     * Se queda con la propuesta que menos fallos tenga.
     * @param callable $interpretar recibe la lista de la IA, la propuesta vacía y un planificador
     */
    private function preguntar(string $pregunta, array $campos, callable $interpretar): PropuestaHorario {
        $mejor = null;
        for ($intento = 1; $intento <= self::INTENTOS; $intento++) {
            try {
                $respuesta = $this->ia->preguntar($pregunta, [
                    'actuaciones' => ['type' => 'array', 'items' => ConversacionIA::objeto($campos)],
                    'explicacion' => self::TEXTO,
                ]);
            } catch (IAException $e) {
                if ($mejor) {
                    return $mejor; // Ya hay una propuesta: es mejor que un error
                }
                throw $e;
            }
            $propuesta = new PropuestaHorario();
            $propuesta->explicacion = is_string($respuesta['explicacion']) ? mb_substr(trim($respuesta['explicacion']), 0, 600) : '';
            // Cada intento empieza con el horario como estaba
            $interpretar($this->limpiar($respuesta['actuaciones'], $campos), $propuesta, clone $this->planificador);
            if (!$mejor || count($propuesta->fallos) < count($mejor->fallos)) {
                $mejor = $propuesta;
            }
            if (!$mejor->fallos) {
                break;
            }
            $pregunta = "Tu respuesta tiene estos problemas:\n- " . implode("\n- ", $propuesta->fallos)
                . "\nCorrígelos y devuelve otra vez la lista completa.";
        }
        return $mejor;
    }

    /** Quita lo que no tenga la forma pedida: no todas las IA la respetan. */
    private function limpiar(mixed $lista, array $campos): array {
        return array_values(array_filter(is_array($lista) ? $lista : [], function (mixed $dato) use ($campos): bool {
            foreach ($campos as $campo => $tipo) {
                $valor = is_array($dato) ? ($dato[$campo] ?? null) : null;
                if ($tipo === self::NUMERO ? !is_int($valor) : !is_string($valor)) {
                    return false;
                }
            }
            return true;
        }));
    }

    private function existe(int $escenarioId, string $dia): bool {
        return $this->planificador->tieneEscenario($escenarioId) && in_array($dia, $this->festival->getDias(), true);
    }

    private function datosFestival(): array {
        return [
            'festival' => ['nombre' => $this->festival->getNombre(), 'tipo_musica' => $this->festival->getTipoMusica()],
            'escenarios' => array_map(fn(Escenario $e) => [
                ...$e->toArray(),
                'dias' => array_map(fn(string $dia) => [
                    'dia' => $dia,
                    'minutos_libres' => $this->planificador->minutosLibres($e->getId(), $dia),
                ], $this->festival->getDias()),
            ], $this->escenarios),
        ];
    }

    private function json(array $datos): string {
        return json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    }
}
