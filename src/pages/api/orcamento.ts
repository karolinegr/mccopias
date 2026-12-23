import type { APIRoute } from "astro";
import { RESEND_API_KEY, EMAIL_TO, EMAIL_FROM, TURNSTILE_SECRET_KEY } from "astro:env/server";
import { serviceOptions, upload } from "../../config";
import { isValidEmail, isValidPhone, nationalPhone } from "../../lib/contact";
import { quoteHtml, quoteSubject, type Quote } from "../../lib/quote-email";

// Esta rota roda no servidor (as demais páginas são estáticas)
export const prerender = false;

// Chave de teste oficial da Cloudflare: aprova qualquer token. Só é usada em desenvolvimento.
const TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";
const MAX_BODY_BYTES = (upload.maxTotalMB + 1) * 1024 * 1024;

// Remove caracteres de controle (inclusive quebras de linha) de campos de uma linha só
const oneLine = (value: string) => value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
// Na mensagem, mantém quebras de linha e remove o resto
const multiLine = (value: string) => value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
// Nome de arquivo sem barras nem caracteres de controle
const safeFilename = (name: string) => oneLine(name).replace(/[\/\\]+/g, "_").slice(-120) || "arquivo";

const field = (data: FormData, key: string, max: number) => oneLine(String(data.get(key) ?? "")).slice(0, max);

// Registros estruturados: aparecem em Workers > Logs no painel da Cloudflare (sem dados pessoais)
const log = (evento: string, info: Record<string, unknown> = {}) => console.log(JSON.stringify({ evento, ...info }));

async function verifyTurnstile(secret: string, token: string, ip: string | null) {
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10_000),
    });
    const result = (await res.json()) as { success?: boolean };
    return result.success === true;
  } catch {
    return false;
  }
}

export const POST: APIRoute = async ({ request, redirect }) => {
  const wantsJson = request.headers.get("accept")?.includes("application/json");
  const fail = (error: string, status = 400) =>
    wantsJson ? Response.json({ ok: false, error }, { status }) : new Response(error, { status });
  const done = () => (wantsJson ? Response.json({ ok: true }) : redirect("/obrigado", 303));

  // Recusa envios grandes demais antes de ler o conteúdo
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    log("orcamento_bloqueado", { motivo: "tamanho" });
    return fail(`Os arquivos passam de ${upload.maxTotalMB} MB. Para arquivos grandes, chame no WhatsApp.`, 413);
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

  // Anti-robô (Turnstile)
  const turnstileSecret = TURNSTILE_SECRET_KEY || (import.meta.env.DEV ? TURNSTILE_TEST_SECRET : undefined);
  if (!turnstileSecret) {
    log("erro_config", { motivo: "TURNSTILE_SECRET_KEY ausente" });
    return fail("Envio indisponível no momento. Chame no WhatsApp!", 500);
  }
  const token = String(data.get("cf-turnstile-response") ?? "");
  if (!token || !(await verifyTurnstile(turnstileSecret, token, request.headers.get("cf-connecting-ip")))) {
    log("orcamento_bloqueado", { motivo: "turnstile" });
    return fail("Não conseguimos confirmar que você não é um robô. Recarregue a página e tente de novo.", 403);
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
    arquivos: [],
  };

  if (!quote.nome) return fail("Informe seu nome.");
  if (quote.mensagem.length < 5) return fail("Descreva o que você precisa (quantidade, cor, frente e verso…).");
  // O canal escolhido é obrigatório; o outro é opcional, mas se vier precisa ser válido
  const phoneOk = isValidPhone(nationalPhone(quote.telefone));
  if (quote.preferencia === "whatsapp" && !phoneOk) return fail("Informe um WhatsApp válido com DDD.");
  if (quote.preferencia === "email" && !quote.email) return fail("Informe seu e-mail para receber o orçamento.");
  if (quote.telefone && !phoneOk) return fail("WhatsApp inválido: confira o DDD e o número.");
  if (quote.email && !isValidEmail(quote.email)) return fail("E-mail inválido.");

  const files = data.getAll("arquivos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > upload.maxFiles) return fail(`Envie no máximo ${upload.maxFiles} arquivos.`);
  const totalSize = files.reduce((sum, f) => sum + f.size, 0);
  if (totalSize > upload.maxTotalMB * 1024 * 1024) return fail(`Os arquivos passam de ${upload.maxTotalMB} MB.`, 413);
  for (const file of files) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!upload.extensions.includes(ext)) return fail(`Tipo de arquivo não aceito: ${safeFilename(file.name)}`);
  }
  quote.arquivos = files.map((f) => ({ name: safeFilename(f.name), size: f.size }));

  const stats = { preferencia: quote.preferencia, servicos: quote.servicos, arquivos: files.length, mb: +(totalSize / 1024 / 1024).toFixed(1) };

  if (!RESEND_API_KEY || !EMAIL_TO) {
    if (import.meta.env.DEV) {
      // Em desenvolvimento sem chave configurada: só mostra no terminal
      console.log("[orçamento] RESEND_API_KEY/EMAIL_TO ausentes, e-mail não enviado:", quote);
      return done();
    }
    log("erro_config", { motivo: "RESEND_API_KEY ou EMAIL_TO ausente" });
    return fail("Envio indisponível no momento. Chame no WhatsApp!", 500);
  }

  const attachments = await Promise.all(
    files.map(async (file) => ({
      filename: safeFilename(file.name),
      // toBase64 nativo: o limite de CPU do Worker é curto e arquivos grandes pesam
      content: new Uint8Array(await file.arrayBuffer()).toBase64(),
    })),
  );

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: EMAIL_TO.split(",").map((e) => e.trim()).filter(Boolean),
        reply_to: quote.email || undefined,
        subject: quoteSubject(quote),
        html: quoteHtml(quote),
        attachments,
      }),
      signal: AbortSignal.timeout(60_000),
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
