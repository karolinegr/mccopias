// ============================================================
//  DADOS DA LOJA: edite aqui e o site inteiro se atualiza
// ============================================================

export const site = {
  name: "MultiCópias",
  // Como está na fachada e em listas telefônicas: ajuda o Google a ligar os dois nomes
  alternateName: "Multi Cópias Xerox",
  // Título no Google e na aba do navegador (até ~60 caracteres, com o que as pessoas buscam primeiro)
  seoTitle: "Xerox, Cópias e Impressão em Rio Grande/RS | MultiCópias",
  // Texto que aparece no Google (até ~155 caracteres)
  description:
    "Xerox, impressão colorida e P&B, encadernação, plastificação e papelaria no Salgado Filho, em Rio Grande/RS, perto do IFRS. Orçamento pelo WhatsApp.",
  // Endereço final do site (usado no SEO e no sitemap)
  url: "https://www.multicopias.com.br",

  // Telefone fixo que também é WhatsApp (só números, com 55 + DDD)
  whatsapp: "555332312526",
  whatsappMessage: "Olá! Vim pelo site e gostaria de um orçamento.",
  phoneDisplay: "(53) 3231-2526",
  email: "mccopias@live.com",

  address: {
    street: "Rua Engenheiro Alfredo Huch, 447",
    district: "Salgado Filho",
    city: "Rio Grande",
    state: "RS",
    zip: "96201-460", // só para o Google, não aparece na página
    reference: "Pertinho do IFRS Campus Rio Grande",
  },
  // Link "Compartilhar" da ficha no Google Maps + coordenadas do pin
  mapsUrl: "https://maps.app.goo.gl/9RXy22McaaJUULDb8",
  // Miniatura do mapa: no Google Maps, Compartilhar > Incorporar um mapa, copie só o endereço do src
  mapsEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3386!2d-52.0885555!3d-32.0396555!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95119c6b3a9f8c8b%3A0x7048d8171f00a2e!2sMulti%20C%C3%B3pias%20Xerox!5e0!3m2!1spt-BR!2sbr!4v1766502000000!5m2!1spt-BR!2sbr",
  geo: { lat: -32.0396555, lng: -52.0885555 },

  hours: [
    { days: "Seg a Sex", time: "8h às 18h30" },
    { days: "Sáb e Dom", time: "Fechado" },
  ],
  hoursNote: "Não fechamos ao meio-dia",
  // O mesmo horário, no formato do Google
  openingHours: {
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "08:00",
    closes: "18:30",
  },
};

export const whatsappLink = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(site.whatsappMessage)}`;

export const whatsappFor = (service: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`${site.whatsappMessage} Serviço: ${service}.`)}`;

// "art" é o desenho do card, em src/components/ServiceArt.astro
export const services = [
  { art: "copias", title: "Xerox e cópias", text: "A4 e A3" },
  { art: "impressao", title: "Impressão", text: "Colorida ou P&B" },
  { art: "foto", title: "Papel fotográfico", text: "Fotos e trabalhos" },
  { art: "scanner", title: "Scanner", text: "Documentos e fotos" },
  { art: "plastificacao", title: "Plastificação", text: "Documentos e fotos" },
  { art: "encadernacao", title: "Encadernação", text: "TCCs e apostilas" },
  { art: "papelaria", title: "Papelaria", text: "Cadernos, canetas, lápis, pastas e muito mais" },
];

// Faixa animada (também ajuda no Google: as pessoas buscam "xerox")
export const marquee = [
  "Xerox", "Cópias A4 e A3", "Impressão colorida", "Impressão preto e branco",
  "Impressão em papel fotográfico", "Scanner de documentos", "Plastificação",
  "Encadernação", "Artigos de papelaria",
];
