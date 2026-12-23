import { site } from "../config";
import { formatPhone, nationalPhone } from "./contact";

export interface Quote {
  nome: string;
  preferencia: "whatsapp" | "email";
  telefone: string;
  email: string;
  servicos: string[];
  mensagem: string;
  arquivos: { name: string; size: number; url: string }[];
  linksAte: number; // até quando os links dos arquivos funcionam
}

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const formatDate = (time: number) =>
  new Date(time).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

const channelName = (q: Quote) => (q.preferencia === "email" ? "e-mail" : "WhatsApp");

export function quoteSubject(q: Quote) {
  const what = q.servicos.length ? q.servicos.join(", ") : "Orçamento";
  return `Novo pedido: ${what} · ${q.nome} (responder por ${channelName(q)})`;
}

export function quoteHtml(q: Quote) {
  const firstName = q.nome.split(" ")[0];
  const greeting = `Olá, ${firstName}! Aqui é da ${site.name}. Seu orçamento: \n\nPara aprovar, é só responder APROVADO.`;

  const digits = nationalPhone(q.telefone);
  const whatsappUrl = digits ? `https://wa.me/55${digits}?text=${encodeURIComponent(greeting)}` : "";
  const mailTo = `mailto:${encodeURIComponent(q.email).replace("%40", "@")}`;
  const mailUrl = q.email
    ? `${mailTo}?subject=${encodeURIComponent(`Seu orçamento na ${site.name}`)}&body=${encodeURIComponent(greeting)}`
    : "";

  const row = (label: string, value: string) =>
    `<tr><td style="padding:8px 0;color:#6e5c4f;width:110px;vertical-align:top">${label}</td><td style="padding:8px 0;font-weight:600">${value}</td></tr>`;
  const button = (href: string, label: string, bg: string, color: string) =>
    `<a href="${escape(href)}" style="display:block;margin-top:20px;padding:14px;background:${bg};color:${color};text-align:center;border-radius:999px;font-weight:700;text-decoration:none">${label}</a>`;

  // O botão principal é o do canal que o cliente escolheu
  const whatsappButton = whatsappUrl ? button(whatsappUrl, "Responder no WhatsApp", "#25d366", "#2b1a10") : "";
  const emailButton = mailUrl ? button(mailUrl, "Responder por e-mail", "#d04a06", "#ffffff") : "";
  const buttons = q.preferencia === "email" ? emailButton + whatsappButton : whatsappButton + emailButton;

  return `<!doctype html>
<html lang="pt-BR"><body style="margin:0;background:#fbf6ef;font-family:Arial,Helvetica,sans-serif;color:#2b1a10">
  <div style="max-width:560px;margin:0 auto;padding:24px">
    <div style="background:#fff;border-radius:16px;padding:28px;border:1px solid #ecdfd0">
      <div style="height:6px;border-radius:3px;background:linear-gradient(90deg,#f26b1d 0 40%,#ffb627 40% 70%,#8a4f2a 70%);margin-bottom:20px"></div>
      <h1 style="margin:0 0 4px;font-size:22px">Novo pedido de orçamento</h1>
      <p style="margin:0 0 16px;color:#6e5c4f">Enviado pelo site</p>
      <p style="margin:0 0 16px;padding:10px 14px;background:#fff1e6;border-radius:8px;font-size:15px">
        O cliente quer receber o orçamento por <strong>${channelName(q)}</strong>.
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:15px">
        ${row("Nome", escape(q.nome))}
        ${q.telefone ? row("WhatsApp", `<a href="${escape(whatsappUrl)}" style="color:#128c4a">${formatPhone(digits)}</a>`) : ""}
        ${q.email ? row("E-mail", `<a href="${escape(mailTo)}" style="color:#2b1a10">${escape(q.email)}</a>`) : ""}
        ${q.servicos.length ? row("Serviços", escape(q.servicos.join(", "))) : ""}
        ${q.arquivos.length ? row("Arquivos", q.arquivos.map((f) => `<a href="${escape(f.url)}" style="color:#d04a06">${escape(f.name)}</a> <span style="color:#6e5c4f;font-weight:400">(${formatSize(f.size)})</span>`).join("<br>")) : ""}
      </table>
      ${q.mensagem ? `<div style="margin-top:16px;padding:16px;background:#fbf6ef;border-radius:12px;white-space:pre-wrap;font-size:15px">${escape(q.mensagem)}</div>` : ""}
      ${q.arquivos.length ? `<p style="margin:16px 0 0;font-size:13px;color:#6e5c4f"><strong>Baixe os arquivos até ${formatDate(q.linksAte)}</strong>: depois disso eles são apagados. Eles vieram de um visitante do site: não habilite macros nem abra programas (.exe) que estejam dentro de arquivos compactados.</p>` : ""}
      ${buttons}
    </div>
  </div>
</body></html>`;
}
