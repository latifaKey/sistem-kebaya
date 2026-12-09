import React from 'react';
import { CheckCircle2 } from 'lucide-react';

// Alur Maintenance & Free Laundry Kebaya (sinkron real-time dengan Katalog, Booking, dan Status Inventaris)
export function MaintenanceLaundryView({ stages = [], items = [], onMoveItem }) {
  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Alur Maintenance &amp; Free Laundry FlashKeyBaya
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Kebaya yang di-set Maintenance di Katalog atau selesai disewa di Data Booking otomatis masuk ke sini. Saat klik &ldquo;Selesai &amp; Masuk Rak ✓&rdquo;, status otomatis kembali Ready di Rak.
          </p>
        </div>

        <span className="self-start sm:self-auto px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-50 text-[#7A1C30] border border-rose-200">
          {items.length} Kebaya dalam Antrean
        </span>
      </div>

      {items.length === 0 && (
        <div className="p-6 rounded-3xl bg-emerald-50/70 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <div>
            <p className="font-bold">Semua kebaya sudah selesai perawatan &amp; Ready di Rak!</p>
            <p className="text-[11px] opacity-85 mt-0.5">
              Anda bisa menandai kebaya ke Maintenance dari menu <strong>Katalog Kebaya</strong>, atau mengubah booking ke <strong>Sudah Kembali (Selesai)</strong> agar otomatis masuk antrean laundry di sini.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stages.map((stage, idx) => {
          const stageItems = items.filter((it) => it.stageIndex === idx);

          return (
            <div key={stage.id} className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#7A1C30] flex-shrink-0" />
                    <h3 className="font-serif font-bold text-sm text-stone-900 truncate">{stage.title}</h3>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 flex-shrink-0">
                    {stageItems.length}
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 leading-relaxed mb-4">{stage.desc}</p>

                <div className="space-y-3">
                  {stageItems.length > 0 ? (
                    stageItems.map((it) => (
                      <div key={it.id} className="p-3 rounded-2xl bg-stone-50 border border-stone-200/60 text-xs space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-mono font-bold text-[#7A1C30] text-[11px]">{it.code}</span>
                          <span className="text-[10px] text-stone-400">{it.tgl}</span>
                        </div>
                        <div>
                          <p className="font-bold text-stone-800">{it.name}</p>
                          <p className="text-[10px] text-stone-500">Sumber: {it.customer}</p>
                        </div>
                        <p className="text-[10px] text-emerald-800 italic bg-emerald-50/80 p-1.5 rounded-lg border border-emerald-100">
                          {it.note}
                        </p>
                        <div className="flex items-center gap-1.5 pt-0.5">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => onMoveItem(it.id, -1)}
                              title="Kembalikan ke tahap sebelumnya"
                              className="px-2.5 py-2 rounded-xl text-[11px] font-medium bg-white border border-stone-200 text-stone-600 hover:border-stone-400 hover:text-stone-900 transition-colors cursor-pointer"
                            >
                              &larr;
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onMoveItem(it.id, 1)}
                            className="flex-1 py-2 rounded-xl text-[11px] font-semibold bg-rose-50 text-[#7A1C30] hover:bg-[#7A1C30] hover:text-white transition-colors cursor-pointer"
                          >
                            {idx === stages.length - 1 ? 'Selesai & Masuk Rak ✓' : 'Update Progres →'}
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 rounded-2xl border border-dashed border-stone-200 text-center text-[11px] text-stone-400">
                      Tidak ada kebaya di tahap ini
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
