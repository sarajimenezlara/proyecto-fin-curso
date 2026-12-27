<?php
require_once __DIR__ . '/Actuacion.php';
require_once __DIR__ . '/ConversacionIA.php';

/** Le pide a la IA que elija entre opciones que ya ha filtrado PHP, y dice por qué. */
class RecomendadorIA {
    private const MAX_ARTISTAS = 5;

    public function __construct(private ConversacionIA $ia) {}

    /**
     * Artistas que encajan en un festival.
     * @param array<int, Artista> $candidatos por id
     * @param int[] $solicitantes ids de los que han pedido participar
     * @param string[] $yaTocan nombres de los que ya están en el horario
     * @return array[] [['artista' => Artista, 'motivo' => '...'], ...]
     */
    public function recomendarArtistas(Festival $festival, array $candidatos, array $solicitantes, array $yaTocan, string $indicaciones): array {
        [$lista] = $this->ia->preguntarLista('Recomienda artistas de la lista de candidatos para este festival, del que mejor encaja al que menos.
- Como mucho ' . self::MAX_ARTISTAS . ', y solo los que encajen de verdad: si solo hay dos, devuelve dos.
- Fíjate en los géneros, en la descripción y en que peguen con los que ya tocan.
- Entre dos parecidos, primero el que ha pedido participar.
- Las indicaciones del organizador mandan sobre lo demás.
- motivo: una frase corta para el organizador, solo con lo que dicen los datos y sin mencionar ids.
Datos: ' . $this->json([
            'festival' => [
                'nombre' => $festival->getNombre(),
                'tipo_musica' => $festival->getTipoMusica(),
                'descripcion' => mb_substr($festival->getDescripcion(), 0, 500),
            ],
            'ya_tocan' => $yaTocan,
            'candidatos' => array_map(fn(Artista $a) => [
                'artista_id' => $a->getId(),
                'nombre' => $a->getNombre(),
                'generos' => $a->getNombresGeneros(),
                'descripcion' => mb_substr($a->getDescripcion(), 0, 300),
                'ha_pedido_participar' => in_array($a->getId(), $solicitantes, true),
            ], array_values($candidatos)),
            'indicaciones' => $indicaciones,
        ]), 'artistas', ['artista_id' => ConversacionIA::NUMERO, 'motivo' => ConversacionIA::TEXTO]);

        $recomendados = [];
        foreach ($lista as $dato) {
            $id = $dato['artista_id'];
            // Si se inventa un id o lo repite, no cuenta
            if (isset($candidatos[$id]) && count($recomendados) < self::MAX_ARTISTAS) {
                $recomendados[] = ['artista' => $candidatos[$id], 'motivo' => $this->recortar($dato['motivo'])];
                unset($candidatos[$id]);
            }
        }
        return $recomendados;
    }

    /**
     * Qué ver en un festival según los gustos de una persona.
     * @param array<int, Actuacion> $opciones por id
     * @param array<int, string[]> $generos los de cada artista, por id de artista
     * @param Actuacion[] $guardadas las que ya tiene en su ruta
     * @return array[] [['actuacion' => Actuacion, 'motivo' => '...'], ...] por orden de hora
     */
    public function montarRuta(array $opciones, array $generos, array $guardadas, string $gustos): array {
        [$lista] = $this->ia->preguntarLista('Elige qué actuaciones debería ver esta persona según sus gustos.
- Ordénalas de la que más le puede gustar a la que menos.
- Elige solo las que encajen con lo que pide. Si pide descubrir cosas nuevas o ver muchas, puedes ser más flexible.
- No elijas dos que coincidan en hora: quédate con la mejor.
- motivo: una frase corta que le hable de tú, solo con lo que dicen los datos y sin mencionar ids.
Datos: ' . $this->json([
            'gustos' => $gustos,
            'actuaciones' => array_map(fn(Actuacion $a) => [
                'actuacion_id' => $a->getId(),
                'artista' => $a->getArtista(),
                'generos' => $generos[$a->getArtistaId()] ?? [],
                'escenario' => $a->getEscenario(),
                'dia' => $a->getDia(),
                'hora' => $a->getHoras(),
            ], array_values($opciones)),
        ]), 'actuaciones', ['actuacion_id' => ConversacionIA::NUMERO, 'motivo' => ConversacionIA::TEXTO]);

        $ruta = [];
        foreach ($lista as $dato) {
            $actuacion = $opciones[$dato['actuacion_id']] ?? null;
            // Van por orden de preferencia: si una coincide con otra mejor o con las que ya tenía, se salta
            $elegidas = [...$guardadas, ...array_column($ruta, 'actuacion')];
            if ($actuacion && !array_any($elegidas, fn(Actuacion $a) => $a->seSolapaCon($actuacion))) {
                $ruta[] = ['actuacion' => $actuacion, 'motivo' => $this->recortar($dato['motivo'])];
            }
        }
        usort($ruta, fn(array $a, array $b) => $a['actuacion']->getInicio() <=> $b['actuacion']->getInicio());
        return $ruta;
    }

    private function recortar(string $texto): string {
        return mb_substr(trim($texto), 0, 300);
    }

    private function json(array $datos): string {
        return json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    }
}
