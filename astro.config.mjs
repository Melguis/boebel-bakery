import { defineConfig } from 'astro/config';

export default defineConfig({
  // TROCAR quando o endereço real existir (ex.: https://boebelbakery.com.br).
  // Usado em canonical, Open Graph e dados estruturados.
  site: 'https://boebel-bakery.pages.dev',
  devToolbar: { enabled: false },
});
