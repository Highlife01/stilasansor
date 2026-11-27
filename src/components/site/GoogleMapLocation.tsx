import { MapPin, Navigation, Phone, Clock, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";

export const GoogleMapLocation = () => {
  return (
    <section className="py-20 bg-slate-50 border-t border-slate-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Location & Dispatch Info */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-8 border border-slate-200 shadow-lg flex flex-col justify-between space-y-6">
            <div>
              <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-50 px-3 py-1 rounded-full border border-sky-200 mb-3">
                Mühendislik &amp; Servis Merkezi
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-slate-900 mb-3">
                Adana Çukurova <span className="text-gradient">Stil Asansör Merkezimiz</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6 font-normal">
                Mahfesığmaz Mahallesi&apos;ndeki merkez ofisimizde asansör kabin kaplamalarını, kontrol panosu teknolojilerimizi ve projelendirme çözümlerimizi yerinde inceleyebilirsiniz.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-sky-50 border border-sky-200 grid place-items-center text-sky-600 shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-medium">Açık Adres</div>
                    <div className="text-sm font-bold text-slate-900">
                      Mahfesığmaz Mahallesi, 79006. Sk. No:1, Çukurova / Adana
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 grid place-items-center text-emerald-600 shrink-0">
                    <Wrench className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-medium">Bölgesel Servis &amp; Montaj Ağı</div>
                    <div className="text-sm font-bold text-slate-900">
                      Adana (Çukurova, Seyhan, Yüreğir, Sarıçam), Mersin, Osmaniye, Hatay, Gaziantep, Kayseri &amp; Niğde
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-200 grid place-items-center text-amber-600 shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-medium">Çalışma &amp; Acil Servis Saatleri</div>
                    <div className="text-sm font-bold text-slate-900">
                      Ofis: Pzt – Cmt 08:30 – 18:30 • Arıza Müdahale: Planlı & Hızlı Servis
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
              <a
                href="https://www.google.com/maps?q=37.0314633,35.3113605"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1"
              >
                <Button className="w-full rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs h-11 shadow-md">
                  <Navigation className="mr-2 h-4 w-4" />
                  Google Haritalar&apos;da Yol Tarifi Al
                </Button>
              </a>
              <a href="tel:+903222241616">
                <Button
                  variant="outline"
                  className="rounded-xl border-slate-300 bg-white text-slate-800 hover:bg-slate-50 text-xs font-bold h-11 px-4"
                >
                  <Phone className="mr-1.5 h-4 w-4 text-sky-600" />
                  (322) 224 16 16
                </Button>
              </a>
            </div>
          </div>

          {/* Right: Official Stil Asansör Interactive Google Map Embed */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-slate-200 min-h-[380px] relative bg-slate-100 shadow-lg">
            <iframe
              title="Stil Asansör Harita Konumu — Mahfesığmaz Mah. 79006. Sk. No:1 Çukurova / Adana"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3185.0915553090886!2d35.3113605!3d37.0314633!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x15288f2d3409cc25%3A0x31735df040ba9e36!2sAdana%20Still%20Asans%C3%B6rleri!5e0!3m2!1str!2str!4v1730963777572!5m2!1str!2str"
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: "380px" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
