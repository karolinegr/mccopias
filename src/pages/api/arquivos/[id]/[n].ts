import type { APIRoute } from "astro";
import { isValidDownload } from "../../../../lib/signing";
import { uploadConfig } from "../../../../lib/uploads";

export const prerender = false;

const page = (text: string, status: number) =>
  new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

// Download pela loja, com o link assinado que vai no e-mail
export const GET: APIRoute = async ({ params, url }) => {
  const config = uploadConfig();
  if (!config) return page("Arquivos indisponíveis no momento.", 500);
  const key = `${params.id}/${params.n}`;
  const allowed = await isValidDownload(config.secret, key, url.searchParams.get("ate") ?? "", url.searchParams.get("s") ?? "");
  const file = allowed ? await config.bucket.get(key) : null;
  if (!file) return page("Este link expirou ou não existe mais. Peça o arquivo de novo ao cliente.", 404);

  return new Response(file.body, {
    headers: {
      // Sempre baixa, nunca abre como página do site: o arquivo veio de um desconhecido
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${(file.customMetadata?.nome ?? "arquivo").replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
      "Content-Length": String(file.size),
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex",
      "Cache-Control": "private, no-store",
    },
  });
};
