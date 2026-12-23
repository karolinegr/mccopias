// @ts-check
import { defineConfig, envField } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { site } from "./src/config";

// https://astro.build/config
export default defineConfig({
  site: site.url,
  // Páginas são estáticas (rápidas e ótimas para SEO); só /api/orcamento roda no servidor.
  adapter: cloudflare({ imageService: "compile" }),
  session: false,
  integrations: [sitemap({ filter: (page) => !page.includes("/obrigado") })],
  security: {
    // Política de segurança (CSP): o navegador só carrega scripts, frames e conexões destas origens
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://cloudflareinsights.com https://gateway.umami.is",
        "frame-src https://challenges.cloudflare.com https://www.google.com",
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
      ],
      scriptDirective: {
        resources: [
          "'self'",
          "https://challenges.cloudflare.com",
          "https://static.cloudflareinsights.com",
          "https://cloud.umami.is",
        ],
      },
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
      // Quem recebe os pedidos de orçamento (pode separar vários por vírgula)
      EMAIL_TO: envField.string({ context: "server", access: "secret", optional: true }),
      // Chave secreta do Turnstile (anti-robô da Cloudflare)
      TURNSTILE_SECRET_KEY: envField.string({ context: "server", access: "secret", optional: true }),
      // Assina as autorizações de upload e os links de download dos anexos (qualquer texto longo e aleatório)
      UPLOAD_SECRET: envField.string({ context: "server", access: "secret", optional: true }),
      EMAIL_FROM: envField.string({
        context: "server",
        access: "secret",
        default: "Site MultiCópias <onboarding@resend.dev>",
      }),
    },
  },
});
