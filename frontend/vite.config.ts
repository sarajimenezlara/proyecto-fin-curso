import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // El navegador solo habla con Vite, y Vite pasa /api a PHP.
    // Así la cookie de sesión funciona sin configurar CORS.
    proxy: { "/api": process.env.API_URL ?? "http://localhost:8080" },
  },
});
