import { MessageCircle } from "lucide-react";
import { trackConversion } from "@/lib/conversionTracker";

export const FloatingWhatsApp = () => {
  const whatsappUrl =
    "https://wa.me/905446751651?text=Merhaba%20Stil%20Asans%C3%B6r%2C%20asans%C3%B6r%20kurulumu%2C%20periyodik%20bak%C4%B1m%20veya%20revizyon%20hakk%C4%B1nda%20bilgi%20ve%20ke%C5%9Fif%20talebi%20iletmek%20istiyorum.";

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackConversion("whatsapp_click", "Floating WhatsApp Button")}
        aria-label="WhatsApp Destek ve Teklif Hattı: 0544 675 16 51"
        className="group flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs shadow-lg border border-emerald-500/40 transition-all hover:-translate-y-0.5"
      >
        <MessageCircle className="h-4 w-4 shrink-0" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
};
