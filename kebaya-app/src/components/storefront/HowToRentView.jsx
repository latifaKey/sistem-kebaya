import React, { useState } from 'react';
import {
  ShieldCheck,
  CreditCard,
  Copy,
  Check,
  QrCode,
  Sparkles,
  Clock,
  CheckCircle2,
  MapPin
} from 'lucide-react';
import { STUDIO_CONFIG } from '../../data/financialData';

export function HowToRentView({ studioConfig = STUDIO_CONFIG }) {
  const [copied, setCopied] = useState(false);

  const cfg = { ...STUDIO_CONFIG, ...studioConfig };
  const standardDays = Math.max(1, cfg.rentalDurationDays || 3);
  const extraDayRate = cfg.extraDayPrice || 50000;
  const lateFeeRate = cfg.lateFeePerDay || 50000;
  const isFixedDp = cfg.dpType === 'fixed';
  const dpDesc = isFixedDp
    ? `DP Keep Rp${(cfg.downPaymentDefault || 150000).toLocaleString('id-ID')}`
    : `DP ${cfg.dpPercent ?? 50}% dari total tagihan`;

  const activeFacilities = (Array.isArray(cfg.facilities) ? cfg.facilities : STUDIO_CONFIG.facilities)
    .filter((f) => f.enabled);

  const termsList =
    Array.isArray(cfg.terms) && cfg.terms.length > 0 ? cfg.terms : STUDIO_CONFIG.terms;

  const steps = [
    {
      num: '01',
      title: 'Pilih Kebaya & Rentang Tanggal',
      desc: 'Buka detail kebaya di katalog, lalu pilih rentang tanggal sewa (Dari → Sampai) di kalender interaktif — atau klik Jadwal Fitting Studio bila ingin mencoba langsung.'
    },
    {
      num: '02',
      title: 'Reservasi & Upload Bukti DP',
      desc: `Isi data pemesan & ukuran badan. Transfer ${dpDesc} ke rekening resmi atau QRIS studio, lalu unggah bukti bayar langsung di website untuk verifikasi admin.`
    },
    {
      num: '03',
      title: 'Pengambilan & Pelunasan',
      desc: `Ambil kebaya di ${cfg.name} (${cfg.city || 'Mojokerto'}) pada H-1 acara atau dikirim H-2 untuk luar kota. Selesaikan sisa pelunasan & verifikasi e-KTP.`
    },
    {
      num: '04',
      title: 'Pengembalian & Terima Bersih',
      desc: 'Kembalikan kebaya sesuai batas waktu sewa (sebelum jam 17:00 WIB). Tidak perlu dicuci sendiri — perawatan & dry clean higienis ditangani sepenuhnya oleh studio.'
    }
  ];

  const handleCopyAccount = () => {
    const acc = (cfg.bankAccount || '').replace(/\s+/g, '');
    if (!acc) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(acc).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="cara-sewa-section"
      className="scroll-mt-24 py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
        <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#7A1C30] bg-[#FAF0F3] border border-[#E5C3CE] px-3.5 py-1 rounded-full mb-3">
          Panduan Praktis
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
          CARA SEWA &amp; KETENTUAN STUDIO
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 mt-2.5 leading-relaxed">
          Proses sewa kebaya mudah, transparan, dan terpercaya untuk pelanggan dalam kota maupun pengiriman ekspedisi ke seluruh Indonesia.
        </p>
      </div>

      {/* 4 Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-10">
        {steps.map((st) => (
          <div
            key={st.num}
            className="bg-white rounded-3xl p-6 border border-[#ECD9DF] shadow-xs relative"
          >
            <span className="font-serif text-4xl font-bold text-[#E2BAC4] block mb-3">
              {st.num}
            </span>
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-2">
              {st.title}
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {st.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Ringkasan Aturan Tarif & Pembayaran Resmi (Synced Live with Admin Settings) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto mb-8">
        {/* Card 1: Official Payment Methods */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#ECD9DF] shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#7A1C30]" />
            <h3 className="font-serif text-xl font-bold text-stone-900">
              Informasi Pembayaran Resmi
            </h3>
          </div>
          <p className="text-xs text-stone-500 leading-relaxed">
            Pembayaran DP ({dpDesc}) dan pelunasan hanya melalui rekening resmi studio di bawah ini. Bukti transfer dapat diunggah langsung setelah reservasi di website.
          </p>

          <div className="p-4 rounded-2xl bg-[#FAF6F7] border border-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                {cfg.bankName}
              </span>
              <p className="font-mono text-lg font-bold text-stone-900 tracking-wide mt-0.5">
                {cfg.bankAccount}
              </p>
              <p className="text-xs text-stone-500">
                a.n. <strong className="text-stone-700">{cfg.bankHolder}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyAccount}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer self-start sm:self-center ${
                copied
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-[#7A1C30] hover:text-[#7A1C30]'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin!' : 'Salin Rekening'}</span>
            </button>
          </div>

          {cfg.qrisImage && (
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center gap-4">
              <img
                src={cfg.qrisImage}
                alt={`QRIS ${cfg.name}`}
                className="w-20 h-20 object-contain rounded-xl bg-white p-1.5 border border-stone-200 flex-shrink-0"
              />
              <div className="text-xs">
                <p className="font-bold text-stone-800 flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5 text-[#7A1C30]" />
                  <span>Tersedia Pembayaran QRIS</span>
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Scan QRIS a.n. {cfg.bankHolder} langsung dari aplikasi mobile banking atau e-wallet Anda.
                </p>
              </div>
            </div>
          )}

          {cfg.paymentNote && (
            <p className="text-[11px] text-stone-500 flex items-start gap-1.5 pt-1">
              <Clock className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>{cfg.paymentNote}</span>
            </p>
          )}
        </div>

        {/* Card 2: Standard Rules, Rates & Active Facilities */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#ECD9DF] shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#7A1C30]" />
            <h3 className="font-serif text-xl font-bold text-stone-900">
              Ketentuan Durasi &amp; Fasilitas
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/70">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                Paket Dasar
              </span>
              <strong className="font-serif text-lg font-bold text-stone-900 block mt-0.5">
                {standardDays} Hari
              </strong>
            </div>
            <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/70">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                Tambah Hari
              </span>
              <strong className="font-serif text-base sm:text-lg font-bold text-[#7A1C30] block mt-0.5 tabular-nums">
                Rp{extraDayRate.toLocaleString('id-ID')}
              </strong>
            </div>
            <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/70">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                Denda Telat
              </span>
              <strong className="font-serif text-base sm:text-lg font-bold text-red-700 block mt-0.5 tabular-nums">
                Rp{lateFeeRate.toLocaleString('id-ID')}/hr
              </strong>
            </div>
          </div>

          {activeFacilities.length > 0 && (
            <div className="space-y-2 pt-1">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400 block">
                Fasilitas Layanan Aktif
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeFacilities.map((fac) => (
                  <div
                    key={fac.id}
                    className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/70 flex items-start gap-2 text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="font-bold text-stone-800 leading-tight">{fac.title}</p>
                      {fac.desc && (
                        <p className="text-[10.5px] text-stone-500 mt-0.5 leading-snug">{fac.desc}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {cfg.openingHours && (
            <div className="pt-2 border-t border-stone-100 flex items-start gap-2 text-[11px] text-stone-500">
              <MapPin className="w-3.5 h-3.5 text-[#7A1C30] flex-shrink-0 mt-0.5" />
              <span>
                <strong className="text-stone-700">{cfg.openingHours}</strong> &bull; {cfg.address}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Terms and Conditions Box (Synced with Admin Settings -> Panduan & Syarat) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#ECD9DF] shadow-xs max-w-5xl mx-auto">
        <h3 className="font-serif text-xl font-bold text-stone-900 mb-4 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#7A1C30]" />
          <span>Syarat &amp; Ketentuan Umum Sewa</span>
        </h3>
        <ul className="space-y-2.5 text-xs text-stone-600 leading-relaxed">
          {termsList.map((term, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#FAF0F3] text-[#7A1C30] border border-[#E5C3CE] text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{term}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
