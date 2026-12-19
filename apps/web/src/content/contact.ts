export const WHATSAPP_ADMIN_NAME = "Fikri";
export const WHATSAPP_NUMBER_DISPLAY = "+62 881 0107 88911";
export const WHATSAPP_NUMBER_E164 = "62881010788911";
export const WHATSAPP_TEMPLATE = "Halo Kak Fikri, saya mau tanya paket Les SIAP UTBK.";

export function whatsappHref(message = WHATSAPP_TEMPLATE): string {
  return `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(message)}`;
}
