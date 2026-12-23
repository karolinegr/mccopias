import type { APIRoute } from "astro";
import { createTicket, readTicket } from "../../../lib/signing";
import { log } from "../../../lib/log";
import { turnstileError } from "../../../lib/turnstile";
import { TICKET_MINUTES, fileKey, filesError, safeFilename, uploadConfig } from "../../../lib/uploads";

export const prerender = false;

const fail = (error: string, status = 400) => Response.json({ ok: false, error }, { status });
const UNAVAILABLE = "Envio de arquivos indisponível no momento. Chame no WhatsApp!";
const MAX_JSON_BYTES = 32 * 1024;

// 1º passo: passa pelo anti-robô e recebe uma autorização assinada, válida só para estes arquivos e tamanhos
export const POST: APIRoute = async ({ request }) => {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_JSON_BYTES) return fail("Pedido inválido.", 413);
  let body: { token?: unknown; files?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Pedido inválido.");
  }
  const files = (Array.isArray(body?.files) ? body.files : []).map((f) => ({
    name: safeFilename(String(f?.name ?? "")),
    size: Number(f?.size),
  }));
  const invalid = filesError(files);
  if (invalid) return fail(invalid);

  const config = uploadConfig();
  if (!config) return fail(UNAVAILABLE, 500);
  const blocked = await turnstileError(String(body.token ?? ""), request.headers.get("cf-connecting-ip"));
  if (blocked) return fail(blocked.error, blocked.status);

  const ticket = { id: crypto.randomUUID(), expires: Date.now() + TICKET_MINUTES * 60_000, files };
  return Response.json({ ok: true, ticket: await createTicket(config.secret, ticket) });
};

// 2º passo: cada arquivo passa direto para o R2, sem ser carregado na memória do Worker (gasta pouca CPU)
export const PUT: APIRoute = async ({ request, url }) => {
  const config = uploadConfig();
  if (!config) return fail(UNAVAILABLE, 500);
  const ticket = await readTicket(config.secret, request.headers.get("x-autorizacao") ?? "");
  if (!ticket) return fail("O tempo para enviar os arquivos acabou. Envie o pedido de novo.", 403);
  const index = Number(url.searchParams.get("n") ?? NaN);
  const file = ticket.files[index];
  if (!file || !request.body) return fail("Arquivo inválido.");
  const length = request.headers.get("content-length");
  if (length !== null && Number(length) !== file.size) return fail(`O arquivo "${file.name}" mudou de tamanho. Escolha de novo.`);

  try {
    await config.bucket.put(fileKey(ticket.id, index), request.body.pipeThrough(new FixedLengthStream(file.size)), {
      customMetadata: { nome: encodeURIComponent(file.name.toWellFormed()) },
    });
  } catch (error) {
    log("erro_upload", { detalhe: String(error).slice(0, 300) });
    return fail(`Não conseguimos receber "${file.name}". Tente de novo.`, 502);
  }
  return Response.json({ ok: true });
};
