import React, { useState } from 'react';
import {
  AlertTriangle,
  Search,
  Plus,
  CheckCircle2,
  Eye
} from 'lucide-react';
import { BOOKING_STATUS_OPTIONS, getOverdueInfo } from '../../utils/rentalStatus';
import { StatusDropdown } from './StatusDropdown';

function getBookingPayBadge(paymentStatus) {
  if (paymentStatus === 'PAID') {
    return { label: 'LUNAS', cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200' };
  }
  if (paymentStatus === 'WAITING_VERIFICATION') {
    return { label: 'Verif Bukti', cls: 'bg-amber-50 text-amber-800 border border-amber-200' };
  }
  if (paymentStatus === 'UNPAID') {
    return { label: 'Belum DP', cls: 'bg-stone-100 text-stone-700 border border-stone-200' };
  }
  return { label: paymentStatus || 'DP', cls: 'bg-rose-50 text-rose-800 border border-rose-200' };
}

export function BookingListView({
  bookings,
  lateFeePerDay,
  onOpenBookingDetail,
  onOpenInvoice,
  onMarkDpPaid,
  onMarkAsPaid,
  onUpdateStatus,
  onNewBookingClick
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua Status');
  const [typeFilter, setTypeFilter] = useState('Semua Layanan');

  // Filter bookings
  const filtered = bookings.filter((b) => {
    const matchSearch =
      b.id.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase()) ||
      b.phone.includes(search) ||
      b.kebayaName.toLowerCase().includes(search.toLowerCase()) ||
      b.kebayaId.toLowerCase().includes(search.toLowerCase());

    const matchStatus =
      statusFilter === 'Semua Status' ||
      (statusFilter === 'Overdue'
        ? getOverdueInfo(b).isOverdue
        : b.status.toLowerCase() === statusFilter.toLowerCase());

    const matchType =
      typeFilter === 'Semua Layanan' ||
      (typeFilter === 'Luar Kota' && b.rentalType.includes('Luar Kota')) ||
      (typeFilter === 'Dalam Kota' && b.rentalType.includes('Dalam Kota'));

    return matchSearch && matchStatus && matchType;
  });

  return (
    <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
      
      {/* Page Title & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-stone-900">
            Booking / Rental
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {filtered.length} dari {bookings.length} total booking tercatat di studio
          </p>
        </div>

        <button
          onClick={onNewBookingClick}
          className="px-5 py-2.5 rounded-full btn-glass-primary text-xs font-bold uppercase tracking-wider shadow-md flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Booking Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar matching video frame 08 */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
          
          <div className="sm:col-span-3">
            <label className="text-stone-500 block mb-1 font-medium">Status Booking</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 bg-white outline-hidden focus:border-[#7A1C30]"
            >
              <option value="Semua Status">Semua Status</option>
              <option value="Reserved">Dipesan (Belum Diambil)</option>
              <option value="Rented">Sudah Diambil / Dipakai</option>
              <option value="Overdue">Terlambat Kembali (Overdue)</option>
              <option value="Completed">Sudah Kembali (Selesai)</option>
              <option value="Cancelled">Dibatalkan</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="text-stone-500 block mb-1 font-medium">Layanan Wilayah</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 bg-white outline-hidden focus:border-[#7A1C30]"
            >
              <option value="Semua Layanan">Semua Layanan</option>
              <option value="Dalam Kota">Dalam Kota (Studio)</option>
              <option value="Luar Kota">Luar Kota (Ekspedisi)</option>
            </select>
          </div>

          <div className="sm:col-span-6">
            <label className="text-stone-500 block mb-1 font-medium">Pencarian Cepat</label>
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari ID, customer, WhatsApp, kebaya..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 outline-hidden focus:border-[#7A1C30]"
              />
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Stacked Booking Cards (Zero Horizontal Scroll on HP) */}
      <div className="md:hidden space-y-3">
        {filtered.map((b) => {
          const isLuarKota = b.rentalType.includes('Luar Kota');
          const isPaid = b.paymentStatus === 'PAID';
          const overdue = getOverdueInfo(b, lateFeePerDay);

          return (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 space-y-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span className="font-mono font-bold text-[#7A1C30]">{b.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                      isLuarKota ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-600'
                    }`}>
                      {isLuarKota ? 'Luar Kota' : 'Studio'}
                    </span>
                    {b.paymentStatus === 'WAITING_VERIFICATION' ? (
                      <button
                        type="button"
                        onClick={() => onOpenBookingDetail(b)}
                        title="Klik untuk cek & verifikasi bukti transfer"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9.5px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 cursor-pointer transition-colors"
                      >
                        <Eye className="w-2.5 h-2.5" />
                        <span>Cek Bukti</span>
                      </button>
                    ) : (
                      <span className={`px-2 py-0.5 rounded-md text-[9.5px] font-bold ${getBookingPayBadge(b.paymentStatus).cls}`}>
                        {getBookingPayBadge(b.paymentStatus).label}
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-stone-900 text-sm mt-1 truncate">{b.customerName}</p>
                  <p className="text-[11px] text-stone-500 truncate">
                    <span className="font-mono font-semibold text-stone-700">{b.kebayaId}</span> &bull; {b.kebayaName}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-stone-900 tabular-nums">Rp{b.totalPrice.toLocaleString('id-ID')}</p>
                  {b.paidAmount > 0 && b.remainingAmount > 0 && (
                    <p className="text-[10px] font-semibold text-emerald-700 tabular-nums">
                      DP -Rp{b.paidAmount.toLocaleString('id-ID')}
                    </p>
                  )}
                  {b.paymentStatus === 'WAITING_VERIFICATION' && (
                    <p className="text-[10px] font-semibold text-amber-700 tabular-nums">
                      Bukti DP: Rp{(b.dpRequired || Math.round(b.totalPrice / 2)).toLocaleString('id-ID')}
                    </p>
                  )}
                  {b.paymentStatus === 'UNPAID' && (
                    <p className="text-[10px] font-medium text-stone-500 tabular-nums">
                      DP: Rp{(b.dpRequired || Math.round(b.totalPrice / 2)).toLocaleString('id-ID')}
                    </p>
                  )}
                  {b.remainingAmount > 0 ? (
                    <p className="text-[10px] font-semibold text-rose-600 tabular-nums">
                      Sisa Rp{b.remainingAmount.toLocaleString('id-ID')}
                    </p>
                  ) : (
                    <p className="text-[10px] font-semibold text-emerald-700">Lunas</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-[11px]">
                <div>
                  <span className="text-stone-400 block text-[10px]">Ambil / Kirim</span>
                  <strong className="text-stone-800">{b.pickupDate.split(' ')[0]}</strong>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px]">Kembali</span>
                  <strong className={overdue.isOverdue ? 'text-red-700' : 'text-stone-800'}>
                    {b.returnDate.split(' ')[0]}
                  </strong>
                </div>
              </div>

              {overdue.isOverdue && (
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Telat +{overdue.daysLate} hari
                  </span>
                  <span>Denda Rp{overdue.lateFee.toLocaleString('id-ID')}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                {onUpdateStatus && (
                  <StatusDropdown
                    value={b.status}
                    options={BOOKING_STATUS_OPTIONS}
                    onChange={(nextStatus) => onUpdateStatus(b.id, nextStatus)}
                    compact
                    ariaLabel={`Ubah status ${b.id}`}
                  />
                )}
                <div className="flex items-center flex-wrap gap-1.5">
                  {b.paymentStatus === 'UNPAID' && onMarkDpPaid && (
                    <button
                      onClick={() => onMarkDpPaid(b.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 text-[11px] font-semibold cursor-pointer"
                    >
                      Terima DP
                    </button>
                  )}
                  {!isPaid && (
                    <button
                      onClick={() => onMarkAsPaid(b.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold cursor-pointer"
                    >
                      Lunas
                    </button>
                  )}
                  <button
                    onClick={() => onOpenInvoice(b.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 text-stone-700 text-[11px] font-medium cursor-pointer"
                  >
                    Invoice
                  </button>
                  <button
                    onClick={() => onOpenBookingDetail(b)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#FAF0F3] text-[#7A1C30] text-[11px] font-bold cursor-pointer"
                  >
                    Detail
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Bookings Table */}
      <div className="hidden md:block bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF6F7] text-stone-600 font-bold uppercase tracking-wider text-[10px] border-b border-rose-100">
              <tr>
                <th className="py-4 px-4 text-left">BOOKING</th>
                <th className="py-4 px-4 text-left">CUSTOMER</th>
                <th className="py-4 px-3 text-left">KEBAYA</th>
                <th className="py-4 px-3 text-left">SEWA</th>
                <th className="py-4 px-3 text-left">KEMBALI</th>
                <th className="py-4 px-3 text-right">TOTAL</th>
                <th className="py-4 px-3 text-center">STATUS</th>
                <th className="py-4 px-3 text-center">PEMBAYARAN</th>
                <th className="py-4 px-4 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {filtered.map((b) => {
                const isLuarKota = b.rentalType.includes('Luar Kota');
                const isPaid = b.paymentStatus === 'PAID';
                const overdue = getOverdueInfo(b, lateFeePerDay);

                return (
                  <tr key={b.id} className="hover:bg-rose-50/40 transition-colors">
                    {/* Booking ID & Luar Kota Chip */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-mono font-bold text-stone-900">{b.id}</p>
                      {isLuarKota ? (
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800">
                          Luar Kota
                        </span>
                      ) : (
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-medium bg-stone-100 text-stone-600">
                          Studio
                        </span>
                      )}
                    </td>

                    {/* Customer Info */}
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-stone-900">{b.customerName}</p>
                      <p className="text-[11px] text-stone-400 font-mono">{b.phone}</p>
                    </td>

                    {/* Kebaya info */}
                    <td className="py-3.5 px-3">
                      <p className="font-semibold text-stone-800 whitespace-nowrap">{b.kebayaId}</p>
                      <p className="text-[10px] text-stone-400 truncate max-w-[120px]">{b.kebayaName}</p>
                    </td>

                    {/* Sewa Date */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <p className="font-medium text-stone-800">{b.pickupDate.split(' ')[0]}</p>
                      <span className="text-[10px] text-stone-400">{isLuarKota ? 'Kirim H-2' : 'Ambil H-1'}</span>
                    </td>

                    {/* Kembali Date */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <p className={`font-medium ${overdue.isOverdue ? 'text-red-700 font-bold' : 'text-stone-800'}`}>
                        {b.returnDate.split(' ')[0]}
                      </p>
                      {overdue.isOverdue ? (
                        <span className="inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 text-[9.5px] font-bold">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          Telat +{overdue.daysLate} hr (Rp{overdue.lateFee.toLocaleString('id-ID')})
                        </span>
                      ) : (
                        <span className="text-[10px] text-stone-400">Balik H+1</span>
                      )}
                    </td>

                    {/* Total Price & Clear DP Deduction */}
                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                      <p className="font-bold text-stone-900">Rp{b.totalPrice.toLocaleString('id-ID')}</p>
                      {b.paidAmount > 0 && b.remainingAmount > 0 && (
                        <p className="text-[10px] font-semibold text-emerald-700">
                          DP: -Rp{b.paidAmount.toLocaleString('id-ID')}
                        </p>
                      )}
                      {b.paymentStatus === 'WAITING_VERIFICATION' && (
                        <p className="text-[10px] font-semibold text-amber-700">
                          Bukti DP: -Rp{(b.dpRequired || Math.round(b.totalPrice / 2)).toLocaleString('id-ID')}
                        </p>
                      )}
                      {b.paymentStatus === 'UNPAID' && (
                        <p className="text-[10px] text-stone-500">
                          Tagihan DP: Rp{(b.dpRequired || Math.round(b.totalPrice / 2)).toLocaleString('id-ID')}
                        </p>
                      )}
                      {b.remainingAmount > 0 ? (
                        <p className="text-[10px] font-semibold text-rose-600">
                          Sisa: Rp{b.remainingAmount.toLocaleString('id-ID')}
                        </p>
                      ) : (
                        <p className="text-[10px] font-semibold text-emerald-700">Lunas</p>
                      )}
                    </td>

                    {/* Interactive Status Dropdown */}
                    <td className="py-3.5 px-3 text-center">
                      {onUpdateStatus ? (
                        <StatusDropdown
                          value={b.status}
                          options={BOOKING_STATUS_OPTIONS}
                          onChange={(nextStatus) => onUpdateStatus(b.id, nextStatus)}
                          compact
                          ariaLabel={`Ubah status ${b.id}`}
                        />
                      ) : (
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          b.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-800'
                            : b.status === 'Rented'
                            ? 'bg-purple-50 text-purple-800'
                            : 'bg-rose-50 text-[#7A1C30]'
                        }`}>
                          {b.status}
                        </span>
                      )}
                    </td>

                    {/* Payment Badge */}
                    <td className="py-3.5 px-3 text-center whitespace-nowrap">
                      {b.paymentStatus === 'WAITING_VERIFICATION' ? (
                        <button
                          type="button"
                          onClick={() => onOpenBookingDetail(b)}
                          title="Klik untuk cek foto bukti transfer & verifikasi"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 cursor-pointer transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Cek Bukti</span>
                        </button>
                      ) : (
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${getBookingPayBadge(b.paymentStatus).cls}`}>
                          {getBookingPayBadge(b.paymentStatus).label}
                        </span>
                      )}
                    </td>

                    {/* Actions Column */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        {b.paymentStatus === 'UNPAID' && onMarkDpPaid && (
                          <button
                            onClick={() => onMarkDpPaid(b.id)}
                            className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-[11px] font-semibold transition-colors cursor-pointer"
                            title="Catat DP sudah diterima & potong sisa tagihan"
                          >
                            Terima DP
                          </button>
                        )}
                        {!isPaid && (
                          <button
                            onClick={() => onMarkAsPaid(b.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                            title="Tandai Sisa Pembayaran Lunas"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Tandai Lunas</span>
                          </button>
                        )}

                        <button
                          onClick={() => onOpenInvoice(b.id)}
                          className="px-2 py-1 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-700 text-[11px] font-medium"
                          title="Lihat Invoice"
                        >
                          Invoice
                        </button>

                        <button
                          onClick={() => onOpenBookingDetail(b)}
                          className="px-2.5 py-1 rounded-lg bg-[#FAF0F3] hover:bg-[#7A1C30] text-[#7A1C30] hover:text-white text-[11px] font-bold transition-colors"
                        >
                          Detail &rarr;
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
