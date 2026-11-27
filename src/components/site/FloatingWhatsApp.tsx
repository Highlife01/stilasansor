import { MessageCircle, Phone } from "lucide-react";
import { trackConversion } from "@/lib/conversionTracker";

export const FloatingWhatsApp = () => {
  const whatsappUrl =
    "https://wa.me/905446751651?text=Merhaba%20Stil%20Asans%C3%B6r%2C%20asans%C3%B6r%20kurulumu%2C%20periyodik%20bak%C4%B1m%20veya%20revizyon%20hakk%C4%B1nda%20bilgi%20ve%20ke%C5%9Fif%20talebi%20iletmek%20istiyorum.";

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      <a
        href="tel:+903222241616"
        onClick={() => trackConversion("phone_click", "Floating Phone Button")}
        aria-label="Sabit Hat: +90 (322) 224 16 16"
        className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/95 backdrop-blur-md border border-slate-700 text-white shadow-lg hover:border-sky-400 transition-all hover:-translate-y-0.5 text-xs font-semibold"
      >
        <Phone className="h-3.5 w-3.5 text-sky-400" />
        <span>0322 224 16 16</span>
      </a>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackConversion("whatsapp_click", "Floating WhatsApp Button")}
        aria-label="WhatsApp Destek ve Teklif Hattı: 0544 675 16 51"
        className="group flex items-center gap-2.5 pl-3 pr-4 sm:pl-4 sm:pr-5 py-2.5 sm:py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-lg transition-all duration-300 hover:-translate-y-0.5"
      >
        <div className="h-7 w-7 rounded-full bg-white/20 grid place-items-center shrink-0">
          <MessageCircle className="h-4 w-4 fill-white text-white" />
        </div>
        <div className="text-left leading-tight">
          <span className="hidden sm:block text-[10px] text-emerald-100 font-medium">
            WhatsApp Teklif &amp; Servis
          </span>
          <span className="sm:hidden">WhatsApp</span>
          <span className="hidden sm:inline">0544 675 16 51</span>
        </div>
      </a>
    </div>
  );
};
