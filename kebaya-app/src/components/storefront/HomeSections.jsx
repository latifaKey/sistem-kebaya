import React from 'react';
import {
  Sparkles,
  Scissors,
  ShieldCheck,
  Truck,
  CheckCircle2,
  ArrowRight,
  CalendarDays,
  Eye,
  MapPin
} from 'lucide-react';
import { STUDIO_CONFIG } from '../../data/financialData';

const FACILITY_ICONS = {
  freeResize: Scissors,
  freeLaundry: Sparkles,
  outOfTownShipping: Truck,
  requireKtp: ShieldCheck
};

export function AdvantagesSection({ studioConfig = STUDIO_CONFIG, onOpenAppointment }) {
  const cfg = { ...STUDIO_CONFIG, ...studioConfig };
  const activeFacilities = (
    Array.isArray(cfg.facilities) ? cfg.facilities : STUDIO_CONFIG.facilities
  ).filter((f) => f.enabled);

  return (
    <section
      id="keunggulan-section"
      className="scroll-mt-24 py-14 sm:py-20 bg-white border-b border-[#F0E2E5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#7A1C30] bg-[#FAF0F3] border border-[#E5C3CE] px-3.5 py-1 rounded-full mb-3">
            Kenapa {cfg.name}?
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            KEUNGGULAN LAYANAN STUDIO
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-2.5 leading-relaxed">
            Setiap kebaya dirawat dengan standar butik agar nyaman dikenakan, pas di badan, dan siap tampil elegan di momen spesial Anda.
          </p>
        </div>

        {/* Dynamic Active Facilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {activeFacilities.map((fac) => {
            const Icon = FACILITY_ICONS[fac.id] || CheckCircle2;
            return (
              <div
                key={fac.id}
                className="bg-[#FDFBFC] rounded-3xl p-6 border border-[#ECD9DF] hover:border-[#7A1C30]/40 hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-[#FAF0F3] border border-[#E5C3CE] text-[#7A1C30] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-stone-900 mb-2">
                    {fac.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {fac.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Studio Fitting Highlight Strip */}
        <div className="bg-[#FAF6F7] rounded-3xl p-5 sm:p-7 border border-[#ECD9DF] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10.5px] font-bold uppercase tracking-widest text-[#7A1C30] block">
              Private Fitting Studio 1-on-1
            </span>
            <h3 className="font-serif text-xl font-bold text-stone-900">
              Ingin Coba Kebaya Langsung Sebelum Sewa?
            </h3>
            <p className="text-xs text-stone-600 flex items-start gap-1.5 pt-0.5">
              <MapPin className="w-3.5 h-3.5 text-[#7A1C30] flex-shrink-0 mt-0.5" />
              <span>
                {cfg.address} &bull; {cfg.openingHours}
              </span>
            </p>
          </div>
          {onOpenAppointment && (
            <button
              type="button"
              onClick={onOpenAppointment}
              className="px-6 py-3 rounded-full bg-white hover:bg-[#FAF0F3] text-[#7A1C30] border border-[#E5C3CE] font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer self-start md:self-center whitespace-nowrap shadow-2xs"
            >
              <CalendarDays className="w-4 h-4" />
              <span>Jadwalkan Fitting Studio</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export function FeaturedCatalogSection({
  kebayas = [],
  onSelectKebaya,
  onOpenFullCatalog
}) {
  const featured = [...kebayas]
    .sort((a, b) => (b.timesRented || 0) - (a.timesRented || 0))
    .slice(0, 4);

  return (
    <section
      id="koleksi-preview-section"
      className="scroll-mt-24 py-14 sm:py-20 bg-white border-t border-[#F0E2E5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#7A1C30] bg-[#FAF0F3] border border-[#E5C3CE] px-3.5 py-1 rounded-full mb-2.5">
              Koleksi Pilihan
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
              KOLEKSI FAVORIT STUDIO
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-1.5">
              Menampilkan {featured.length} koleksi terpopuler. Buka halaman Katalog Lengkap untuk melihat seluruh {kebayas.length} koleksi &amp; filter tanggal.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenFullCatalog}
            className="px-5 py-2.5 rounded-full bg-[#FAF0F3] hover:bg-[#F3DCE3] text-[#7A1C30] border border-[#E5C3CE] font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <span>Lihat Semua ({kebayas.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4 Curated Kebaya Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((k) => {
            const isReady = k.status === 'Available';
            return (
              <div
                key={k.id}
                onClick={() => onSelectKebaya(k)}
                className="group bg-white rounded-3xl overflow-hidden border border-[#ECD9DF] hover:border-[#7A1C30]/50 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col"
              >
                <div className="relative aspect-3/4 overflow-hidden bg-[#F5F0EE]">
                  <img
                    src={k.images?.[0] || k.image}
                    alt={k.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs text-[10px] font-bold text-[#7A1C30] border border-[#E5C3CE]">
                      {k.category}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        isReady
                          ? 'bg-emerald-50/95 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50/95 text-amber-800 border-amber-200'
                      }`}
                    >
                      {isReady ? 'Ready' : k.status}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-[10.5px] text-stone-400 font-semibold">
                      <span className="font-mono text-[#7A1C30]">{k.code}</span>
                      <span>LD {k.measurements?.bust || '-'} cm</span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-stone-900 mt-1 group-hover:text-[#7A1C30] transition-colors line-clamp-1">
                      {k.name}
                    </h3>
                    <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                      {k.color}
                      {k.subcategory ? ` • ${k.subcategory}` : ''}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-stone-400 block">Harga Sewa</span>
                      <strong className="font-serif text-base font-bold text-[#7A1C30] tabular-nums">
                        Rp{k.rentalPrice.toLocaleString('id-ID')}
                      </strong>
                    </div>
                    <span className="px-3 py-1.5 rounded-full bg-[#FAF0F3] group-hover:bg-[#7A1C30] text-[#7A1C30] group-hover:text-white border border-[#E5C3CE] text-[11px] font-semibold inline-flex items-center gap-1 transition-colors">
                      <Eye className="w-3 h-3" />
                      <span>Detail</span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Prominent CTA to Full Catalog Page */}
        <div className="text-center mt-10">
          <button
            type="button"
            onClick={onOpenFullCatalog}
            className="px-8 py-4 rounded-full btn-glass-primary font-semibold text-sm shadow-md inline-flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>Lihat Semua Koleksi Katalog ({kebayas.length} Kebaya)</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
}
