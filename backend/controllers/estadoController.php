<?php
require_once __DIR__ . '/mainController.php';
require_once __DIR__ . '/../db.php';

/** Comprueba que la API y la base de datos funcionan. */
class EstadoController extends MainController {
    public function run(string $action): void {
        if ($action !== '') {
            $this->noEncontrado();
        }
        $conn = (new db())->connect();
        $total = $conn->query('SELECT COUNT(*) AS total FROM festival')->fetch_assoc();
        $this->json(['api' => true, 'festivales' => (int)$total['total']]);
    }
}
