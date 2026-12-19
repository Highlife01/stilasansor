import { Navbar } from "@/components/site/Navbar";
import { projectsData } from "@/components/site/Projects";
import { Stats } from "@/components/site/Stats";
import { Footer } from "@/components/site/Footer";
import { SEO } from "@/components/SEO";
import { Link } from "react-router-dom";
import { MapPin, ArrowUpRight, CheckCircle2 } from "lucide-react";

export default function Projeler() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pt-28 lg:pt-32">
      <SEO
        title="Referanslarımız — Site, Hastane, Okul, Otel & İnşaat | Stil Asansör Adana"
        description="Aytinpark Sitesi, Filiz Plaza, Özel Adana Sağlık Hastanesi, Adana Bilim ve Teknoloji Üniversitesi, Royalton Hotel, Sürmeli Otel ve As Güven İnşaat dahil Stil Asansör referansları."
        canonicalPath="/projeler"
        schemaType="CollectionPage"
        breadcrumbs={[{ name: "Referanslar", path: "/projeler" }]}
      />
      <Navbar />
      <section className="py-12 border-b border-slate-200 bg-gradient-to-b from-sky-50 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <span className="inline-block font-display text-xs uppercase tracking-[0.14em] text-sky-700 font-bold bg-sky-100/80 px-3.5 py-1.5 rounded-full border border-sky-200 mb-3">
            5 Ana Sektör • 300+ Aktif İş Ortaklığı
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.025em] text-slate-900">
            Referans <span className="text-gradient">Projelerimiz</span>
          </h1>
          <p className="geo-summary mt-4 text-slate-600 max-w-2xl text-base sm:text-lg font-normal">
            Adana ve çevre illerde site/apartmanlar, hastaneler, okullar, oteller ve inşaat müteahhit firmalarında Stil Asansör güvencesiyle hizmet verdiğimiz referans kurumlar.
          </p>
        </div>
      </section>
      <Stats />

      <section className="py-16 max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-3 gap-7">
          {projectsData.map((p) => (
            <Link
              to={`/projeler/${p.slug}`}
              key={p.slug}
              className="group relative rounded-3xl overflow-hidden border border-slate-200 hover:border-sky-400 bg-white flex flex-col justify-between transition-all duration-500 hover:-translate-y-1.5 shadow-md hover:shadow-xl"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden relative bg-slate-100">
                  <img
                    src={p.image}
                    alt={p.title}
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent" />
                  <span className="absolute top-4 left-4 font-display text-xs uppercase tracking-[0.1em] px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-sky-700 border border-slate-200 font-bold shadow-sm">
                    {p.category}
                  </span>
                  <span className="absolute top-4 right-4 text-xs font-mono px-2.5 py-1 rounded-full bg-slate-900/85 text-white border border-white/20 font-semibold">
                    {p.area}
                  </span>
                </div>

                <div className="p-6 sm:p-7">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-sky-600" />
                    <span>{p.location}</span>
                    <span className="mx-1">•</span>
                    <span>{p.year}</span>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mb-2.5 group-hover:text-sky-600 transition-colors">
                    {p.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4 font-normal">
                    {p.summary}
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate max-w-[210px]">{p.spec}</span>
                </div>
                <div className="h-9 w-9 rounded-full bg-sky-50 border border-sky-200 grid place-items-center text-sky-600 group-hover:bg-sky-600 group-hover:text-white transition-all shrink-0">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
