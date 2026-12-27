<?php
class db {
    // Los datos de conexión llegan del .env a través de docker-compose.yml
    public function connect(): mysqli {
        foreach (['DB_HOST', 'DB_USER', 'DB_PASS', 'DB_NAME'] as $variable) {
            if (!getenv($variable)) {
                throw new RuntimeException("Falta la variable $variable");
            }
        }
        $conn = new mysqli(
            getenv('DB_HOST'),
            getenv('DB_USER'),
            getenv('DB_PASS'),
            getenv('DB_NAME')
        );
        // Para que tildes y ñ se guarden y se lean bien
        $conn->set_charset('utf8mb4');
        return $conn;
    }
}
