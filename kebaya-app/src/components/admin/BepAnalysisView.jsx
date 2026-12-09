import React, { useState } from 'react';
import { CheckCircle2, Clock, TrendingUp, Coins, Award } from 'lucide-react';

// Analisis Break-Even Point (BEP) & ROI Aset Kebaya (live dari data kebayas & bookings)
export function BepAnalysisView({ kebayas = [], bookings = [] }) {
  // Editable initial asset cost per kebaya (persisted in localStorage)
  const [modalMap, setModalMap] = useState(() => {
    try {
      const saved = localStorage.getItem('flashkeybaya_asset_modal_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const handleModalChange = (kebayaId, nextVal) => {
    const numeric = Math.max(0, Number(nextVal) || 0);
    setModalMap((prev) => {
      const updated = { ...prev, [kebayaId]: numeric };
      try {
        localStorage.setItem('flashkeybaya_asset_modal_v1', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  // Derive live BEP & ROI metrics per kebaya
  const rows = kebayas.map((k) => {
    const code = k.code || k.id;
    const defaultModal = (k.rentalPrice || 390000) >= 500000 ? 1800000 : 1200000;
    const modal = modalMap[k.id] ?? defaultModal;

    const kebayaBookings = bookings.filter(
      (b) => (b.kebayaId === k.id || b.kebayaId === code) && b.status !== 'Cancelled'
    );
    const liveRentCount = kebayaBookings.length;
    const liveRevenue = kebayaBookings.reduce((sum, b) => sum + (b.paidAmount || 0), 0);

    // Combine historical rented count if any, or rely cleanly on live bookings + historical base
    const baseTimesRented = k.timesRented || 0;
    const totalRented = baseTimesRented + liveRentCount;
    const totalRevenue = baseTimesRented * (k.rentalPrice || 390000) + liveRevenue;

    const roi = modal > 0 ? Math.round(((totalRevenue - modal) / modal) * 100) : 0;
    const progressPct = modal > 0 ? Math.min(100, Math.round((totalRevenue / modal) * 100)) : 100;
    const remainingToBep = Math.max(0, modal - totalRevenue);
    const bepMet = totalRevenue >= modal;

    return {
      id: k.id,
      code,
      name: k.name,
      modal,
      rented: totalRented,
      revenue: totalRevenue,
      roi,
      progressPct,
      remainingToBep,
      bepMet
    };
  });

  const totalModalAll = rows.reduce((sum, r) => sum + r.modal, 0);
  const totalRevenueAll = rows.reduce((sum, r) => sum + r.revenue, 0);
  const totalRentedAll = rows.reduce((sum, r) => sum + r.rented, 0);
  const bepMetCount = rows.filter((r) => r.bepMet).length;
  const overallRoi =
    totalModalAll > 0 ? Math.round(((totalRevenueAll - totalModalAll) / totalModalAll) * 100) : 0;
  const topPerformer = [...rows].sort((a, b) => b.revenue - a.revenue)[0];

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
          Analisis Break-Even Point (BEP) &amp; ROI Aset Kebaya
        </h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Perhitungan otomatis balik modal (BEP) dari data koleksi &amp; booking. Anda bisa ubah Modal Awal tiap kebaya langsung di tabel.
        </p>
      </div>

      {/* 3-Card Financial Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Pendapatan Aset
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums">
            Rp{totalRevenueAll.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            ROI Kumulatif: <strong className={overallRoi >= 0 ? 'text-emerald-700' : 'text-rose-700'}>{overallRoi >= 0 ? `+${overallRoi}%` : `${overallRoi}%`}</strong>
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Modal Awal Aset
            </span>
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#7A1C30] flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tabular-nums">
            Rp{totalModalAll.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            {bepMetCount} dari {rows.length} koleksi sudah balik modal (BEP)
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Koleksi Paling Produktif
            </span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-xl sm:text-2xl font-bold text-[#7A1C30] truncate">
            {topPerformer ? `${topPerformer.code} ${topPerformer.name}` : '-'}
          </p>
          <p className="text-[11px] text-stone-500 mt-1 tabular-nums">
            {topPerformer ? `${topPerformer.rented}x sewa • Rp${topPerformer.revenue.toLocaleString('id-ID')}` : 'Belum ada data'}
          </p>
        </div>
      </div>

      {/* Mobile Stacked BEP Cards */}
      <div className="md:hidden space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 space-y-3 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono font-bold text-[#7A1C30] text-[11px]">{r.code}</span>
                <p className="font-bold text-stone-900 text-sm truncate">{r.name}</p>
              </div>
              {r.bepMet ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px] flex-shrink-0">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Lunas BEP
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[10px] flex-shrink-0">
                  <Clock className="w-3 h-3" />
                  {r.progressPct}% BEP
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-stone-50 border border-stone-100">
              <div>
                <label className="text-[10px] text-stone-500 block mb-1">Modal Awal (Rp)</label>
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={r.modal}
                  onChange={(e) => handleModalChange(r.id, e.target.value)}
                  className="w-full px-2 py-1 rounded-lg border border-stone-200 bg-white font-mono font-semibold text-stone-800 text-xs outline-hidden focus:border-[#7A1C30]"
                />
              </div>
              <div className="text-right flex flex-col justify-between">
                <span className="text-[10px] text-stone-500">Pendapatan ({r.rented}x)</span>
                <strong className="text-emerald-700 font-bold tabular-nums text-sm">
                  Rp{r.revenue.toLocaleString('id-ID')}
                </strong>
                <span className="text-[10px] font-bold text-stone-600">
                  ROI: {r.roi >= 0 ? `+${r.roi}%` : `${r.roi}%`}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop BEP Table */}
      <div className="hidden md:block bg-white rounded-3xl border border-stone-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF6F7] border-b border-rose-100 text-stone-600 uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3.5 px-4 text-left">Koleksi Kebaya</th>
                <th className="py-3.5 px-4 text-right">Modal Awal Aset (Edit)</th>
                <th className="py-3.5 px-4 text-center">Frekuensi Sewa</th>
                <th className="py-3.5 px-4 text-right">Total Pendapatan</th>
                <th className="py-3.5 px-4 text-center">ROI (%)</th>
                <th className="py-3.5 px-4 text-center">Status BEP (Otomatis)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-rose-50/30 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-mono font-bold text-[#7A1C30] text-[11px]">{r.code}</span>
                    <p className="font-bold text-stone-900">{r.name}</p>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={r.modal}
                      onChange={(e) => handleModalChange(r.id, e.target.value)}
                      aria-label={`Modal awal ${r.code}`}
                      className="w-28 px-2.5 py-1 rounded-lg border border-stone-200 bg-stone-50/80 text-right font-mono font-semibold text-stone-800 outline-hidden focus:border-[#7A1C30] focus:bg-white"
                    />
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-stone-800 whitespace-nowrap">
                    {r.rented}x sewa
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-bold text-emerald-700 whitespace-nowrap">
                    Rp{r.revenue.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`px-2 py-1 rounded-md font-bold text-[11px] tabular-nums ${
                      r.roi >= 0
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {r.roi >= 0 ? `+${r.roi}%` : `${r.roi}%`}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    {r.bepMet ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10.5px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Lunas BEP</span>
                      </span>
                    ) : (
                      <div className="inline-flex flex-col items-center gap-0.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[10px]">
                          <Clock className="w-3 h-3" />
                          <span>Belum BEP ({r.progressPct}%)</span>
                        </span>
                        <span className="text-[9.5px] text-stone-500 tabular-nums">
                          Kurang Rp{r.remainingToBep.toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-stone-50/90 border-t border-stone-200 text-xs">
              <tr>
                <td className="py-3.5 px-4 font-bold text-stone-700">
                  Total ({rows.length} koleksi)
                </td>
                <td className="py-3.5 px-4 text-right tabular-nums font-bold text-stone-900 whitespace-nowrap">
                  Rp{totalModalAll.toLocaleString('id-ID')}
                </td>
                <td className="py-3.5 px-4 text-center font-bold text-stone-800 whitespace-nowrap">
                  {totalRentedAll}x sewa
                </td>
                <td className="py-3.5 px-4 text-right tabular-nums font-bold text-emerald-700 whitespace-nowrap">
                  Rp{totalRevenueAll.toLocaleString('id-ID')}
                </td>
                <td className="py-3.5 px-4 text-center font-bold text-emerald-800">
                  {overallRoi >= 0 ? `+${overallRoi}%` : `${overallRoi}%`}
                </td>
                <td className="py-3.5 px-4 text-center text-[11px] font-semibold text-stone-600">
                  {bepMetCount}/{rows.length} Lunas BEP
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
