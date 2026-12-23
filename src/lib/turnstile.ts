import { TURNSTILE_SECRET_KEY } from "astro:env/server";
import { log } from "./log";

// Chave de teste oficial da Cloudflare: aprova qualquer token. Só é usada em desenvolvimento.
const TEST_SECRET = "1x0000000000000000000000000000000AA";

// Anti-robô. Devolve o erro para mostrar à pessoa, ou null se passou
export async function turnstileError(token: string, ip: string | null): Promise<{ error: string; status: number } | null> {
  const secret = TURNSTILE_SECRET_KEY || (import.meta.env.DEV ? TEST_SECRET : undefined);
  if (!secret) {
    log("erro_config", { motivo: "TURNSTILE_SECRET_KEY ausente" });
    return { error: "Envio indisponível no momento. Chame no WhatsApp!", status: 500 };
  }
  if (token && (await verify(secret, token, ip))) return null;
  log("orcamento_bloqueado", { motivo: "turnstile" });
  return { error: "Não conseguimos confirmar que você não é um robô. Recarregue a página e tente de novo.", status: 403 };
}

async function verify(secret: string, token: string, ip: string | null) {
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
