import type { APIRoute } from "astro";
import { RESEND_API_KEY, EMAIL_TO, EMAIL_FROM } from "astro:env/server";
import { serviceOptions } from "../../config";
import { isValidEmail, isValidPhone, nationalPhone } from "../../lib/contact";
import { log } from "../../lib/log";
import { quoteHtml, quoteSubject, type Quote } from "../../lib/quote-email";
import { readTicket, type Ticket } from "../../lib/signing";
import { turnstileError } from "../../lib/turnstile";
import { downloadLinks, linksExpireAt, uploadConfig } from "../../lib/uploads";

// Esta rota roda no servidor (as demais páginas são estáticas)
export const prerender = false;

// Só texto: os arquivos vão antes, por /api/arquivos
const MAX_BODY_BYTES = 128 * 1024;

// Remove caracteres de controle (inclusive quebras de linha) de campos de uma linha só
const oneLine = (value: string) => value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
// Na mensagem, mantém quebras de linha e remove o resto
const multiLine = (value: string) => value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
const field = (data: FormData, key: string, max: number) => oneLine(String(data.get(key) ?? "")).slice(0, max);

export const POST: APIRoute = async ({ request, redirect, url }) => {
  const wantsJson = request.headers.get("accept")?.includes("application/json");
  const fail = (error: string, status = 400) =>
    wantsJson ? Response.json({ ok: false, error }, { status }) : new Response(error, { status });
  const done = () => (wantsJson ? Response.json({ ok: true }) : redirect("/obrigado", 303));

  const filesRefused = "Não foi possível enviar os arquivos por aqui. Recarregue a página ou chame no WhatsApp.";
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    log("orcamento_bloqueado", { motivo: "tamanho" });
    return fail(filesRefused, 413);
  }

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return fail("Não foi possível ler o formulário.");
  }

  // Robôs preenchem o campo invisível: fingimos sucesso e descartamos
  if (field(data, "website", 200)) {
    log("orcamento_bloqueado", { motivo: "honeypot" });
    return done();
  }

  // Sem o script da página, os arquivos viriam no próprio formulário: avisa em vez de descartar em silêncio
  if (data.getAll("arquivos").some((f) => f instanceof File && f.size > 0)) return fail(filesRefused);

  // Com anexos, o anti-robô já foi conferido ao emitir a autorização; sem anexos, é conferido aqui
  const ticketValue = String(data.get("autorizacao") ?? "");
  let ticket: Ticket | null = null;
  let files: Quote["arquivos"] = [];
  if (ticketValue) {
    const config = uploadConfig();
    if (!config) return fail("Envio indisponível no momento. Chame no WhatsApp!", 500);
    ticket = await readTicket(config.secret, ticketValue);
    if (!ticket) return fail("O tempo para enviar os arquivos acabou. Envie o pedido de novo.", 403);
    const links = await downloadLinks(ticket, url.origin, config);
    if (!links) return fail("Algum arquivo não chegou inteiro. Envie o pedido de novo.");
    files = links;
  } else {
    const blocked = await turnstileError(String(data.get("cf-turnstile-response") ?? ""), request.headers.get("cf-connecting-ip"));
    if (blocked) return fail(blocked.error, blocked.status);
  }

  const quote: Quote = {
    nome: field(data, "nome", 100),
    preferencia: data.get("preferencia") === "email" ? "email" : "whatsapp",
    telefone: field(data, "telefone", 20),
    email: field(data, "email", 120),
    servicos: data
      .getAll("servicos")
      .map((s) => String(s))
      .filter((s) => serviceOptions.includes(s)),
    mensagem: multiLine(String(data.get("mensagem") ?? "")).slice(0, 3000),
    arquivos: files,
    linksAte: ticket ? linksExpireAt(ticket) : 0,
  };

  if (!quote.nome) return fail("Informe seu nome.");
  if (quote.mensagem.length < 5) return fail("Descreva o que você precisa (quantidade, cor, frente e verso…).");
  // O canal escolhido é obrigatório; o outro é opcional, mas se vier precisa ser válido
  const phoneOk = isValidPhone(nationalPhone(quote.telefone));
  if (quote.preferencia === "whatsapp" && !phoneOk) return fail("Informe um WhatsApp válido com DDD.");
  if (quote.preferencia === "email" && !quote.email) return fail("Informe seu e-mail para receber o orçamento.");
  if (quote.telefone && !phoneOk) return fail("WhatsApp inválido: confira o DDD e o número.");
  if (quote.email && !isValidEmail(quote.email)) return fail("E-mail inválido.");

  const stats = { preferencia: quote.preferencia, servicos: quote.servicos, arquivos: files.length, mb: +(files.reduce((sum, f) => sum + f.size, 0) / 1024 / 1024).toFixed(1) };

  if (!RESEND_API_KEY || !EMAIL_TO) {
    if (import.meta.env.DEV) {
      // Em desenvolvimento sem chave configurada: só mostra no terminal
      console.log("[orçamento] RESEND_API_KEY/EMAIL_TO ausentes, e-mail não enviado:", quote);
      return done();
    }
    log("erro_config", { motivo: "RESEND_API_KEY ou EMAIL_TO ausente" });
    return fail("Envio indisponível no momento. Chame no WhatsApp!", 500);
  }

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
        // Cada autorização de anexos vale para um e-mail só, mesmo se for reaproveitada
        ...(ticket && { "Idempotency-Key": ticket.id }),
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: EMAIL_TO.split(",").map((e) => e.trim()).filter(Boolean),
        reply_to: quote.email || undefined,
        subject: quoteSubject(quote),
        html: quoteHtml(quote),
      }),
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    log("erro_envio", { status: 0, detalhe: String(error).slice(0, 300), ...stats });
    return fail("Não conseguimos enviar agora. Tente de novo ou chame no WhatsApp.", 502);
  }

  if (!response.ok) {
    log("erro_envio", { status: response.status, detalhe: (await response.text()).slice(0, 300), ...stats });
    return fail("Não conseguimos enviar agora. Tente de novo ou chame no WhatsApp.", 502);
  }

  log("orcamento_enviado", stats);
  return done();
};
