# MultiCópias: site de copiadora e papelaria

Site institucional e de orçamentos para uma copiadora e papelaria em Rio Grande/RS.
Foco em **celular**, **SEO local** e em transformar visitas em pedidos (formulário com
anexos e WhatsApp), com páginas estáticas, servidor mínimo e custo zero de hospedagem.

<p align="center">
  <img src="docs/screenshot-desktop.webp" alt="Página inicial no computador" width="72%">
  &nbsp;
  <img src="docs/screenshot-mobile.webp" alt="Página inicial no celular" width="22%">
</p>

## Destaques

- **Formulário de orçamento com anexos:** o cliente escolhe receber a resposta por WhatsApp
  ou e-mail (só o campo escolhido aparece e é obrigatório). Aceita até 10 arquivos/25 MB,
  com arrastar e soltar e barra de progresso de upload. Funciona como *progressive enhancement*.
- **E-mail para a loja** com os anexos, o canal preferido em destaque e botão que abre a conversa
  no WhatsApp do cliente com a mensagem já iniciada.
- **SEO local:** HTML estático, dados estruturados `LocalBusiness` (endereço, horário, geo),
  sitemap, robots, Open Graph e títulos/descrições pensados para buscas como "xerox Rio Grande".
- **Segurança:** anti-robô Cloudflare Turnstile, validação e sanitização no servidor,
  CSP gerada pelo Astro com hashes, cabeçalhos de segurança e proteção CSRF.
- **Monitoramento sem cookies:** Umami para cliques (WhatsApp, ligar, rota, orçamento) e
  logs estruturados de cada envio no Cloudflare Workers.
- **Visual próprio:** paleta laranja/marrom da loja com detalhes CMYK, ilustração em SVG inline,
  tipografia variável auto-hospedada, contraste AA nos botões e `prefers-reduced-motion`.
- **Desempenho:** sem framework de UI no cliente (JS só no formulário), fotos convertidas para
  WebP em vários tamanhos no build e fontes auto-hospedadas.

## Stack

