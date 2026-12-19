import { defineConfig } from 'astro/config';

export default defineConfig({
  // Trocar se o site ganhar domínio próprio (ex.: https://boebelbakery.com.br).
  // Usado em canonical, Open Graph e dados estruturados.
  site: 'https://boebel-bakery.boebel.workers.dev',
  devToolbar: { enabled: false },
});
