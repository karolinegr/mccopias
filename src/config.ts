// ============================================================
//  DADOS DA LOJA: edite aqui e o site inteiro se atualiza
// ============================================================

export const site = {
  name: "MultiCópias",
  tagline: "Cópias & Impressões",
  // Título que aparece no Google e na aba do navegador
  seoTitle: "MultiCópias · Xerox, Cópias e Impressões em Rio Grande/RS",
  // Aparece no Google (até ~155 caracteres)
  description:
    "Xerox e cópias A4 e A3, impressão colorida e P&B, papel fotográfico, scanner, plastificação, encadernação e artigos de papelaria em Rio Grande/RS.",
  // Endereço final do site (usado no SEO e no sitemap)
  url: "https://www.multicopias.com.br",

  // Telefone fixo que também é WhatsApp (só números, com 55 + DDD)
  whatsapp: "555332312526",
  whatsappMessage: "Olá! Vim pelo site e gostaria de um orçamento.",
  phoneDisplay: "(53) 3231-2526",
  // Deixe vazio ("") para esconder do site
  email: "",
  instagram: "", // sem o @ (a loja não tem Instagram)

  address: {
    street: "Rua Engenheiro Alfredo Huch, 447",
    district: "Centro",
    city: "Rio Grande",
    state: "RS",
    zip: "",
    reference: "Pertinho do IFRS Campus Rio Grande",
  },
  // Link "Compartilhar" da ficha no Google Maps + coordenadas do pin
  mapsUrl: "https://maps.app.goo.gl/9RXy22McaaJUULDb8",
  geo: { lat: -32.0396555, lng: -52.0885555 },

  hours: [
    { days: "Seg a Sex", time: "8h às 18h30" },
    { days: "Sáb e Dom", time: "Fechado" },
  ],
  hoursNote: "Não fechamos ao meio-dia",
  // Chave pública do Turnstile (anti-robô). Vazia = chave de teste (só para desenvolvimento)
  turnstileSiteKey: "",
  // Token do Cloudflare Web Analytics. Vazio = desligado (ou ative direto pelo painel da Cloudflare)
  analyticsToken: "",
  // ID do site no Umami (contagem de cliques em WhatsApp, Como chegar, Ligar…). Vazio = desligado
  umamiWebsiteId: "",

  // Formato schema.org, para o Google mostrar o horário
  openingHours: ["Mo-Fr 08:00-18:30"],
};

export const mapsEmbed = `https://www.google.com/maps?q=${site.geo.lat},${site.geo.lng}&z=17&output=embed`;
export const whatsappLink = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(site.whatsappMessage)}`;

export const services = [
  { icon: "copy", title: "Cópias", text: "O famoso xerox, em A4 e A3." },
  { icon: "printer", title: "Impressão", text: "Do seu arquivo para o papel: colorida ou preto e branco, A4 e A3." },
  { icon: "image", title: "Papel fotográfico", text: "Imprima fotos, ou use papel mais grosso para trabalhos.", hideInForm: true },
  { icon: "scan-line", title: "Scanner", text: "Seu documento ou foto vira arquivo no computador ou celular." },
  { icon: "layers", title: "Plastificação", text: "Proteja documentos e fotos contra água e desgaste." },
  { icon: "book-open", title: "Encadernação", text: "Trabalhos, apostilas e TCCs com acabamento caprichado." },
  { icon: "pencil-ruler", title: "Artigos de papelaria", text: "Cadernos, canetas, pastas e o que mais precisar.", hideInForm: true },
] as const;

// Faixa animada (também ajuda no Google: as pessoas buscam "xerox")
export const marquee = [
  "Xerox", "Cópias A4 e A3", "Impressão colorida", "Impressão preto e branco",
  "Impressão em papel fotográfico", "Scanner de documentos", "Plastificação",
  "Encadernação", "Artigos de papelaria",
];

// Opções que aparecem no formulário (o servidor só aceita estas). hideInForm: só aparece nos cards
export const serviceOptions = [...services.filter((s) => !("hideInForm" in s)).map((s) => s.title), "Outro"];

export const highlights = ["Atendimento no balcão", "Ou peça pelo celular ou computador", "Só imprimimos com sua aprovação"];

// Tipos de arquivo aceitos no orçamento
export const upload = {
  maxFiles: 10,
  maxTotalMB: 25,
  // Dias até os links dos arquivos expirarem. Ao mudar, mude também a regra de exclusão do bucket (README)
  retentionDays: 7,
  extensions: [
    "pdf", "jpg", "jpeg", "png", "webp", "heic", "gif",
    "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "odp", "txt",
    "zip", "rar",
  ],
};
