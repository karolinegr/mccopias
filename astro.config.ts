import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { site } from "./src/config";

// https://astro.build/config
export default defineConfig({
  site: site.url,
  integrations: [sitemap()],
  security: {
    // Política de segurança (CSP): bloqueia tudo o que não for do próprio site
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        "connect-src 'self'",
        "form-action 'none'",
        "base-uri 'none'",
      ],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
