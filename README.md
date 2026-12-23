# MultiCópias: site de copiadora e papelaria

Site institucional de uma copiadora e papelaria em Rio Grande/RS. Foco em **celular**, **SEO local** e em
levar a pessoa direto para o **WhatsApp** da loja, com páginas estáticas e custo zero de hospedagem.

<p align="center">
  <img src="docs/screenshot-desktop.webp" alt="Página inicial no computador" width="72%">
  &nbsp;
  <img src="docs/screenshot-mobile.webp" alt="Página inicial no celular" width="22%">
</p>

## Destaques

- **Pedido pelo WhatsApp:** todos os botões abrem a conversa com a loja com a mensagem já iniciada. Tocar em
  um serviço já manda o nome dele.
- **Pouco texto:** a página mostra o essencial (serviços, como pedir, onde fica) para quem só passa o olho.
- **SEO local:** HTML estático, dados estruturados (endereço, horário, serviços, foto),
  sitemap, robots, Open Graph e títulos/descrições pensados para buscas como "xerox Rio Grande".
- **Segurança:** sem servidor, formulário ou dados de clientes guardados. A CSP só libera o próprio site e o
  mapa do Google.
- **Visual próprio:** laranja da loja com as cores da impressão (CMYK), impressora animada no topo e um desenho
  para cada serviço, tudo em SVG no próprio HTML. Contraste AA e `prefers-reduced-motion`.
- **Desempenho:** quase nenhum JavaScript no cliente, fotos convertidas para WebP em vários tamanhos no build
  e fontes auto-hospedadas.

## Stack

| | |
|---|---|
| Framework | [Astro 7](https://astro.build) (páginas estáticas) |
| Estilo | [Tailwind CSS 4](https://tailwindcss.com) |
| Hospedagem | [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/) (só arquivos estáticos) |
| Ícones / fontes | [Lucide](https://lucide.dev) · Bricolage Grotesque e Inter (Fontsource) |

## Estrutura

```
src/
├── config.ts              # dados do negócio, serviços, textos: quase tudo se edita aqui
├── components/            # seções da página (Hero, Services, HowItWorks, Contact…)
├── layouts/Layout.astro   # <head>, SEO, dados estruturados
├── pages/
│   ├── index.astro
│   ├── 404.astro
│   └── robots.txt.ts
├── assets/                # foto da fachada (otimizada no build)
└── styles/global.css      # tema (cores, fontes) e componentes base
public/                    # favicon, imagem de compartilhamento, _headers
wrangler.jsonc             # nome do projeto e pasta publicada na Cloudflare
```

## Rodar localmente

```bash
nvm use          # Node 24 (definido em .nvmrc)
npm install
npm run dev      # http://localhost:4321  (use `npm run dev -- --host` para abrir no celular)
```

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | gera o site em `dist/` |
| `npm run preview` | mostra localmente a versão de produção |
| `npm run check` | checagem de tipos |
| `npm run deploy` | build + publicação na Cloudflare |

## Configuração

Tudo fica em `src/config.ts`: nome, títulos para o Google, contatos, endereço, horários, serviços e mensagem
inicial do WhatsApp.

## Publicar

1. **Domínio na Cloudflare:** adicionar o domínio e apontar os *nameservers*.
2. **Deploy**, de um destes jeitos:
   - **Pelo painel, sem computador:** *Workers & Pages > Create application > GitHub*, escolher este
     repositório e usar `npm run build` como *build command* e `npx wrangler deploy` como *deploy command*.
     Cada mudança na branch principal publica o site de novo.
   - **Pelo terminal:** `npx wrangler login` e `npm run deploy`.
3. **Domínio:** *Workers & Pages > multicopias > Settings > Domains & Routes*:
   adicionar o domínio com e sem `www` e criar uma *Redirect Rule* para a versão canônica (`url`).
4. **Painel da Cloudflare:** *Always Use HTTPS*.
5. **Google**, que é o que mais ajuda a loja a ser encontrada:
   - **Perfil da Empresa:** link do site, categorias de copiadora e papelaria, horário, fotos e pedidos de
     avaliação. Nome, endereço e telefone devem ficar iguais aos do site.
   - **Search Console:** verificar o domínio e enviar `sitemap-index.xml`. Mostra o que as pessoas buscaram.

Se o deploy reclamar de `dist/server/wrangler.json`, apague a pasta `.wrangler`: ela é de uma versão antiga do projeto.

## Segurança

- **CSP:** hashes gerados no build (`security.csp` em `astro.config.ts`). Um script, imagem ou serviço de outro
  domínio só funciona se for liberado ali.
- **Cabeçalhos:** `public/_headers` (HSTS, proteção contra iframe, `nosniff`, `Referrer-Policy`, `Permissions-Policy`).
- **Dependências:** `npm audit fix` de tempos em tempos. O `overrides` do `package.json` traz a correção de dois
  pacotes do `svgo` (usado pelo Astro no build) e pode sair quando o `svgo` atualizar os dele.

---

Desenvolvido por Karol para a MultiCópias. Marca, textos, fotos e dados do negócio pertencem ao cliente.
