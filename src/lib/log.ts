// Registros estruturados: aparecem em Workers > Logs no painel da Cloudflare (sem dados pessoais)
export const log = (evento: string, info: Record<string, unknown> = {}) => console.log(JSON.stringify({ evento, ...info }));
