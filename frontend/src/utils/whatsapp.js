export const WHATSAPP_NUMBER = "918218559357";
export const WHATSAPP_DISPLAY = "+91 82185 59357";

export function buildWhatsAppUrl(message = "") {
  const defaultMsg =
    "Hi Resinera! ✨ I have a question about your handmade resin products.";
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    message || defaultMsg
  )}`;
}
