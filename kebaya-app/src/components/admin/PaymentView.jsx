import React, { useState } from 'react';
import {
  Search,
  Plus,
  Wallet,
  Receipt,
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  Image as ImageIcon
} from 'lucide-react';
import { INITIAL_PAYMENTS, STUDIO_CONFIG } from '../../data/financialData';

function getPaymentStatusMeta(status) {
  if (status === 'PENDING') {
    return {
      label: 'Menunggu Verifikasi',
      cls: 'bg-amber-50 text-amber-800 border border-amber-200'
    };
  }
  if (status === 'REJECTED') {
    return {
      label: 'Ditolak',
      cls: 'bg-red-50 text-red-700 border border-red-200'
    };
  }
  return {
    label: 'Terverifikasi',
    cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200'
  };
}

export function PaymentView({
  payments = INITIAL_PAYMENTS,
  studioConfig = STUDIO_CONFIG,
  onAddPayment,
  onVerifyPayment,
  onRejectPayment,
  onOpenInvoice
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [previewPayment, setPreviewPayment] = useState(null);

  // New payment form state
  const [newCust, setNewCust] = useState('');
  const [newBookingId, setNewBookingId] = useState('');
  const [newType, setNewType] = useState('Pelunasan');
  const [newAmount, setNewAmount] = useState('200000');
  const [isLuarKota, setIsLuarKota] = useState(false);
  const [newShipping, setNewShipping] = useState('0');

  const pendingPayments = payments.filter((p) => p.status === 'PENDING');
  const verifiedPayments = payments.filter((p) => p.status === 'PAID');

  const filtered = payments.filter((p) => {
    if (statusFilter === 'PENDING' && p.status !== 'PENDING') return false;
    if (statusFilter === 'PAID' && p.status !== 'PAID') return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.customerName.toLowerCase().includes(q) ||
      p.bookingId.toLowerCase().includes(q) ||
      p.type.toLowerCase().includes(q) ||
      (p.method || '').toLowerCase().includes(q) ||
      String(p.amount).includes(q)
    );
  });

  // Honest totals derived strictly from verified (PAID) rows
  const totalNominalAll = verifiedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalOngkirAll = verifiedPayments.reduce((sum, p) => sum + (p.shippingFee || 0), 0);
  const totalPenerimaanAll = totalNominalAll + totalOngkirAll;
  const luarKotaCount = verifiedPayments.filter((p) => p.isLuarKota || (p.shippingFee || 0) > 0).length;

  const filteredVerified = filtered.filter((p) => p.status === 'PAID');
  const filteredNominal = filteredVerified.reduce((sum, p) => sum + (p.amount || 0), 0);
  const filteredOngkir = filteredVerified.reduce((sum, p) => sum + (p.shippingFee || 0), 0);

  const previewAmount = parseInt(newAmount, 10) || 0;
  const previewShipping = isLuarKota ? (parseInt(newShipping, 10) || 0) : 0;
  const previewTotal = previewAmount + previewShipping;

  const waNumber = studioConfig?.whatsappNumber || STUDIO_CONFIG.whatsappNumber;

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
      method: 'Manual Admin',
      amount: previewAmount,
      shippingFee: previewShipping,
      status: 'PAID'
    };

    if (onAddPayment) {
      onAddPayment(newEntry);
    }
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
            Gabungan sewa + ongkir terverifikasi ({verifiedPayments.length} pembayaran)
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
            Dari {verifiedPayments.length} transaksi terverifikasi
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

      {/* Pending Verification Alert Banner */}
      {pendingPayments.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5 text-amber-900">
            <Clock className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                {pendingPayments.length} Bukti Transfer Menunggu Verifikasi
              </p>
              <p className="text-amber-800/90 text-[11px] mt-0.5">
                Periksa bukti pembayaran yang diunggah customer lalu klik Verifikasi agar status booking &amp; rekap keuangan otomatis terbarui.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'PENDING' ? 'ALL' : 'PENDING')}
            className="px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-100/60 font-semibold text-[11px] cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            {statusFilter === 'PENDING' ? 'Tampilkan Semua' : `Filter Menunggu (${pendingPayments.length})`}
          </button>
        </div>
      )}

      {/* Search & Status Filter Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-xs flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari booking, nama, nominal, metode..."
            className="w-full pl-9 pr-3 py-1.5 text-xs outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {[
            { id: 'ALL', label: `Semua (${payments.length})` },
            { id: 'PENDING', label: `Menunggu (${pendingPayments.length})` },
            { id: 'PAID', label: `Terverifikasi (${verifiedPayments.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#FAF0F3] text-[#7A1C30] border-[#E5C3CE]'
                  : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Stacked Payment Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((p) => {
          const stMeta = getPaymentStatusMeta(p.status);
          return (
            <div key={p.id} className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span className="font-mono font-bold text-stone-900">{p.bookingId}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                      p.type === 'DP' ? 'bg-purple-50 text-purple-800 border border-purple-200' : 'bg-[#FAF0F3] text-[#7A1C30] border border-[#E5C3CE]'
                    }`}>
                      {p.type}
                    </span>
                    {p.method && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-stone-100 text-stone-600">
                        {p.method}
                      </span>
                    )}
                    {p.isLuarKota && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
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

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${stMeta.cls}`}>
                  {stMeta.label}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {p.proofImage && (
                    <button
                      type="button"
                      onClick={() => setPreviewPayment(p)}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Bukti</span>
                    </button>
                  )}
                  {p.status === 'PENDING' && onVerifyPayment && (
                    <button
                      type="button"
                      onClick={() => onVerifyPayment(p.id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold cursor-pointer"
                    >
                      Verifikasi
                    </button>
                  )}
                  <a
                    href={`https://api.whatsapp.com/send?phone=${waNumber}&text=${encodeURIComponent(`Halo ${p.customerName}, pembayaran ${p.bookingId} sebesar Rp${p.amount.toLocaleString('id-ID')} telah kami verifikasi. Terima kasih!`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold"
                  >
                    WA
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenInvoice(p.bookingId)}
                    className="px-2.5 py-1 rounded-lg border border-stone-200 text-stone-700 text-[11px] font-medium cursor-pointer"
                  >
                    Invoice
                  </button>
                </div>
              </div>
            </div>
          );
        })}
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
              {filtered.map((p) => {
                const stMeta = getPaymentStatusMeta(p.status);
                return (
                  <tr key={p.id} className={`transition-colors ${p.status === 'PENDING' ? 'bg-amber-50/35 hover:bg-amber-50/65' : 'hover:bg-rose-50/40'}`}>
                    <td className="py-3.5 px-4 font-medium text-stone-600 whitespace-nowrap">{p.date}</td>
                    
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-stone-900">{p.bookingId}</span>
                      {p.isLuarKota && (
                        <span className="ml-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          Luar Kota
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-stone-900 block">{p.customerName}</span>
                      {p.method && (
                        <span className="text-[10px] text-stone-400">{p.method}</span>
                      )}
                    </td>
                    
                    <td className="py-3.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.type === 'DP' ? 'bg-purple-50 text-purple-800 border border-purple-200' : 'bg-[#FAF0F3] text-[#7A1C30] border border-[#E5C3CE]'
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

                    <td className="py-3.5 px-3 text-center whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${stMeta.cls}`}>
                        {stMeta.label}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5 flex-wrap">
                        {p.proofImage && (
                          <button
                            type="button"
                            onClick={() => setPreviewPayment(p)}
                            className="px-2 py-1 rounded-md bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Lihat Bukti</span>
                          </button>
                        )}
                        {p.status === 'PENDING' && onVerifyPayment && (
                          <button
                            type="button"
                            onClick={() => onVerifyPayment(p.id)}
                            className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-semibold cursor-pointer"
                          >
                            Verifikasi
                          </button>
                        )}
                        <a
                          href={`https://api.whatsapp.com/send?phone=${waNumber}&text=${encodeURIComponent(`Halo ${p.customerName}, kwitansi pembayaran ${p.bookingId} sebesar Rp${p.amount.toLocaleString('id-ID')} telah kami verifikasi. Terima kasih!`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-semibold"
                        >
                          WA Tagihan
                        </a>
                        <button
                          type="button"
                          onClick={() => onOpenInvoice(p.bookingId)}
                          className="px-2 py-1 rounded-md border border-stone-200 text-stone-700 hover:bg-stone-50 text-[10px] cursor-pointer"
                        >
                          Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-stone-50/90 border-t border-stone-200 text-xs">
              <tr>
                <td colSpan={4} className="py-3.5 px-4 font-bold text-stone-700">
                  Total Terverifikasi ({filteredVerified.length} dari {filtered.length} baris)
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

      {/* Proof Preview & Verification Modal */}
      {previewPayment && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-rose-100 relative space-y-4 text-xs">
            <button
              type="button"
              onClick={() => setPreviewPayment(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-widest text-[#7A1C30] flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Bukti Pembayaran Online</span>
              </span>
              <h3 className="font-serif text-xl font-bold text-stone-900 mt-0.5">
                {previewPayment.customerName} &bull; <span className="font-mono text-[#7A1C30]">{previewPayment.bookingId}</span>
              </h3>
            </div>

            <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200 flex items-center justify-center">
              <img
                src={previewPayment.proofImage}
                alt={`Bukti transfer ${previewPayment.bookingId}`}
                className="max-h-80 w-auto object-contain rounded-xl"
              />
            </div>

            <div className="bg-[#FAF6F7] rounded-2xl p-3.5 border border-rose-100 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-stone-500">Jenis / Metode:</span>
                <strong className="text-stone-800">{previewPayment.type} ({previewPayment.method || 'Transfer Bank'})</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Nominal:</span>
                <strong className="text-[#7A1C30] tabular-nums">Rp{previewPayment.amount.toLocaleString('id-ID')}</strong>
              </div>
              {previewPayment.senderNote && (
                <div className="flex justify-between gap-3">
                  <span className="text-stone-500">Catatan Pengirim:</span>
                  <span className="text-stone-700 text-right">{previewPayment.senderNote}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-1 border-t border-rose-200/50">
                <span className="text-stone-500">Status Saat Ini:</span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${getPaymentStatusMeta(previewPayment.status).cls}`}>
                  {getPaymentStatusMeta(previewPayment.status).label}
                </span>
              </div>
            </div>

            {previewPayment.status === 'PENDING' ? (
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                {onVerifyPayment && (
                  <button
                    type="button"
                    onClick={() => {
                      onVerifyPayment(previewPayment.id);
                      setPreviewPayment(null);
                    }}
                    className="flex-1 py-3 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verifikasi Pembayaran</span>
                  </button>
                )}
                {onRejectPayment && (
                  <button
                    type="button"
                    onClick={() => {
                      onRejectPayment(previewPayment.id);
                      setPreviewPayment(null);
                    }}
                    className="py-3 px-5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Tolak Bukti</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPreviewPayment(null)}
                className="w-full py-2.5 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-50 font-semibold text-xs cursor-pointer"
              >
                Tutup Pratinjau
              </button>
            )}
          </div>
        </div>
      )}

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
