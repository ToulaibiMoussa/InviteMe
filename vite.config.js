import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite + React + Tailwind CSS v4.
// En développement local complet : lancer `npm run dev:worker` (port 8787),
// Vite relaie alors /api vers le Worker (voir server.proxy ci-dessous).
// En production, le Worker Cloudflare sert à la fois les assets du build
// et l'API : même origine, aucun CORS à gérer.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    // Aperçu du bac à sable (hôte *.e2b.app) : dev uniquement, sans effet sur
    // le déploiement Cloudflare, qui sert le build statique.
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    // Même raison que pour `server` : aperçus *.e2b.app (aucun effet sur
    // le déploiement Cloudflare, qui sert le build statique).
    allowedHosts: true,
  },
  build: {
    // three.js est lourd : il est importé paresseusement (React.lazy dans
    // Landing.jsx), donc Vite le place automatiquement dans un chunk séparé
    // chargé à la demande — le texte de la page s'affiche sans attendre la 3D.
  },
});
