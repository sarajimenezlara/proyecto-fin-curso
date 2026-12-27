<?php
/** Algo ha fallado con la IA. Su mensaje se puede enseñar tal cual en la web. */
class IAException extends RuntimeException {}

/**
 * Una conversación con la IA. Gemini, OpenRouter y Ollama entienden el mismo
 * formato (el de OpenAI), así que para cambiar de IA basta con cambiar el .env.
 *
 * Siempre responde en JSON con la forma que se le pide, pero eso no quiere
 * decir que los datos sean correctos: quien la usa tiene que comprobarlos.
 */
class ConversacionIA {
    private const SEGUNDOS_MAXIMOS = 40;

    /** Lo que se ha dicho hasta ahora. Así se le puede pedir que corrija su respuesta. */
    private array $mensajes;

    public function __construct(string $instrucciones) {
        $this->mensajes = [['role' => 'system', 'content' => $instrucciones]];
    }

    /** Ollama no necesita clave, por eso no es obligatoria. */
    public static function estaConfigurada(): bool {
        return getenv('IA_URL') && getenv('IA_MODELO');
    }

    /** Un objeto del esquema JSON en el que todos los campos son obligatorios. */
    public static function objeto(array $campos): array {
        return [
            'type' => 'object',
            'properties' => $campos,
            'required' => array_keys($campos),
            'additionalProperties' => false,
        ];
    }

    /**
     * Hace una pregunta y devuelve la respuesta.
     * @param array $campos los que tiene que llevar, como ['texto' => ['type' => 'string']]
     */
    public function preguntar(string $pregunta, array $campos): array {
        $this->mensajes[] = ['role' => 'user', 'content' => $pregunta];
        $texto = $this->enviar(self::objeto($campos));
        $this->mensajes[] = ['role' => 'assistant', 'content' => $texto];

        // Algunos modelos ponen el JSON dentro de un bloque ```json ... ```
        $respuesta = json_decode(preg_replace('/^\s*```(?:json)?|```\s*$/', '', $texto), true);
        if (!is_array($respuesta) || array_diff_key($campos, $respuesta)) {
            throw new IAException('La IA ha dado una respuesta que no se entiende. Inténtalo otra vez.');
        }
        return $respuesta;
    }

    private function enviar(array $esquema): string {
        $peticion = json_encode([
            'model' => getenv('IA_MODELO'),
            'messages' => $this->mensajes,
            'response_format' => [
                'type' => 'json_schema',
                'json_schema' => ['name' => 'respuesta', 'strict' => true, 'schema' => $esquema],
            ],
        ], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);

        [$codigo, $cuerpo] = $this->llamar($peticion);
        if ($codigo >= 500) {
            // A veces está saturada solo un momento: se intenta una vez más
            sleep(1);
            [$codigo, $cuerpo] = $this->llamar($peticion);
        }
        if ($codigo === 200) {
            $texto = json_decode($cuerpo, true)['choices'][0]['message']['content'] ?? null;
            if (is_string($texto) && $texto !== '') {
                return $texto;
            }
        }
        error_log("La IA ha respondido $codigo: " . $this->sinClave(substr($cuerpo, 0, 500)));
        throw new IAException(match (true) {
            $codigo === 429 => 'La IA ha llegado a su límite de usos. Prueba más tarde o hazlo a mano.',
            in_array($codigo, [400, 401, 403, 404], true) => 'La IA no está bien configurada.',
            default => 'La IA no responde ahora mismo. Prueba en un momento o hazlo a mano.',
        });
    }

    /** @return array [código HTTP, cuerpo]. El código es 0 si no se ha podido conectar. */
    private function llamar(string $peticion): array {
        $curl = curl_init(rtrim(getenv('IA_URL'), '/') . '/chat/completions');
        curl_setopt_array($curl, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $peticion,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Authorization: Bearer ' . getenv('IA_CLAVE')],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => self::SEGUNDOS_MAXIMOS,
        ]);
        $cuerpo = curl_exec($curl);
        return [curl_getinfo($curl, CURLINFO_RESPONSE_CODE), $cuerpo === false ? curl_error($curl) : $cuerpo];
    }

    /** Por si la respuesta de error repite la clave: no tiene que acabar en el registro. */
    private function sinClave(string $texto): string {
        $clave = (string)getenv('IA_CLAVE');
        return $clave === '' ? $texto : str_replace($clave, '***', $texto);
    }
}
