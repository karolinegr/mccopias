import { env } from "cloudflare:workers";
import { UPLOAD_SECRET } from "astro:env/server";
import { upload } from "../config";
import { log } from "./log";
import { signDownload, type Ticket, type UploadFile } from "./signing";

export const TICKET_MINUTES = 120; // tempo para concluir o envio, mesmo em internet lenta
const DAY_MS = 24 * 60 * 60 * 1000;

export const fileKey = (ticketId: string, index: number) => `${ticketId}/${index}`;
// Contado a partir da autorização, para que reenviar o mesmo pedido gere exatamente o mesmo e-mail
export const linksExpireAt = (ticket: Ticket) => ticket.expires - TICKET_MINUTES * 60_000 + upload.retentionDays * DAY_MS;

// Bucket e segredo dos anexos. Sem eles em produção, os anexos são recusados
export function uploadConfig() {
  const secret = UPLOAD_SECRET || (import.meta.env.DEV ? "somente-desenvolvimento" : undefined);
  if (secret && env.ARQUIVOS) return { secret, bucket: env.ARQUIVOS };
  log("erro_config", { motivo: secret ? "bucket ARQUIVOS ausente" : "UPLOAD_SECRET ausente" });
  return null;
}

// Nome de arquivo sem barras, aspas nem caracteres de controle
export const safeFilename = (name: string) =>
  name.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().replace(/[\/\\"]+/g, "_").slice(-120) || "arquivo";

// Confere a lista de arquivos antes de autorizar o envio. Devolve a mensagem de erro, ou null se está tudo certo
export function filesError(files: UploadFile[]) {
  if (!files.length) return "Nenhum arquivo para enviar.";
  if (files.length > upload.maxFiles) return `Envie no máximo ${upload.maxFiles} arquivos.`;
  for (const file of files) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!upload.extensions.includes(ext)) return `Tipo de arquivo não aceito: ${file.name}`;
    if (!Number.isSafeInteger(file.size) || file.size <= 0) return `O arquivo "${file.name}" está vazio.`;
  }
  const total = files.reduce((sum, f) => sum + f.size, 0);
  if (total > upload.maxTotalMB * 1024 * 1024) return `Os arquivos passam de ${upload.maxTotalMB} MB.`;
  return null;
}

// Links de download para o e-mail da loja, ou null se algum arquivo não chegou inteiro
export async function downloadLinks(ticket: Ticket, origin: string, { secret, bucket }: NonNullable<ReturnType<typeof uploadConfig>>) {
  const expires = linksExpireAt(ticket);
  const links = await Promise.all(
    ticket.files.map(async (file, index) => {
      const key = fileKey(ticket.id, index);
      const stored = await bucket.head(key);
      if (stored?.size !== file.size) return null;
      return { ...file, url: origin + (await signDownload(secret, key, expires)) };
    }),
  );
  return links.every((link) => link !== null) ? links : null;
}
