import React, { useState } from 'react';
import {
  X,
  Phone,
  Ruler,
  CheckCircle2,
  XCircle,
  FileText,
  Send,
  Trash2,
  AlertTriangle,
  Image as ImageIcon
} from 'lucide-react';
import { STUDIO_CONFIG } from '../../data/financialData';
import { BOOKING_STATUS_OPTIONS, DEFAULT_LATE_FEE_PER_DAY, getOverdueInfo } from '../../utils/rentalStatus';
import { StatusDropdown } from './StatusDropdown';

export function BookingDetailModal({
  booking,
  pendingPayment,
  defaultLateFeeRate,
  onClose,
  onOpenInvoice,
  onUpdateStatus,
  onMarkDpPaid,
  onMarkAsPaid,
  onVerifyPayment,
  onRejectPayment,
  onDeleteBooking
}) {
  const [isEditingSizes, setIsEditingSizes] = useState(false);
  const [lateFeeRate, setLateFeeRate] = useState(
    defaultLateFeeRate ?? DEFAULT_LATE_FEE_PER_DAY
  );
  const [sizes, setSizes] = useState(booking?.measurements || {
    lingkarDada: '96 cm',
    lingkarPinggang: '74 cm',
    lingkarPinggul: '98 cm',
    lingkarKetiak: '43 cm',
    lingkarLenganAtas: '28 cm',
    lingkarSiku: '24 cm',
    lingkarPergelangan: '17 cm',
    ukuranKamisol: 'M'
  });

  if (!booking) return null;

  const isPaid = booking.paymentStatus === 'PAID';
  const overdue = getOverdueInfo(booking, lateFeeRate);

  const getWaChatLink = () => {
    const text = encodeURIComponent(
      `Halo Kak ${booking.customerName},\nDari ${STUDIO_CONFIG.name} (${STUDIO_CONFIG.instagram}) Mojokerto mengonfirmasi reservasi sewa kebaya ${booking.kebayaName} (${booking.id}).\n\n` +
      `Jadwal Ambil: ${booking.pickupDate}\nJadwal Kembali: ${booking.returnDate}\nSisa Pelunasan: Rp${booking.remainingAmount.toLocaleString('id-ID')}.\n\n` +
      `Ditunggu kehadirannya di studio untuk fitting dan pengambilan ya Kak!`
    );
    return `https://api.whatsapp.com/send?phone=${booking.phone}&text=${text}`;
  };

  const getWaOverdueLink = () => {
    const text = encodeURIComponent(
      `Halo Kak ${booking.customerName},\nDari ${STUDIO_CONFIG.name} Mojokerto ingin mengingatkan bahwa masa sewa kebaya *${booking.kebayaName} (${booking.kebayaId})* untuk kode booking *${booking.id}* sudah melewati batas pengembalian (${booking.returnDate}).\n\n` +
      `• Keterlambatan: *${overdue.daysLate} hari*\n` +
      `• Estimasi Denda (${overdue.daysLate} x Rp${overdue.ratePerDay.toLocaleString('id-ID')}): *Rp${overdue.lateFee.toLocaleString('id-ID')}*\n` +
      `• Deposit Jaminan: Rp${overdue.deposit.toLocaleString('id-ID')}\n` +
      (overdue.extraChargeAfterDeposit > 0
        ? `• Kekurangan setelah potong deposit: *Rp${overdue.extraChargeAfterDeposit.toLocaleString('id-ID')}*\n\n`
        : `• Sisa deposit yang dikembalikan: *Rp${overdue.depositRefund.toLocaleString('id-ID')}*\n\n`) +
      `Mohon konfirmasi jadwal pengembaliannya ya Kak. Terima kasih!`
    );
    return `https://api.whatsapp.com/send?phone=${booking.phone}&text=${text}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-6 animate-fadeIn">
      <div className="relative bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 shadow-2xl border border-rose-100">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
          aria-label="Tutup modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 border-b border-rose-100 pb-4 mb-5 pr-10">
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
            {booking.id} &mdash; {booking.kebayaId}
          </h3>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-100 text-[#7A1C30]">
            {booking.rentalType}
          </span>
        </div>

        {/* Booking Info 2-Column Grid matching frame 07 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs mb-6">
          
          {/* Left Column: Customer & Dates */}
          <div className="space-y-3 bg-[#FAF8F6] p-4 rounded-2xl border border-stone-200/80">
            <div className="flex justify-between">
              <span className="text-stone-500">Customer:</span>
              <strong className="text-stone-900 text-sm">{booking.customerName}</strong>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-stone-500">WhatsApp:</span>
              <a
                href={`https://api.whatsapp.com/send?phone=${booking.phone}`}
                target="_blank"
                rel="noreferrer"
                className="text-emerald-700 font-mono font-bold flex items-center gap-1 hover:underline"
              >
                <Phone className="w-3 h-3" />
                <span>{booking.phone}</span>
              </a>
            </div>

            <div className="flex justify-between">
              <span className="text-stone-500">Kebaya:</span>
              <span className="font-semibold text-stone-800">{booking.kebayaName} ({booking.kebayaId})</span>
            </div>

            <div className="flex justify-between">
              <span className="text-stone-500">Tanggal Ambil:</span>
              <span className="font-bold text-stone-900">{booking.pickupDate}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-stone-500">Tanggal Kembali:</span>
              <span className="font-bold text-stone-900">{booking.returnDate}</span>
            </div>

            <div className="flex justify-between items-center pt-1 border-t border-stone-200 gap-2">
              <span className="text-stone-500">Status Sewa:</span>
              <StatusDropdown
                value={booking.status}
                options={BOOKING_STATUS_OPTIONS}
                onChange={(nextStatus) => onUpdateStatus(booking.id, nextStatus)}
                compact
                ariaLabel="Ubah status sewa"
              />
            </div>
          </div>

          {/* Right Column: Financials matching frame 07 */}
          <div className="space-y-3 bg-[#FAF8F6] p-4 rounded-2xl border border-stone-200/80">
            <div className="flex justify-between">
              <span className="text-stone-500">Harga Sewa:</span>
              <span className="font-semibold text-stone-800">Rp{booking.basePrice.toLocaleString('id-ID')}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-stone-500">Diskon / Promo:</span>
              <span className="text-stone-600">-Rp{booking.discount.toLocaleString('id-ID')}</span>
            </div>

            {booking.shippingFee > 0 && (
              <div className="flex justify-between">
                <span className="text-stone-500">Ongkos Kirim:</span>
                <span className="text-stone-600">Rp{booking.shippingFee.toLocaleString('id-ID')}</span>
              </div>
            )}

            <div className="flex justify-between font-bold text-sm text-stone-900 pt-1 border-t border-stone-200">
              <span>Total Tagihan:</span>
              <span className="text-[#7A1C30]">Rp{booking.totalPrice.toLocaleString('id-ID')}</span>
            </div>

            {booking.paidAmount === 0 && (booking.dpRequired || 0) > 0 && (
              <div className="flex justify-between text-amber-800 font-medium">
                <span>
                  {booking.paymentStatus === 'WAITING_VERIFICATION'
                    ? 'DP Diajukan (Menunggu Verif):'
                    : 'Target DP Keep (Belum Masuk):'}
                </span>
                <span>Rp{booking.dpRequired.toLocaleString('id-ID')}</span>
              </div>
            )}

            <div className="flex justify-between font-semibold text-emerald-700">
              <span>Sudah Dibayar (Terverifikasi):</span>
              <span>-Rp{booking.paidAmount.toLocaleString('id-ID')}</span>
            </div>

            <div className="flex justify-between font-bold text-rose-700">
              <span>Sisa Pelunasan:</span>
              <span>Rp{booking.remainingAmount.toLocaleString('id-ID')}</span>
            </div>

            <div className="flex justify-between items-center pt-1 border-t border-stone-200">
              <span className="text-stone-500">Status Pembayaran:</span>
              <span className={`px-2.5 py-0.5 rounded-md font-bold text-[10px] border ${
                isPaid
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : booking.paymentStatus === 'WAITING_VERIFICATION'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : booking.paymentStatus === 'UNPAID'
                  ? 'bg-stone-100 text-stone-700 border-stone-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {isPaid
                  ? 'LUNAS'
                  : booking.paymentStatus === 'WAITING_VERIFICATION'
                  ? 'Menunggu Verifikasi'
                  : booking.paymentStatus === 'UNPAID'
                  ? 'Belum DP'
                  : booking.paymentStatus}
              </span>
            </div>
          </div>

        </div>

        {/* Uploaded Transfer Proof Verification Box */}
        {(booking.paymentProof || pendingPayment?.proofImage) && (
          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 mb-6 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-900">
                <ImageIcon className="w-4 h-4 text-amber-700 flex-shrink-0" />
                <div>
                  <p className="font-bold">Bukti Pembayaran Online</p>
                  <p className="text-[11px] text-amber-800/90">
                    Metode: <strong>{pendingPayment?.method || booking.paymentMethod || 'Transfer Bank'}</strong>
                    {' '}• Nominal: <strong className="tabular-nums">Rp{(pendingPayment?.amount || booking.dpRequired || 0).toLocaleString('id-ID')}</strong>
                    {(pendingPayment?.senderNote || booking.paymentSenderNote) && (
                      <> &bull; {pendingPayment?.senderNote || booking.paymentSenderNote}</>
                    )}
                  </p>
                </div>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                booking.paymentStatus === 'WAITING_VERIFICATION'
                  ? 'bg-white text-amber-800 border-amber-300'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}>
                {booking.paymentStatus === 'WAITING_VERIFICATION' ? 'Menunggu Verifikasi' : 'Sudah Diverifikasi'}
              </span>
            </div>

            <div className="bg-white rounded-xl p-2.5 border border-amber-200/70 flex items-center justify-center">
              <img
                src={pendingPayment?.proofImage || booking.paymentProof}
                alt={`Bukti transfer ${booking.id}`}
                className="max-h-64 w-auto object-contain rounded-lg"
              />
            </div>

            {booking.paymentStatus === 'WAITING_VERIFICATION' && pendingPayment && (
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                {onVerifyPayment && (
                  <button
                    type="button"
                    onClick={() => onVerifyPayment(pendingPayment.id)}
                    className="flex-1 py-2.5 px-4 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verifikasi Pembayaran DP</span>
                  </button>
                )}
                {onRejectPayment && (
                  <button
                    type="button"
                    onClick={() => onRejectPayment(pendingPayment.id)}
                    className="py-2.5 px-4 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Tolak Bukti</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Overdue Warning & Late-Fee Calculator (auto-shown if Rented past returnDate) */}
        {overdue.isOverdue && (
          <div className="bg-red-50/90 border border-red-200 rounded-2xl p-4 mb-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold">
                    Terlambat Kembali +{overdue.daysLate} Hari
                  </p>
                  <p className="text-[11px] opacity-85">
                    Batas kembali: {booking.returnDate} — kebaya masih berstatus Sudah Diambil (Rented)
                  </p>
                </div>
              </div>

              <a
                href={getWaOverdueLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-red-100/60 text-red-700 border border-red-200 text-[11px] font-bold transition-colors flex-shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Ingatkan via WA</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-red-200/70 text-xs">
              <div>
                <label className="block text-[10.5px] font-semibold text-red-700/80 mb-1">
                  Tarif Denda / Hari (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={lateFeeRate}
                  onChange={(e) => setLateFeeRate(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-red-200 text-stone-900 font-semibold text-xs outline-hidden focus:border-red-400"
                />
              </div>

              <div className="bg-white/80 rounded-xl p-2.5 border border-red-200/60">
                <span className="block text-[10px] font-semibold text-stone-500">
                  Total Denda ({overdue.daysLate} hr)
                </span>
                <strong className="text-sm font-bold text-red-700">
                  Rp{overdue.lateFee.toLocaleString('id-ID')}
                </strong>
                <span className="block text-[10px] text-stone-500 mt-0.5">
                  Deposit: Rp{overdue.deposit.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="bg-white/80 rounded-xl p-2.5 border border-red-200/60">
                {overdue.extraChargeAfterDeposit > 0 ? (
                  <>
                    <span className="block text-[10px] font-semibold text-red-700">
                      Kurang Bayar (Potong Deposit)
                    </span>
                    <strong className="text-sm font-bold text-red-700">
                      Rp{overdue.extraChargeAfterDeposit.toLocaleString('id-ID')}
                    </strong>
                    <span className="block text-[10px] text-stone-500 mt-0.5">
                      Deposit terpakai penuh
                    </span>
                  </>
                ) : (
                  <>
                    <span className="block text-[10px] font-semibold text-emerald-700">
                      Sisa Deposit Dikembalikan
                    </span>
                    <strong className="text-sm font-bold text-emerald-700">
                      Rp{overdue.depositRefund.toLocaleString('id-ID')}
                    </strong>
                    <span className="block text-[10px] text-stone-500 mt-0.5">
                      Denda tercover deposit
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Detail Ukuran & Catatan Fitting (Tanggal Sewa Ini) matching frame 07 */}
        <div className="bg-white rounded-2xl p-4 border border-[#ECD9DF] shadow-xs mb-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#7A1C30] flex items-center gap-1.5">
              <Ruler className="w-4 h-4" />
              Detail Ukuran & Catatan Fitting (Tanggal Sewa Ini)
            </h4>
            <button
              onClick={() => setIsEditingSizes(!isEditingSizes)}
              className="text-[11px] text-stone-500 hover:text-[#7A1C30] underline font-semibold"
            >
              {isEditingSizes ? 'Simpan Ukuran' : 'Ubah Ukuran'}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-stone-500 block">Lingkar Dada:</span>
              {isEditingSizes ? (
                <input
                  type="text"
                  value={sizes.lingkarDada}
                  onChange={(e) => setSizes({ ...sizes, lingkarDada: e.target.value })}
                  className="w-full p-1 border rounded-md"
                />
              ) : (
                <strong className="text-stone-800">{sizes.lingkarDada}</strong>
              )}
            </div>

            <div>
              <span className="text-stone-500 block">Lingkar Pinggang:</span>
              {isEditingSizes ? (
                <input
                  type="text"
                  value={sizes.lingkarPinggang}
                  onChange={(e) => setSizes({ ...sizes, lingkarPinggang: e.target.value })}
                  className="w-full p-1 border rounded-md"
                />
              ) : (
                <strong className="text-stone-800">{sizes.lingkarPinggang}</strong>
              )}
            </div>

            <div>
              <span className="text-stone-500 block">Lingkar Pinggul:</span>
              {isEditingSizes ? (
                <input
                  type="text"
                  value={sizes.lingkarPinggul}
                  onChange={(e) => setSizes({ ...sizes, lingkarPinggul: e.target.value })}
                  className="w-full p-1 border rounded-md"
                />
              ) : (
                <strong className="text-stone-800">{sizes.lingkarPinggul}</strong>
              )}
            </div>

            <div>
              <span className="text-stone-500 block">Lingkar Ketiak:</span>
              <strong className="text-stone-800">{sizes.lingkarKetiak}</strong>
            </div>

            <div>
              <span className="text-stone-500 block">Lingkar Lengan Atas:</span>
              <strong className="text-stone-800">{sizes.lingkarLenganAtas}</strong>
            </div>

            <div>
              <span className="text-stone-500 block">Lingkar Siku:</span>
              <strong className="text-stone-800">{sizes.lingkarSiku}</strong>
            </div>

            <div>
              <span className="text-stone-500 block">Pergelangan Tangan:</span>
              <strong className="text-stone-800">{sizes.lingkarPergelangan}</strong>
            </div>

            <div>
              <span className="text-stone-500 block">Ukuran Kamisol:</span>
              <strong className="text-stone-800">{sizes.ukuranKamisol}</strong>
            </div>
          </div>

          {booking.fittingNotes && (
            <p className="mt-3 pt-2.5 border-t border-rose-100 text-[11px] text-stone-500 italic">
              Catatan fitting: {booking.fittingNotes}
            </p>
          )}
        </div>

        {/* Modal Action Buttons matching frame 07 */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-200">
          
          {/* Tandai Diambil (-> Rented) */}
          {booking.status === 'Reserved' && (
            <button
              onClick={() => onUpdateStatus(booking.id, 'Rented')}
              className="px-4 py-2 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 font-semibold text-xs transition-colors cursor-pointer"
            >
              Tandai Diambil (&rarr; Rented)
            </button>
          )}

          {booking.status === 'Rented' && (
            <button
              onClick={() => onUpdateStatus(booking.id, 'Completed')}
              className="px-4 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs transition-colors cursor-pointer"
            >
              Tandai Kembali (&rarr; Selesai)
            </button>
          )}

          {/* Konfirmasi DP Masuk (jika belum DP) */}
          {booking.paymentStatus === 'UNPAID' && onMarkDpPaid && (
            <button
              onClick={() => onMarkDpPaid(booking.id)}
              className="px-4 py-2 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Terima DP (Rp{(booking.dpRequired || Math.round(booking.totalPrice / 2)).toLocaleString('id-ID')})
              </span>
            </button>
          )}

          {/* Tandai Lunas */}
          {!isPaid && (
            <button
              onClick={() => onMarkAsPaid(booking.id)}
              className="px-4 py-2 rounded-full bg-[#FAF0F3] hover:bg-[#F3DCE3] text-[#7A1C30] border border-[#E5C3CE] font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Tandai Lunas (Rp{booking.remainingAmount.toLocaleString('id-ID')})</span>
            </button>
          )}

          {/* Lihat Invoice */}
          <button
            onClick={() => onOpenInvoice(booking.id)}
            className="px-4 py-2 rounded-full border border-stone-200 hover:bg-stone-50 text-stone-700 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Lihat Invoice</span>
          </button>

          {/* Kirim WhatsApp */}
          <a
            href={getWaChatLink()}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs transition-colors flex items-center gap-1.5"
          >
            <Send className="w-4 h-4 text-emerald-600" />
            <span>Kirim WhatsApp</span>
          </a>

          {/* Hapus Booking */}
          <button
            onClick={() => {
              if (window.confirm(`Yakin ingin menghapus booking ${booking.id}?`)) {
                onDeleteBooking(booking.id);
                onClose();
              }
            }}
            className="px-3.5 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 text-xs font-semibold ml-auto transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus</span>
          </button>

        </div>

      </div>
    </div>
  );
}
