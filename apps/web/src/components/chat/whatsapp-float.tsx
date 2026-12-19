import { whatsappHref } from "@/content/contact";
import { WhatsAppIcon } from "./whatsapp-icon";

export function WhatsAppFloat() {
  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="Tanya admin di WhatsApp"
      className="fixed bottom-5 left-4 z-40 grid size-12 place-items-center rounded-full bg-[#25D366] text-white shadow-lift transition-transform hover:-translate-y-0.5 sm:bottom-6 sm:left-6"
    >
      <WhatsAppIcon className="size-6" />
    </a>
  );
}
