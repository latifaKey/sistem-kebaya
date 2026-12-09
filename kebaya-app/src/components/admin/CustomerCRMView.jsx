import React from 'react';
import { Send } from 'lucide-react';

// Database Pelanggan & CRM (tersinkronisasi otomatis dengan data bookings)
export function CustomerCRMView({ bookings = [] }) {
  // Aggregate customer history live from bookings
  const customerMap = new Map();
  bookings.forEach((b) => {
    const key = b.phone || b.customerName;
    const existing = customerMap.get(key);
    const sizeText = b.measurements
      ? `LD ${b.measurements.lingkarDada}, LP ${b.measurements.lingkarPinggang}`
      : '-';

    if (existing) {
      existing.totalRent += 1;
      existing.totalSpend += b.totalPrice || 0;
    } else {
      customerMap.set(key, {
        name: b.customerName,
        phone: b.phone,
        city: b.address || '-',
        totalRent: 1,
        totalSpend: b.totalPrice || 0,
        size: sizeText,
        lastOrder: b.id
      });
    }
  });

  const customers = Array.from(customerMap.values());

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Database Pelanggan &amp; CRM FlashKeyBaya
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Riwayat fitting, ukuran tubuh tersimpan, dan total transaksi pelanggan ({customers.length} pelanggan)
          </p>
        </div>
      </div>

      {/* Mobile Stacked Customer Cards */}
      <div className="md:hidden space-y-3">
        {customers.map((c) => (
          <div key={c.phone || c.name} className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-stone-900 text-sm truncate">{c.name}</p>
                <p className="font-mono text-[11px] text-stone-400">{c.phone}</p>
                <p className="text-[11px] text-stone-600 mt-1 line-clamp-1">{c.city}</p>
              </div>
              <a
                href={`https://api.whatsapp.com/send?phone=${c.phone}&text=Halo%20Kak%20${encodeURIComponent(c.name)},%20salam%20hangat%20dari%20FlashKeyBaya%20Mojokerto.`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 font-semibold text-[11px] border border-emerald-200 flex-shrink-0"
              >
                <Send className="w-3 h-3 text-emerald-600" />
                <span>Chat</span>
              </a>
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-stone-100">
              <span className="px-2 py-0.5 rounded-md bg-stone-100 font-mono text-[10.5px] text-stone-700">
                {c.size}
              </span>
              <span className="font-bold text-emerald-700 tabular-nums">
                {c.totalRent}x &bull; Rp{c.totalSpend.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop CRM Table */}
      <div className="hidden md:block bg-white rounded-3xl border border-stone-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF6F7] border-b border-rose-100 text-stone-600 uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3.5 px-4 text-left">Nama Customer</th>
                <th className="py-3.5 px-4 text-left">Domisili</th>
                <th className="py-3.5 px-4 text-left">Profil Ukuran Tubuh</th>
                <th className="py-3.5 px-4 text-center">Total Sewa</th>
                <th className="py-3.5 px-4 text-right">Total Belanja</th>
                <th className="py-3.5 px-4 text-center">Order Terakhir</th>
                <th className="py-3.5 px-4 text-center">Kontak WA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {customers.map((c) => (
                <tr key={c.phone || c.name} className="hover:bg-rose-50/30 transition-colors">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-stone-900">{c.name}</p>
                    <span className="font-mono text-[11px] text-stone-400">{c.phone}</span>
                  </td>
                  <td className="py-3.5 px-4 text-stone-700 max-w-[220px] truncate" title={c.city}>
                    {c.city}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-1 rounded-md bg-stone-100 font-mono text-[11px] text-stone-700">
                      {c.size}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-stone-800">{c.totalRent}x</td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-bold text-emerald-700 whitespace-nowrap">Rp{c.totalSpend.toLocaleString('id-ID')}</td>
                  <td className="py-3.5 px-4 text-center font-mono text-stone-500">{c.lastOrder}</td>
                  <td className="py-3.5 px-4 text-center">
                    <a
                      href={`https://api.whatsapp.com/send?phone=${c.phone}&text=Halo%20Kak%20${encodeURIComponent(c.name)},%20salam%20hangat%20dari%20FlashKeyBaya%20Mojokerto.`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-[11px] border border-emerald-200"
                    >
                      <Send className="w-3 h-3 text-emerald-600" />
                      <span>Chat</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
