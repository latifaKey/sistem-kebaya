import React, { useState } from 'react';
import { Search, Plus, Wallet, Receipt, Truck } from 'lucide-react';
import { INITIAL_PAYMENTS, STUDIO_CONFIG } from '../../data/financialData';

export function PaymentView({ onOpenInvoice }) {
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [search, setSearch] = useState('');
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

  // New payment form state
  const [newCust, setNewCust] = useState('');
  const [newBookingId, setNewBookingId] = useState('');
  const [newType, setNewType] = useState('Pelunasan');
  const [newAmount, setNewAmount] = useState('200000');
  const [isLuarKota, setIsLuarKota] = useState(false);
  const [newShipping, setNewShipping] = useState('0');

  const filtered = payments.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.customerName.toLowerCase().includes(q) ||
      p.bookingId.toLowerCase().includes(q) ||
      p.type.toLowerCase().includes(q) ||
      String(p.amount).includes(q)
    );
  });

  // Honest totals derived directly from recorded rows
  const totalNominalAll = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalOngkirAll = payments.reduce((sum, p) => sum + (p.shippingFee || 0), 0);
  const totalPenerimaanAll = totalNominalAll + totalOngkirAll;
  const luarKotaCount = payments.filter((p) => p.isLuarKota || (p.shippingFee || 0) > 0).length;

  const filteredNominal = filtered.reduce((sum, p) => sum + (p.amount || 0), 0);
  const filteredOngkir = filtered.reduce((sum, p) => sum + (p.shippingFee || 0), 0);

  const previewAmount = parseInt(newAmount, 10) || 0;
  const previewShipping = isLuarKota ? (parseInt(newShipping, 10) || 0) : 0;
  const previewTotal = previewAmount + previewShipping;

  const handleToggleLuarKota = (nextVal) => {
    setIsLuarKota(nextVal);
    if (nextVal && (!newShipping || newShipping === '0')) {
      setNewShipping('20000');
    } else if (!nextVal) {
      setNewShipping('0');
    }
  };

  const handleAddPayment = (e) => {
    e.preventDefault();
    if (!newCust || !newBookingId) return;

    const newEntry = {
      id: `PAY-${Date.now().toString().slice(-4)}`,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      bookingId: newBookingId.trim().toUpperCase(),
      customerName: newCust.trim(),
      isLuarKota,
      type: newType,
      amount: previewAmount,
      shippingFee: previewShipping,
      status: 'PAID'
    };

    setPayments([newEntry, ...payments]);
    setIsRecordModalOpen(false);
    setNewCust('');
    setNewBookingId('');
    setNewAmount('200000');
    setIsLuarKota(false);
    setNewShipping('0');
  };

  return (
    <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
      
      {/* Title & Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-stone-900">
            Payment Management
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Rekap pembayaran DP, pelunasan sewa, dan biaya ongkir pengiriman luar kota
          </p>
        </div>

        <button
          onClick={() => setIsRecordModalOpen(true)}
          className="px-5 py-2.5 rounded-full btn-glass-primary text-xs font-bold uppercase tracking-wider shadow-md flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Catat Pembayaran</span>
        </button>
      </div>

      {/* Clear 3-Card Financial Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Penerimaan
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums">
            Rp{totalPenerimaanAll.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Gabungan nominal sewa + ongkir ({payments.length} pembayaran)
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Nominal Sewa &amp; DP
            </span>
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#7A1C30] flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tabular-nums">
            Rp{totalNominalAll.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Dari {payments.length} transaksi tercatat
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Biaya Ongkir
            </span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-amber-800 tabular-nums">
            Rp{totalOngkirAll.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Dari {luarKotaCount} pengiriman luar kota
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-xs max-w-md relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari booking, nama, nominal, jenis..."
          className="w-full pl-9 pr-3 py-1.5 text-xs outline-hidden"
        />
      </div>

      {/* Mobile Stacked Payment Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="font-mono font-bold text-stone-900">{p.bookingId}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                    p.type === 'DP' ? 'bg-purple-100 text-purple-800' : 'bg-rose-100 text-[#7A1C30]'
                  }`}>
                    {p.type}
                  </span>
                  {p.isLuarKota && (
                    <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800">
                      Luar Kota
                    </span>
                  )}
                </div>
                <p className="font-bold text-stone-900 text-sm mt-1 truncate">{p.customerName}</p>
                <p className="text-[10.5px] text-stone-400">{p.date}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-stone-900 tabular-nums">Rp{p.amount.toLocaleString('id-ID')}</p>
                {p.shippingFee > 0 && (
                  <p className="text-[10px] text-amber-700 font-semibold tabular-nums">
                    +Ongkir Rp{p.shippingFee.toLocaleString('id-ID')}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-100">
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                {p.status}
              </span>
              <div className="flex items-center gap-1.5">
                <a
                  href={`https://api.whatsapp.com/send?phone=${STUDIO_CONFIG.whatsappNumber}&text=Kwitansi%20pembayaran%20${p.bookingId}%20telah%20diverifikasi.`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold"
                >
                  WA Tagihan
                </a>
                <button
                  onClick={() => onOpenInvoice(p.bookingId)}
                  className="px-2.5 py-1 rounded-lg border border-stone-200 text-stone-700 text-[11px] font-medium cursor-pointer"
                >
                  Invoice
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Payments Table */}
      <div className="hidden md:block bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF6F7] text-stone-600 font-bold uppercase tracking-wider text-[10px] border-b border-rose-100">
              <tr>
                <th className="py-4 px-4 text-left">TANGGAL</th>
                <th className="py-4 px-4 text-left">BOOKING</th>
                <th className="py-4 px-4 text-left">CUSTOMER</th>
                <th className="py-4 px-3 text-center">JENIS</th>
                <th className="py-4 px-3 text-right">NOMINAL</th>
                <th className="py-4 px-3 text-right">ONGKIR</th>
                <th className="py-4 px-3 text-center">STATUS</th>
                <th className="py-4 px-4 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-rose-50/40 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-stone-600 whitespace-nowrap">{p.date}</td>
                  
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="font-mono font-bold text-stone-900">{p.bookingId}</span>
                    {p.isLuarKota && (
                      <span className="ml-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800">
                        Luar Kota
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 font-bold text-stone-900">{p.customerName}</td>
                  
                  <td className="py-3.5 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      p.type === 'DP' ? 'bg-purple-100 text-purple-800' : 'bg-rose-100 text-[#7A1C30]'
                    }`}>
                      {p.type}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-right tabular-nums font-bold text-stone-900 whitespace-nowrap">
                    Rp{p.amount.toLocaleString('id-ID')}
                  </td>

                  <td className="py-3.5 px-3 text-right tabular-nums text-stone-500 whitespace-nowrap">
                    {p.shippingFee > 0 ? `Rp${p.shippingFee.toLocaleString('id-ID')}` : '-'}
                  </td>

                  <td className="py-3.5 px-3 text-center">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      {p.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <a
                        href={`https://api.whatsapp.com/send?phone=${STUDIO_CONFIG.whatsappNumber}&text=Kwitansi%20pembayaran%20${p.bookingId}%20telah%20diverifikasi.`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-semibold"
                      >
                        WA Tagihan
                      </a>
                      <button
                        onClick={() => onOpenInvoice(p.bookingId)}
                        className="px-2 py-1 rounded-md border border-stone-200 text-stone-700 hover:bg-stone-50 text-[10px] cursor-pointer"
                      >
                        Invoice
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-stone-50/90 border-t border-stone-200 text-xs">
              <tr>
                <td colSpan={4} className="py-3.5 px-4 font-bold text-stone-700">
                  Total ({filtered.length} baris ditampilkan)
                </td>
                <td className="py-3.5 px-3 text-right tabular-nums font-bold text-stone-900 whitespace-nowrap">
                  Rp{filteredNominal.toLocaleString('id-ID')}
                </td>
                <td className="py-3.5 px-3 text-right tabular-nums font-bold text-amber-800 whitespace-nowrap">
                  Rp{filteredOngkir.toLocaleString('id-ID')}
                </td>
                <td colSpan={2} className="py-3.5 px-4 text-center font-bold text-emerald-700 whitespace-nowrap">
                  Grand Total: Rp{(filteredNominal + filteredOngkir).toLocaleString('id-ID')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-100">
            <h3 className="font-serif text-xl font-bold text-stone-900 mb-3">
              Catat Pembayaran Masuk
            </h3>

            <form onSubmit={handleAddPayment} className="space-y-3.5 text-xs">
              <div>
                <label className="text-stone-600 font-semibold block mb-1">ID Booking / Invoice *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: RES-43068"
                  value={newBookingId}
                  onChange={(e) => setNewBookingId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 font-mono outline-hidden focus:border-[#7A1C30]"
                />
              </div>

              <div>
                <label className="text-stone-600 font-semibold block mb-1">Nama Customer *</label>
                <input
                  type="text"
                  required
                  placeholder="Nama lengkap customer"
                  value={newCust}
                  onChange={(e) => setNewCust(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 outline-hidden focus:border-[#7A1C30]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-stone-600 font-semibold block mb-1">Jenis Pembayaran</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-white outline-hidden focus:border-[#7A1C30]"
                  >
                    <option value="DP">Uang Muka (DP)</option>
                    <option value="Pelunasan">Pelunasan</option>
                  </select>
                </div>

                <div>
                  <label className="text-stone-600 font-semibold block mb-1">Nominal Sewa / DP (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-200 font-bold outline-hidden focus:border-[#7A1C30]"
                  />
                </div>
              </div>

              {/* Pengiriman & Biaya Ongkir */}
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2.5">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <div>
                    <span className="font-semibold text-stone-800 block">Pengiriman Luar Kota (Ekspedisi)</span>
                    <span className="text-[10.5px] text-stone-500">Aktifkan jika ada biaya ongkir Paxel / JNE</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isLuarKota}
                    onChange={(e) => handleToggleLuarKota(e.target.checked)}
                    className="w-4 h-4 accent-[#7A1C30] cursor-pointer"
                  />
                </label>

                {isLuarKota && (
                  <div>
                    <label className="text-stone-600 font-semibold block mb-1">Biaya Ongkir (Rp)</label>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={newShipping}
                      onChange={(e) => setNewShipping(e.target.value)}
                      placeholder="Contoh: 20000"
                      className="w-full p-2 rounded-xl border border-stone-200 bg-white font-bold outline-hidden focus:border-[#7A1C30]"
                    />
                  </div>
                )}
              </div>

              {/* Live Total Preview */}
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                <span className="font-semibold">Total Diterima (Nominal + Ongkir):</span>
                <strong className="text-sm font-bold tabular-nums">
                  Rp{previewTotal.toLocaleString('id-ID')}
                </strong>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full btn-glass-primary font-bold text-xs uppercase cursor-pointer"
                >
                  Simpan Pembayaran
                </button>
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
                  className="px-4 py-3 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
