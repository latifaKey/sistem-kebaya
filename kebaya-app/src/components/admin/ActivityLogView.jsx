import React from 'react';

// Activity & Audit Log Sistem
export function ActivityLogView() {
  const logs = [
    { time: "2026-11-20 10:45", user: "Admin Owner", action: "Konfirmasi Pelunasan RES-50872 (Alma - Selena Burgundy) sebesar Rp390.000 via BCA", type: "payment" },
    { time: "2026-11-20 09:15", user: "Customer Web", action: "Reservasi online baru RES-43068 oleh Fitri Hidayati (Ariana Rose Gold)", type: "booking" },
    { time: "2026-11-19 16:30", user: "Staff Atelier", action: "Selesai QC & Laundry kebaya FKB-01 siap masuk Rak A01 Home Studio Trowulan", type: "maintenance" },
    { time: "2026-11-19 14:00", user: "Admin Owner", action: "Generate Invoice resmi RES-26640 Tyas Rizky Amalia & dikirim via WhatsApp", type: "invoice" },
    { time: "2026-11-19 11:20", user: "Admin Owner", action: "Penjadwalan fitting baru APT-101 Rani Maulida di Studio Trowulan", type: "appointment" },
    { time: "2026-11-18 17:00", user: "Staff Atelier", action: "Pencatatan ukuran Free Resize custom LD 96cm untuk reservasi wisuda", type: "sizing" },
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
          Activity &amp; Audit Log Sistem
        </h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Catatan riwayat transaksi, perubahan data reservasi, dan aktivitas staf studio secara otomatis
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-2xs p-6 space-y-4">
        {logs.map((lg, i) => (
          <div key={i} className="flex items-start gap-3 pb-3 border-b border-stone-100 last:border-0 last:pb-0 text-xs">
            <span className="w-2 h-2 rounded-full bg-[#7A1C30] flex-shrink-0 mt-1.5" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-stone-800 leading-relaxed">{lg.action}</p>
              <div className="flex items-center gap-3 text-[10px] text-stone-400 mt-1">
                <span>Waktu: <strong className="text-stone-600 font-mono">{lg.time}</strong></span>
                <span>&bull;</span>
                <span>Oleh: <strong className="text-stone-600">{lg.user}</strong></span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md text-[10px] uppercase font-bold bg-stone-100 text-stone-600">
              {lg.type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
