import { useState } from "react";
import { MapPin, Navigation, Phone, Clock, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export const GoogleMapLocation = () => {
  const [mapLoaded, setMapLoaded] = useState(false);

  return (
    <section className="py-12 sm:py-14 bg-white border-t border-slate-200 relative overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Compact Office Location Info */}
          <div className="lg:col-span-5 min-w-0 bg-slate-50 rounded-2xl sm:rounded-3xl p-6 border border-slate-200 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div>
                <span className="inline-block font-display text-[11px] uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100 px-3 py-1 rounded-full border border-sky-200 mb-2">
                  Servis Merkezi
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-slate-900">
                  Adana Çukurova <span className="text-gradient">Merkezimiz</span>
                </h2>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-white border border-slate-200 grid place-items-center text-sky-600 shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-500 font-medium">Açık Adres</div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 break-words">
                      Yurt Mahallesi, 71389. Sokak, Yalman Life Apartmanı, Zemin Kat, No: 7/D, 01170 Çukurova/Adana
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-white border border-slate-200 grid place-items-center text-amber-600 shrink-0">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-500 font-medium">Çalışma Saatleri</div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900">
                      Pzt – Cmt: 08:30 – 18:30
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-2.5">
              <a
                href="https://www.google.com/maps?q=Yurt+Mahallesi,+71389.+Sokak,+Yalman+Life+Apartmani,+No+7/D,+01170+Cukurova+Adana"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[180px]"
              >
                <Button className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs h-10 shadow-sm">
                  <Navigation className="mr-2 h-4 w-4" />
                  Yol Tarifi Al
                </Button>
              </a>
              <a href="tel:+903222241616">
                <Button
                  variant="outline"
                  className="rounded-xl border-slate-300 bg-white text-slate-800 hover:bg-slate-100 text-xs font-bold h-10 px-4"
                >
                  <Phone className="mr-1.5 h-3.5 w-3.5 text-sky-600" />
                  (322) 224 16 16
                </Button>
              </a>
            </div>
          </div>

          {/* Right: Fast Click-to-Load Google Map Facade (avoids third-party scripts on initial paint) */}
          <div className="lg:col-span-7 min-w-0 rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 min-h-[300px] sm:min-h-[320px] relative bg-slate-100 shadow-sm">
            {mapLoaded ? (
              <iframe
                title="Stil Asansör Harita Konumu — Çukurova / Adana"
                src="https://maps.google.com/maps?q=Yurt+Mahallesi,+71389.+Sokak,+Yalman+Life+Apartmani,+No+7/D,+01170+%C3%87ukurova,+Adana&t=&z=16&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: "300px" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="w-full h-full min-h-[300px] sm:min-h-[320px] flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-sky-50 via-slate-50 to-slate-100 relative">
                <div className="grid-bg absolute inset-0 pointer-events-none" aria-hidden="true" />
                <div className="relative z-10 space-y-3 max-w-md">
                  <div className="h-12 w-12 rounded-2xl bg-sky-600 text-white grid place-items-center mx-auto shadow-md">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div className="font-display text-lg font-extrabold text-slate-900">
                    Çukurova / Adana Harita Konumu
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    37.0422° N, 35.2890° E • Yurt Mah., 71389. Sk., Yalman Life Apt., No: 7/D
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <Button
                      type="button"
                      onClick={() => setMapLoaded(true)}
                      className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs h-10 px-5 shadow-sm"
                    >
                      İnteraktif Haritayı Yükle
                    </Button>
                    <a
                      href="https://www.google.com/maps?q=37.0422,35.2890"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs h-10 px-4 transition-colors"
                    >
                      Haritalar&apos;da Aç
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
