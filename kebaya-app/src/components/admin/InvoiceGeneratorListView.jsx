import React from 'react';
import { FileText, CheckCircle2, Clock } from 'lucide-react';

// Daftar & Cetak Invoice Sewa
export function InvoiceGeneratorListView({ bookings, onOpenInvoice }) {
  const paidInvoices = bookings.filter((b) => b.paymentStatus === 'PAID');
  const unpaidInvoices = bookings.filter((b) => b.paymentStatus !== 'PAID');
  const totalTagihan = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const totalPaid = paidInvoices.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const totalRemaining = unpaidInvoices.reduce((sum, b) => sum + (b.remainingAmount || 0), 0);

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Invoice Generator &amp; Arsip Tagihan
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Daftar resmi invoice sewa FlashKeyBaya, siap cetak PDF dan kirim langsung via WhatsApp
          </p>
        </div>
      </div>

      {/* 3-Card Financial Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Nilai Invoice
            </span>
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#7A1C30] flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tabular-nums">
            Rp{totalTagihan.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Dari {bookings.length} invoice resmi terdaftar
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Invoice Lunas (PAID)
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums">
            Rp{totalPaid.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            {paidInvoices.length} invoice sudah lunas penuh
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Menunggu Pelunasan
            </span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-[#7A1C30] tabular-nums">
            Rp{totalRemaining.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            {unpaidInvoices.length} invoice berstatus DP / belum lunas
          </p>
        </div>
      </div>

      {/* Mobile Stacked Invoice Cards */}
      <div className="md:hidden space-y-3">
        {bookings.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono font-bold text-[#7A1C30]">{b.invoiceNo || b.id}</span>
                <p className="font-bold text-stone-900 text-sm truncate mt-0.5">{b.customerName}</p>
                <p className="text-[11px] text-stone-500 truncate">{b.kebayaName} ({b.kebayaId})</p>
              </div>
              <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] flex-shrink-0 ${
                b.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {b.paymentStatus}
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-100">
              <div>
                <span className="text-[10px] text-stone-400 block">
                  {b.pickupDate.split(' ')[0]} s/d {b.returnDate.split(' ')[0]}
                </span>
                <strong className="text-sm text-stone-900 tabular-nums">
                  Rp{b.totalPrice.toLocaleString('id-ID')}
                </strong>
              </div>
              <button
                onClick={() => onOpenInvoice(b.id)}
                className="px-3.5 py-1.5 rounded-lg bg-[#FAF0F3] hover:bg-[#7A1C30] text-[#7A1C30] hover:text-white border border-[#E5C3CE] text-[11px] font-bold transition-colors cursor-pointer"
              >
                Buka Invoice
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-3xl border border-stone-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF6F7] border-b border-rose-100 text-stone-600 uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3.5 px-4 text-left">No. Invoice</th>
                <th className="py-3.5 px-4 text-left">Customer</th>
                <th className="py-3.5 px-4 text-left">Kebaya Disewa</th>
                <th className="py-3.5 px-4 text-left">Jadwal Sewa</th>
                <th className="py-3.5 px-4 text-right">Total Tagihan</th>
                <th className="py-3.5 px-4 text-center">Status Bayar</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-rose-50/30 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#7A1C30] whitespace-nowrap">
                    {b.invoiceNo || b.id}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-stone-900">{b.customerName}</p>
                    <span className="font-mono text-[10px] text-stone-400">{b.phone}</span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-stone-800">
                    {b.kebayaName} ({b.kebayaId})
                  </td>
                  <td className="py-3.5 px-4 text-stone-600 whitespace-nowrap">
                    <span>{b.pickupDate.split(' ')[0]} s/d {b.returnDate.split(' ')[0]}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-bold text-stone-900 whitespace-nowrap">
                    Rp{b.totalPrice.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                      b.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => onOpenInvoice(b.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF0F3] hover:bg-[#7A1C30] text-[#7A1C30] hover:text-white border border-[#E5C3CE] text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      Buka Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-stone-50/90 border-t border-stone-200 text-xs">
              <tr>
                <td colSpan={4} className="py-3.5 px-4 font-bold text-stone-700">
                  Total ({bookings.length} invoice)
                </td>
                <td className="py-3.5 px-4 text-right tabular-nums font-bold text-stone-900 whitespace-nowrap">
                  Rp{totalTagihan.toLocaleString('id-ID')}
                </td>
                <td colSpan={2} className="py-3.5 px-4 text-center text-[11px] font-semibold text-stone-600">
                  {paidInvoices.length} Lunas &bull; {unpaidInvoices.length} Belum Lunas
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
