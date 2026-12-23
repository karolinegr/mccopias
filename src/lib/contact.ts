// Validação de contato usada no navegador (formulário) e no servidor (API)

// Celulares e o preenchimento automático costumam mandar "+55 53 99999-9999" ou "053 99999-9999".
// Devolve só DDD + número. O DDD 55 (região de Santa Maria) existe, então "55" no começo
// só é tratado como código do país quando sobram dígitos.
export function nationalPhone(value: string) {
  let digits = value.replace(/\D/g, "").replace(/^0+/, "");
  const hasCountryCode =
    value.trim().startsWith("+55") ||
    (digits.startsWith("55") && (digits.length >= 13 || (digits.length === 12 && digits[2] !== "9")));
  if (hasCountryCode) digits = digits.slice(2).replace(/^0+/, "");
  return digits.slice(0, 11);
}

// (53) 99999-9999 ou (53) 3231-2526. Com 11 dígitos, o número precisa começar com 9
export const isValidPhone = (digits: string) => /^[1-9]{2}(9\d{8}|\d{8})$/.test(digits);

export function formatPhone(digits: string) {
  if (digits.length > 6) return `(${digits.slice(0, 2)}) ${digits.slice(2, digits.length - 4)}-${digits.slice(-4)}`;
  return digits.length > 2 ? `(${digits.slice(0, 2)}) ${digits.slice(2)}` : digits;
}

// Só caracteres comuns em e-mails: impede injetar parâmetros (?bcc=…) no link "Responder por e-mail"
export const isValidEmail = (email: string) =>
  /^[a-z0-9_%+'-]+(\.[a-z0-9_%+'-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(email);
