// Autorizações assinadas (HMAC): permitem conferir o upload e os links de download sem banco de dados

export interface UploadFile {
  name: string;
  size: number;
}

export interface Ticket {
  id: string;
  expires: number;
  files: UploadFile[];
}

const encoder = new TextEncoder();

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");

function fromBase64Url(value: string) {
  try {
    return Uint8Array.from(atob(value.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

const importKey = (secret: string) =>
  crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

// "purpose" separa os usos: uma assinatura de download não serve como autorização de upload
async function sign(secret: string, purpose: string, message: string) {
  const signature = await crypto.subtle.sign("HMAC", await importKey(secret), encoder.encode(`${purpose}:${message}`));
  return toBase64Url(new Uint8Array(signature));
}

async function verify(secret: string, purpose: string, message: string, signature: string) {
  const bytes = fromBase64Url(signature);
  if (!bytes) return false;
  return crypto.subtle.verify("HMAC", await importKey(secret), bytes, encoder.encode(`${purpose}:${message}`));
}

export async function createTicket(secret: string, ticket: Ticket) {
  const payload = toBase64Url(encoder.encode(JSON.stringify(ticket)));
  return `${payload}.${await sign(secret, "upload", payload)}`;
}

export async function readTicket(secret: string, value: string, now = Date.now()): Promise<Ticket | null> {
  const [payload, signature, extra] = value.split(".");
  if (!payload || !signature || extra !== undefined) return null;
  if (!(await verify(secret, "upload", payload, signature))) return null;
  const ticket = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)!)) as Ticket;
  return ticket.expires > now ? ticket : null;
}

export async function signDownload(secret: string, key: string, expires: number) {
  return `/api/arquivos/${key}?ate=${expires}&s=${await sign(secret, "download", `${key}:${expires}`)}`;
}

export async function isValidDownload(secret: string, key: string, expires: string, signature: string, now = Date.now()) {
  return Number(expires) > now && (await verify(secret, "download", `${key}:${expires}`, signature));
}
