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
  { icon: "copy", title: "Cópias", text: "A4 e A3" },
  { icon: "printer", title: "Impressão", text: "Colorida ou P&B" },
  { icon: "image", title: "Papel fotográfico", text: "Fotos e trabalhos" },
  { icon: "scan-line", title: "Scanner", text: "Documentos e fotos" },
  { icon: "layers", title: "Plastificação", text: "Documentos e fotos" },
  { icon: "book-open", title: "Encadernação", text: "TCCs e apostilas" },
  { icon: "pencil-ruler", title: "Papelaria", text: "Cadernos, canetas, pastas" },
] as const;

// Faixa animada (também ajuda no Google: as pessoas buscam "xerox")
export const marquee = [
  "Xerox", "Cópias A4 e A3", "Impressão colorida", "Impressão preto e branco",
  "Impressão em papel fotográfico", "Scanner de documentos", "Plastificação",
  "Encadernação", "Artigos de papelaria",
];
