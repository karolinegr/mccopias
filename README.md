# Site MultiCópias

Astro 7 + Tailwind 4, hospedado na Cloudflare (grátis). As páginas são estáticas
(rápidas e ótimas para SEO); só o envio do orçamento (`/api/orcamento`) roda no servidor
e manda o e-mail com os anexos usando o [Resend](https://resend.com).

---

# ✅ Checklist: tudo o que falta fazer

Siga na ordem: vários passos dependem dos anteriores (principalmente o domínio estar na Cloudflare).

## 1. Confirmar com a loja
- [ ] **Bairro**: é mesmo "Centro"? (uma lista de CEP diz "Parque Residencial Salgado Filho")
- [ ] **Ponto de referência**: "Pertinho do IFRS Campus Rio Grande" está bom?
- [ ] **Endereço do Hotmail** atual da loja (para o encaminhamento)
- [ ] Manter ou tirar **.zip e .rar** dos arquivos aceitos (ver [Segurança](#segurança))
- [ ] Combinar quem vai **apagar os arquivos recebidos em até 24h** (o site promete isso, ver passo 11)

## 2. Atualizar o código com o domínio
Em `src/config.ts` (ou peça para o Claude fazer):
- [ ] `url`: endereço final do site (ex.: `https://www.multicopias.com.br`)
- [ ] `email`: `contato@seudominio` (passa a aparecer no site)
- [ ] Depois do passo 6: `turnstileSiteKey`
- [ ] Depois do passo 7: `umamiWebsiteId`

## 3. Criar as contas (todas grátis)
- [ ] [Cloudflare](https://dash.cloudflare.com/sign-up): hospedagem, domínio, e-mail e anti-robô
- [ ] [Resend](https://resend.com): envio dos e-mails do formulário
- [ ] [Umami](https://umami.is): contagem de cliques
- [ ] **Gmail da loja** (ex.: `multicopias.riogrande@gmail.com`): vai ser a caixa central de e-mail.
  Ninguém precisa conhecer esse endereço.

## 4. Colocar o domínio na Cloudflare
- [ ] Cloudflare > **Add a domain** > digite o domínio > plano **Free**
- [ ] A Cloudflare mostra 2 *nameservers*. No site onde o domínio foi comprado (se for `.com.br`:
  [Registro.br](https://registro.br) > domínio > **Alterar servidores DNS**), troque pelos 2 da Cloudflare
- [ ] Esperar o e-mail da Cloudflare dizendo que o domínio está **ativo** (de minutos a algumas horas)

## 5. Verificar o domínio no Resend
- [ ] Resend > **Domains** > **Add domain** > seu domínio
- [ ] Criar os registros DNS que ele mostrar (o Resend oferece configurar sozinho na Cloudflare)
- [ ] Esperar ficar **Verified**
- [ ] Resend > **API Keys** > criar uma chave e guardar (vai ser usada nos passos 8 e 9)

## 6. Criar o anti-robô (Turnstile)
- [ ] Cloudflare > **Turnstile** > **Add widget**: nome "MultiCópias", domínio do site, modo **Managed**
- [ ] Copiar a **Site Key** para `turnstileSiteKey` em `src/config.ts`
- [ ] Guardar a **Secret Key** (vai no passo 8)

## 7. Criar o site no Umami
- [ ] Umami > **Add website** > domínio do site
- [ ] Copiar o **Website ID** para `umamiWebsiteId` em `src/config.ts`

## 8. Publicar o site
No terminal, dentro da pasta do projeto:
```bash
nvm use
npx wrangler login
npx wrangler secret put RESEND_API_KEY        # a chave do passo 5
npx wrangler secret put EMAIL_TO              # contato@seudominio
npx wrangler secret put EMAIL_FROM            # Site MultiCópias <orcamento@seudominio>
npx wrangler secret put TURNSTILE_SECRET_KEY  # a Secret Key do passo 6
npm run deploy
```
- [ ] Secrets cadastrados e `npm run deploy` sem erros
- [ ] Cloudflare > **Workers & Pages** > `multicopias` > **Settings > Domains & Routes** >
  **Add > Custom domain**: adicionar `seudominio` **e** `www.seudominio`
- [ ] Cloudflare > domínio > **Rules > Redirect Rules**: redirecionar a versão sem `www` para a com
  `www` (ou o contrário, mas igual ao `url` do passo 2), para o Google não ver dois sites

## 9. Configurar o e-mail da loja

```
contato@dominio ──(Cloudflare)──┐
                                 ├──► Gmail da loja ──► responde como contato@
Hotmail antigo ──(encaminhamento)┘
formulário do site ──► contato@ ─┘
```

- [ ] Cloudflare > domínio > **Email > Email Routing** > ativar
- [ ] **Routing rules** > criar `contato@seudominio` → Gmail da loja (confirmar no e-mail que chega no Gmail)
- [ ] **Hotmail** > ⚙️ Configurações > Email > **Encaminhamento** > ativar, colocar o Gmail e marcar
  **"Manter uma cópia"** (quem só conhece o e-mail antigo não se perde)
- [ ] **Gmail** > ⚙️ Ver todas as configurações > **Contas e importação** > **Enviar e-mail como** >
  Adicionar outro endereço:
  - Nome: `MultiCópias` · E-mail: `contato@seudominio`
  - SMTP: `smtp.resend.com` · Porta: `465` · Usuário: `resend` · Senha: a API key do Resend
  - Confirmar com o código que chega (ele cai no próprio Gmail)
- [ ] Ainda em "Enviar e-mail como": deixar `contato@` como **padrão** e marcar
  **"Sempre responder do endereço padrão"**

Limite do Resend grátis: **100 e-mails/dia** (3.000/mês), somando pedidos do site e respostas do Gmail.
Ao passar, os envios param até o dia seguinte (sem cobrança). O plano pago custa ~US$ 20/mês.

## 10. Ligar as proteções no painel da Cloudflare
- [ ] Domínio > **Security > Bots** > ativar **Bot Fight Mode**
- [ ] Domínio > **Security > WAF > Rate limiting rules** > criar regra:
  URI Path igual a `/api/orcamento` e método `POST` → **Block** com mais de **5 pedidos por minuto** por IP
- [ ] Domínio > **SSL/TLS > Edge Certificates** > **Always Use HTTPS** ligado

## 11. Combinar com a loja
- [ ] Os pedidos chegam no Gmail com os arquivos anexados. **Só imprimir depois que o cliente responder
  APROVADO** (o botão "Responder no WhatsApp" do e-mail já pede isso)
- [ ] **Apagar os e-mails com arquivos em até 24h** (no Gmail **e** a cópia no Hotmail, se houver).
  É uma promessa do site
- [ ] **Nunca clicar em "Habilitar conteúdo/macros"** em arquivos Word/Excel recebidos

## 12. Google (SEO)
- [ ] [Google Search Console](https://search.google.com/search-console) > adicionar o domínio
  (a verificação por DNS é rápida com a Cloudflare) > **Sitemaps** > enviar `sitemap-index.xml`
- [ ] **Perfil da Empresa no Google** (a ficha do Maps): colocar o **site novo** e o `contato@`
  (é o que mais traz cliente para negócio local)

## 13. Testar depois de publicar
- [ ] Abrir o site no **celular** e no **computador**
- [ ] Enviar um orçamento **com um PDF** → chega no Gmail com o anexo?
- [ ] Enviar um orçamento **com uma foto do iPhone** (.heic) → chega?
- [ ] **Responder** esse e-mail pelo Gmail → o cliente recebe de `contato@`?
- [ ] Mandar um e-mail **para o Hotmail antigo** → aparece no Gmail?
- [ ] Mandar um e-mail **para `contato@`** → aparece no Gmail? (olhar o Spam na primeira vez)
- [ ] Clicar no **WhatsApp**, **Ligar** e **Como chegar** → os eventos aparecem no Umami?
- [ ] Cloudflare > Workers > `multicopias` > **Logs**: aparece `orcamento_enviado`?
- [ ] Mandar o link do site **no WhatsApp** → aparece a imagem de prévia?

## Depois: rotina
- **Toda semana**: olhar o Umami (cliques no WhatsApp, orçamentos) e os Logs (procurar `erro_`)
- **Todo mês**: Search Console (o que as pessoas pesquisam) e Perfil da Empresa no Google
- **A cada poucos meses**: atualizar as dependências (`npm update`, depois `npm run build` e testar)

---

# Referência

## Rodar localmente

```bash
nvm use          # Node 24 (definido em .nvmrc)
npm install
npm run dev      # http://localhost:4321
```

Sem `.env` configurado, o formulário funciona (com chaves de teste do Turnstile) e o pedido
só aparece no terminal. Para testar o envio real: `cp .env.example .env` e preencha.

## Personalizar

Quase tudo fica em **`src/config.ts`**: nome, WhatsApp, endereço, horários, serviços,
tipos e limite de arquivos. Depois disso:

- `src/assets/loja.jpg`: foto da loja (aparece na seção de contato, otimizada no build)
- `public/og.png`: imagem que aparece ao compartilhar o link (1200×630)
- `public/favicon.svg`: ícone da aba
- Cores e fontes: `src/styles/global.css` (bloco `@theme`)

## Limites do upload
Até 10 arquivos e 25 MB no total, enviados como anexo no e-mail (ajustável em
`src/config.ts`; o Resend aceita até 40 MB por e-mail). Para arquivos maiores, o site
orienta o cliente a mandar pelo WhatsApp.

## Segurança

O que já vem protegido:
- **Robôs:** Turnstile (invisível para a maioria das pessoas) + campo-armadilha invisível.
  Sem a chave secreta em produção, o formulário recusa os envios (e registra `erro_config` nos logs).
- **Injeção de código:** tudo que o cliente digita é escapado antes de entrar no e-mail; quebras de
  linha são removidas de nome, telefone e nomes de arquivo; serviços fora da lista são descartados.
- **Arquivos:** só as extensões de `upload.extensions`, até 10 arquivos e 25 MB (envios maiores são
  recusados antes de serem lidos). Os arquivos **não ficam guardados no site**: vão só como anexo do e-mail.
- **CSRF:** o Astro recusa envios vindos de outros sites.
- **Navegador:** CSP (só carrega scripts do próprio site, Turnstile, Cloudflare Analytics e Umami) e
  cabeçalhos de segurança em `public/_headers`.
- **Segredos:** chaves só como *secrets* na Cloudflare, nunca no código.

Sobre `.zip`/`.rar`: podem esconder arquivos perigosos. Se a loja preferir, tire `zip` e `rar`
de `upload.extensions` em `src/config.ts`.

## Monitoramento

| O quê | Onde ver |
|---|---|
| Visitas, páginas, de onde vêm, celular x computador | **Umami** (ou Cloudflare **Web Analytics**, preenchendo `analyticsToken`). Nenhum dos dois usa cookies |
| Cliques em WhatsApp, Ligar, Como chegar, Pedir orçamento + orçamentos enviados | **Umami** > Events (tabela abaixo) |
| Pedidos de orçamento enviados, bloqueados e erros | Cloudflare **Workers > multicopias > Logs**: eventos `orcamento_enviado`, `orcamento_bloqueado`, `erro_envio`, `erro_config` |
| Cada e-mail enviado e se foi entregue | Painel do **Resend > Emails** |
| Robôs barrados | Cloudflare **Turnstile > Analytics** |
| O que as pessoas pesquisam no Google ("xerox rio grande"…) | **Google Search Console** |
| Ligações, rotas e cliques vindos do Google Maps | **Perfil da Empresa no Google** > Desempenho |

Eventos do Umami:

| Evento | Quando | Detalhe (`local`) |
|---|---|---|
| `whatsapp` | Clique em qualquer botão de WhatsApp | `topo`, `formulario`, `contato`, `flutuante` |
| `botao-orcamento` | Clique em "Pedir orçamento"/"Orçamento" | `topo`, `cabecalho` |
| `como-chegar` | Abriu o mapa/rota | |
| `ligar` | Tocou em "Ligar" | |
| `orcamento-enviado` | Formulário enviado com sucesso | `arquivos` = quantidade |
| `orcamento-erro` | Envio falhou | `status` |

O Umami só registra acessos no domínio de `url` em `src/config.ts`, com e sem `www`
(seus testes locais não contam).
