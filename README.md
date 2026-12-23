# MultiCópias: site de copiadora e papelaria

Site institucional de uma copiadora e papelaria em Rio Grande/RS. Foco em **celular**, **SEO local** e em
levar a pessoa direto para o **WhatsApp** da loja, com páginas estáticas e custo zero de hospedagem.

<p align="center">
  <img src="docs/screenshot-desktop.webp" alt="Página inicial no computador" width="72%">
  &nbsp;
  <img src="docs/screenshot-mobile.webp" alt="Página inicial no celular" width="22%">
</p>

## Destaques

- **Pedido pelo WhatsApp:** todos os botões abrem a conversa com a loja com a mensagem já iniciada. Uma lista
  curta lembra o que contar (quantidade, cor, prazo) para o orçamento sair mais rápido.
- **SEO local:** HTML estático, dados estruturados `LocalBusiness` (endereço, horário, geo),
  sitemap, robots, Open Graph e títulos/descrições pensados para buscas como "xerox Rio Grande".
- **Segurança:** sem servidor, formulário ou dados de clientes guardados. CSP gerada pelo Astro com hashes e
  cabeçalhos de segurança.
- **Monitoramento sem cookies:** Umami para cliques (WhatsApp, ligar, rota).
- **Visual próprio:** paleta laranja/marrom da loja com detalhes CMYK, ilustração em SVG inline,
  tipografia variável auto-hospedada, contraste AA nos botões e `prefers-reduced-motion`.
- **Desempenho:** quase nenhum JavaScript no cliente, fotos convertidas para WebP em vários tamanhos no build
  e fontes auto-hospedadas.

## Stack

| | |
|---|---|
| Framework | [Astro 7](https://astro.build) (páginas estáticas) |
| Estilo | [Tailwind CSS 4](https://tailwindcss.com) |
| Hospedagem | [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/) (só arquivos estáticos) |
| Analytics | [Umami](https://umami.is) e/ou Cloudflare Web Analytics |
| Ícones / fontes | [Lucide](https://lucide.dev) · Bricolage Grotesque e Inter (Fontsource) |

## Estrutura

```
src/
├── config.ts              # dados do negócio, serviços, textos: quase tudo se edita aqui
├── components/            # seções da página (Hero, Services, Quote, Contact…)
├── layouts/Layout.astro   # <head>, SEO, dados estruturados, scripts de analytics
├── pages/
│   ├── index.astro
│   ├── 404.astro
│   └── robots.txt.ts
├── assets/loja.jpg        # foto da fachada (otimizada no build)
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

### Conteúdo (`src/config.ts`)
Nome, contatos, endereço, horários, serviços, mensagem inicial do WhatsApp e textos de destaque.

### Chaves públicas (`src/config.ts`)
`umamiWebsiteId` e `analyticsToken` aparecem no HTML por natureza e não dão acesso a nada sozinhas.
Vazias = recurso desligado.

## Publicar

1. **Domínio na Cloudflare:** adicionar o domínio e apontar os *nameservers*.
2. **Umami (opcional):** adicionar o site e copiar o Website ID para `src/config.ts`.
3. **Deploy**, de um destes jeitos:
   - **Pelo painel, sem computador:** *Workers & Pages > Create application > GitHub*, escolher este
     repositório e usar `npm run build` como *build command* e `npx wrangler deploy` como *deploy command*.
     Cada mudança na branch principal publica o site de novo.
   - **Pelo terminal:** `npx wrangler login` e `npm run deploy`.
4. **Domínio:** *Workers & Pages > multicopias > Settings > Domains & Routes*:
   adicionar o domínio com e sem `www` e criar uma *Redirect Rule* para a versão canônica (`url`).
5. **Painel da Cloudflare:** *Always Use HTTPS*.
6. **Google:** Search Console (enviar `sitemap-index.xml`) e Perfil da Empresa apontando para o site.

Se o deploy reclamar de `dist/server/wrangler.json`, apague a pasta `.wrangler`: ela é de uma versão antiga do projeto.

## Segurança

- **Navegador:** CSP com hashes gerados no build (`security.csp`) e cabeçalhos em `public/_headers`
  (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS).

## Monitoramento

| O quê | Onde |
|---|---|
| Visitas, origem, dispositivos | Umami (ou Cloudflare Web Analytics) |
| Cliques nos botões | Umami > Events |
| Buscas no Google | Google Search Console |

Eventos do Umami (marcados com `data-umami-event` no HTML):

| Evento | Quando | Detalhe |
|---|---|---|
| `whatsapp` | clique em qualquer botão de WhatsApp | `local`: `cabecalho`, `topo`, `orcamento`, `contato`, `flutuante` |
| `como-chegar` | abriu a rota no mapa | |
| `ligar` | tocou em "Ligar" | |

---

Desenvolvido por Karol para a MultiCópias. Marca, textos, fotos e dados do negócio pertencem ao cliente.