| | |
|---|---|
| Framework | [Astro 7](https://astro.build) (páginas estáticas + 1 rota no servidor) |
| Estilo | [Tailwind CSS 4](https://tailwindcss.com) |
| Hospedagem | [Cloudflare Workers](https://workers.cloudflare.com) (adapter `@astrojs/cloudflare`) |
| E-mail | [Resend](https://resend.com) (API HTTP) |
| Anti-robô | [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) |
| Analytics | [Umami](https://umami.is) e/ou Cloudflare Web Analytics |
| Ícones / fontes | [Lucide](https://lucide.dev) · Bricolage Grotesque e Inter (Fontsource) |

## Estrutura

```
src/
├── config.ts              # dados do negócio, serviços, chaves públicas: quase tudo se edita aqui
├── components/            # seções da página (Hero, Services, QuoteForm, Contact…)
├── layouts/Layout.astro   # <head>, SEO, dados estruturados, scripts de analytics
├── lib/quote-email.ts     # HTML do e-mail enviado para a loja
├── pages/
│   ├── index.astro
│   ├── obrigado.astro     # confirmação para envio sem JavaScript
│   ├── robots.txt.ts
│   └── api/orcamento.ts   # recebe o formulário, valida e envia o e-mail
├── assets/loja.jpg        # foto da fachada (otimizada no build)
└── styles/global.css      # tema (cores, fontes) e componentes base
public/                    # favicon, imagem de compartilhamento, _headers
```

## Rodar localmente

```bash
nvm use          # Node 24 (definido em .nvmrc)
npm install
npm run dev      # http://localhost:4321  (use `npm run dev -- --host` para abrir no celular)
```

Sem `.env`, o formulário funciona com as chaves de teste do Turnstile e o pedido só aparece
no terminal. Para testar o envio real: `cp .env.example .env` e preencha.

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | gera o site em `dist/` |
| `npm run preview` | roda a versão de produção localmente (inclui a CSP) |
| `npm run check` | checagem de tipos |
| `npm run deploy` | build + publicação na Cloudflare |

## Configuração

### Conteúdo (`src/config.ts`)
Nome, contatos, endereço, horários, serviços, textos de destaque, tipos e limites de arquivo.
Para esconder um serviço do formulário (mas manter no site), use `hideInForm: true`.

### Variáveis secretas
Ficam só na Cloudflare (`npx wrangler secret put NOME`) ou no `.env` local, **nunca no código**:

| Variável | Para quê |
|---|---|
| `RESEND_API_KEY` | envio dos e-mails |
| `EMAIL_TO` | quem recebe os pedidos (aceita vários, separados por vírgula) |
| `EMAIL_FROM` | remetente, de um domínio verificado no Resend |
| `TURNSTILE_SECRET_KEY` | validação do anti-robô (obrigatória em produção) |

### Chaves públicas (`src/config.ts`)
`turnstileSiteKey`, `umamiWebsiteId` e `analyticsToken` aparecem no HTML por natureza e
não dão acesso a nada sozinhas. Vazias = recurso desligado (o Turnstile usa a chave de teste).

## Publicar

1. **Domínio na Cloudflare:** adicionar o domínio e apontar os *nameservers*.
2. **Resend:** verificar o domínio (registros DNS) e criar uma API key.
3. **Turnstile:** criar um widget (modo *Managed*) para o domínio e copiar a Site Key para `src/config.ts`.
4. **Umami (opcional):** adicionar o site e copiar o Website ID para `src/config.ts`.
5. **Secrets e deploy:**
   ```bash
   npx wrangler login
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put EMAIL_TO
   npx wrangler secret put EMAIL_FROM
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npm run deploy
   ```
6. **Domínio no Worker:** *Workers & Pages > multicopias > Settings > Domains & Routes*:
   adicionar o domínio com e sem `www` e criar uma *Redirect Rule* para a versão canônica (`url`).
7. **Painel da Cloudflare:** *Bot Fight Mode*, uma *Rate limiting rule* para `POST /api/orcamento`
   e *Always Use HTTPS*.
8. **Google:** Search Console (enviar `sitemap-index.xml`) e Perfil da Empresa apontando para o site.

## Segurança

- **Robôs:** Turnstile (invisível para a maioria das pessoas) + campo-armadilha. Sem a chave
  secreta em produção, os envios são recusados (fail-closed) e registrados como `erro_config`.
- **Entrada do usuário:** escapada no HTML do e-mail; caracteres de controle e quebras de linha
  removidos de campos de uma linha e nomes de arquivo (evita injeção de cabeçalho); serviços
  validados contra uma lista; e-mail/telefone validados conforme o canal escolhido.
- **Arquivos:** lista de extensões permitidas, limite de quantidade e tamanho (envios grandes
  recusados antes de serem lidos). Nada é armazenado no servidor: os arquivos só seguem anexados.
- **CSRF:** `security.checkOrigin` do Astro.
- **Navegador:** CSP com hashes gerados no build (`security.csp`) e cabeçalhos em `public/_headers`
  (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS).

## Monitoramento

| O quê | Onde |
|---|---|
| Visitas, origem, dispositivos | Umami (ou Cloudflare Web Analytics) |
| Cliques nos botões e orçamentos enviados | Umami > Events |
| Envios, bloqueios e erros do formulário | Cloudflare Workers > Logs |
| Entrega de cada e-mail | Painel do Resend |
| Robôs barrados | Cloudflare Turnstile > Analytics |
| Buscas no Google | Google Search Console |

Eventos do Umami (marcados com `data-umami-event` no HTML):

| Evento | Quando | Detalhe |
|---|---|---|
| `whatsapp` | clique em qualquer botão de WhatsApp | `local`: `topo`, `formulario`, `contato`, `flutuante` |
| `botao-orcamento` | clique em "Pedir orçamento" | `local`: `topo`, `cabecalho` |
| `como-chegar` | abriu a rota no mapa | |
| `ligar` | tocou em "Ligar" | |
| `orcamento-enviado` | formulário enviado | `arquivos` |
| `orcamento-erro` | falha no envio | `status` |

Eventos nos logs do Worker: `orcamento_enviado`, `orcamento_bloqueado` (`motivo`),
`erro_envio`, `erro_config`, todos sem dados pessoais.

---

Desenvolvido por Karol para a MultiCópias. Marca, textos, fotos e dados do negócio pertencem ao cliente.
