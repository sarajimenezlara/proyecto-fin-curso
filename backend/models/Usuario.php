<?php
class Usuario {
    public function __construct(
        private int $id,
        private string $nombre,
        private string $email,
        private string $passwordHash,
        private string $rol = 'usuario',
        private bool $activo = true,
        private ?string $creadoEn = null
    ) {}

    public function getId(): int { return $this->id; }
    public function getNombre(): string { return $this->nombre; }
    public function getEmail(): string { return $this->email; }
    public function getPasswordHash(): string { return $this->passwordHash; }
    public function getRol(): string { return $this->rol; }
    public function isActivo(): bool { return $this->activo; }

    /** Datos que se pueden enviar a React. La contraseña cifrada nunca sale de PHP. */
    public function toArray(): array {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'email' => $this->email,
            'rol' => $this->rol,
            'activo' => $this->activo,
            'creado_en' => $this->creadoEn,
        ];
    }
}
