// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { site } from "./src/config";

// https://astro.build/config
export default defineConfig({
  site: site.url,
  integrations: [sitemap()],
  security: {
    // Política de segurança (CSP): o navegador só carrega scripts, frames e conexões destas origens
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://cloudflareinsights.com https://gateway.umami.is",
        "frame-src https://www.google.com",
        "form-action 'none'",
        "base-uri 'self'",
        "object-src 'none'",
      ],
      scriptDirective: {
        resources: ["'self'", "https://static.cloudflareinsights.com", "https://cloud.umami.is"],
      },
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
