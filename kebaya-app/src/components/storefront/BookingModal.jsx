import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Ruler,
  Send,
  CalendarCheck,
  Copy,
  Check,
  Upload,
  CreditCard,
  QrCode,
  Clock,
  Camera
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { STUDIO_CONFIG } from '../../data/financialData';

function generateReservationId() {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `RES-${num}`;
}

function addDaysYmd(ymd, deltaDays) {
  const m = (ymd || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return ymd;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  d.setDate(d.getDate() + deltaDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function calcDaysInclusive(startYmd, endYmd) {
  const sm = (startYmd || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  const em = (endYmd || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!sm || !em) return 1;
  const s = new Date(Number(sm[1]), Number(sm[2]) - 1, Number(sm[3]));
  const e = new Date(Number(em[1]), Number(em[2]) - 1, Number(em[3]));
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / 86400000) + 1);
}

export function BookingModal({
  kebaya,
  preselectedDate,
  preselectedEndDate,
  studioConfig = STUDIO_CONFIG,
  onClose,
  onBookingSuccess,
  onSubmitPaymentProof
}) {
  const standardDays = Math.max(1, studioConfig.rentalDurationDays || 3);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [rentalType, setRentalType] = useState('Dalam Kota (Studio)');
  const [startDate, setStartDate] = useState(
    () => preselectedDate || new Date().toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(() => {
    const initialStart = preselectedDate || new Date().toISOString().split('T')[0];
    if (preselectedEndDate && preselectedEndDate >= initialStart) {
      return preselectedEndDate;
    }
    return addDaysYmd(initialStart, standardDays - 1);
  });
  const [lingkarDada, setLingkarDada] = useState(String(kebaya?.measurements?.bust ?? '96'));
  const [lingkarPinggang, setLingkarPinggang] = useState(String(kebaya?.measurements?.waist ?? '74'));
  const [lingkarPinggul, setLingkarPinggul] = useState(String(kebaya?.measurements?.hips ?? '98'));
  const [ukuranKamisol, setUkuranKamisol] = useState('M');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [generatedBooking, setGeneratedBooking] = useState(null);

  // Payment step state (after reservation is created)
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedBookingId, setCopiedBookingId] = useState(false);
  const [proofImage, setProofImage] = useState('');
  const [senderNote, setSenderNote] = useState('');
  const [proofSubmitted, setProofSubmitted] = useState(false);

  if (!kebaya) return null;

  const durationDays = calcDaysInclusive(startDate, endDate);
  const notes = '';

  // Price calculations synced with customer-chosen range + Pengaturan -> Aturan Sewa
  const basePrice = kebaya.rentalPrice;
  const extraDays = Math.max(0, durationDays - standardDays);
  const extraDayRate = kebaya.additionalDayPrice || studioConfig.extraDayPrice || 50000;
  const extraDaysPrice = extraDays * extraDayRate;
  const shippingFee = rentalType.includes('Luar Kota') ? 35000 : 0;
  const totalPrice = basePrice + extraDaysPrice + shippingFee;

  const isFixedDp = studioConfig.dpType === 'fixed';
  const dpPercent = studioConfig.dpPercent ?? 50;
  const dpAmount = isFixedDp
    ? Math.min(totalPrice, studioConfig.downPaymentDefault ?? 150000)
    : Math.round(totalPrice * (dpPercent / 100));
  const dpLabelShort = isFixedDp
    ? `DP Keep Rp${dpAmount.toLocaleString('id-ID')}`
    : `DP ${dpPercent}%`;
  const sisaAmount = Math.max(0, totalPrice - dpAmount);

  const dates = {
    pickupStr: `${startDate} 10:00`,
    returnStr: `${endDate} 15:00`
  };

  const handleStartDateChange = (nextStart) => {
    setStartDate(nextStart);
    if (nextStart > endDate) {
      setEndDate(addDaysYmd(nextStart, standardDays - 1));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName || !phone) {
      alert('Mohon lengkapi nama dan nomor WhatsApp Anda.');
      return;
    }

    const reservationId = generateReservationId();
    const newBooking = {
      id: reservationId,
      invoiceNo: reservationId,
      date: new Date().toISOString().split('T')[0],
      customerName,
      phone: phone.startsWith('0') ? '62' + phone.slice(1) : phone,
      address: address || 'Mojokerto / Surabaya',
      kebayaId: kebaya.id,
      kebayaName: kebaya.name,
      rentalType,
      pickupDate: dates.pickupStr,
      returnDate: dates.returnStr,
      durationDays,
      basePrice,
      deposit: kebaya.deposit || 200000,
      discount: 0,
      shippingFee,
      totalPrice,
      dpRequired: dpAmount,
      paidAmount: 0,
      remainingAmount: totalPrice,
      status: 'Reserved',
      paymentStatus: 'UNPAID',
      ktpUploaded: true,
      measurements: {
        lingkarDada: `${lingkarDada} cm`,
        lingkarPinggang: `${lingkarPinggang} cm`,
        lingkarPinggul: `${lingkarPinggul} cm`,
        lingkarKetiak: `${kebaya.measurements.armpit || 44} cm`,
        lingkarLenganAtas: "28 cm",
        lingkarSiku: "24 cm",
        lingkarPergelangan: `${kebaya.measurements.wrist || 18} cm`,
        ukuranKamisol: `${ukuranKamisol} (${kebaya.color})`
      },
      fittingNotes: notes || `Reservasi online kebaya ${kebaya.name} (${startDate} s/d ${endDate} • ${durationDays} hari).`
    };

    // Confetti effect
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }

    setGeneratedBooking(newBooking);
    setIsSubmitted(true);
    onBookingSuccess(newBooking);
  };

  const handleCopyBookingId = () => {
    if (!generatedBooking?.id) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(generatedBooking.id).catch(() => {});
    }
    setCopiedBookingId(true);
    setTimeout(() => setCopiedBookingId(false), 2000);
  };

  const handleCopyAccount = () => {
    const acc = (studioConfig.bankAccount || '').replace(/\s+/g, '');
    if (!acc) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(acc).catch(() => {});
    }
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleProofFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProofImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleUploadProofSubmit = (e) => {
    e.preventDefault();
    if (!proofImage || !generatedBooking) return;
    if (onSubmitPaymentProof) {
      onSubmitPaymentProof(generatedBooking.id, {
        bookingId: generatedBooking.id,
        customerName: generatedBooking.customerName,
        isLuarKota: generatedBooking.rentalType.includes('Luar Kota'),
        type: 'DP',
        method: paymentMethod,
        amount: generatedBooking.dpRequired || dpAmount,
        shippingFee: 0,
        proofImage,
        senderNote: senderNote.trim() || `${paymentMethod} oleh ${generatedBooking.customerName}`
      });
    }
    setProofSubmitted(true);
  };

  // WhatsApp formatted message link
  const getWhatsAppBookingLink = () => {
    if (!generatedBooking) return '#';
    const dpTarget = generatedBooking.dpRequired || dpAmount;
    const sisaTarget = Math.max(0, generatedBooking.totalPrice - dpTarget);
    const statusLine = proofSubmitted
      ? `Saya sudah mengunggah bukti transfer DP via website (${paymentMethod}). Mohon dibantu verifikasi ya!`
      : `Saya akan segera transfer DP ke ${studioConfig.bankName} (${studioConfig.bankAccount}). Mohon dibantu konfirmasi ya!`;
    const text = encodeURIComponent(
      `Halo ${studioConfig.name},\nSaya ingin konfirmasi reservasi kebaya:\n\n` +
      `*Kode Booking:* ${generatedBooking.id}\n` +
      `*Nama:* ${generatedBooking.customerName}\n` +
      `*Kebaya:* ${generatedBooking.kebayaName} (${generatedBooking.kebayaId})\n` +
      `*Jenis Sewa:* ${generatedBooking.rentalType}\n` +
      `*Periode Sewa:* ${startDate} s/d ${endDate} (${durationDays} hari)\n` +
      `*Pengambilan:* ${generatedBooking.pickupDate}\n` +
      `*Pengembalian:* ${generatedBooking.returnDate}\n` +
      `*Total Tagihan:* Rp${generatedBooking.totalPrice.toLocaleString('id-ID')}\n` +
      `*${dpLabelShort}:* Rp${dpTarget.toLocaleString('id-ID')}\n` +
      `*Sisa Pelunasan:* Rp${sisaTarget.toLocaleString('id-ID')}\n\n` +
      statusLine
    );
    const waPhone = studioConfig.whatsappNumber || STUDIO_CONFIG.whatsappNumber;
    return `https://api.whatsapp.com/send?phone=${waPhone}&text=${text}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#ECD9DF]">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:text-stone-900 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="p-4 sm:p-8">
            
            {/* Header */}
            <div className="border-b border-rose-100 pb-4 mb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#7A1C30]">
                Reservasi Sewa Kebaya
              </span>
              <h3 className="font-serif text-2xl font-bold text-stone-900 mt-1">
                {kebaya.name} ({kebaya.code})
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Kunci jadwal kebaya favoritmu dengan {dpLabelShort}. Pelunasan saat pengambilan/fitting.
              </p>
            </div>

            <div className="space-y-5">
              
              {/* Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Fitri Hidayati"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] focus:ring-1 focus:ring-[#7A1C30] outline-hidden text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                    Nomor WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 085713003249"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] focus:ring-1 focus:ring-[#7A1C30] outline-hidden text-sm"
                  />
                </div>
              </div>

              {/* Rental Type */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                  Jenis Layanan Sewa
                </label>
                <select
                  value={rentalType}
                  onChange={(e) => setRentalType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] focus:ring-1 focus:ring-[#7A1C30] outline-hidden text-sm bg-white"
                >
                  <option value="Dalam Kota (Studio)">Dalam Kota (Ambil di Studio FlashKeyBaya Mojokerto)</option>
                  <option value="Luar Kota (Ekspedisi Paxel/JNE)">Luar Kota (Kirim via Ekspedisi Paxel/JNE)</option>
                </select>
              </div>

              {/* Customer-Chosen Date Range (Dari -> Sampai) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                    Tanggal Mulai Sewa *
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] focus:ring-1 focus:ring-[#7A1C30] outline-hidden text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                    Tanggal Kembali *
                  </label>
                  <input
                    type="date"
                    required
                    min={startDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] focus:ring-1 focus:ring-[#7A1C30] outline-hidden text-sm"
                  />
                </div>
              </div>

              {/* Schedule & Duration Preview */}
              <div className="bg-[#FAF6F7] p-3.5 rounded-xl border border-rose-100 text-xs">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-bold text-[#7A1C30] uppercase tracking-wider">
                    Ringkasan Durasi &amp; Jadwal Sewa
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white text-[#7A1C30] border border-rose-200 font-bold text-[10.5px]">
                    {durationDays} Hari{extraDays > 0 ? ` (+${extraDays} hr ekstra)` : ''}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-stone-700">
                  <div>
                    <span className="text-stone-500 block">Jadwal Ambil / Kirim:</span>
                    <strong className="text-stone-900">{dates.pickupStr}</strong>
                  </div>
                  <div>
                    <span className="text-stone-500 block">Batas Pengembalian:</span>
                    <strong className="text-stone-900">{dates.returnStr}</strong>
                  </div>
                </div>
              </div>

              {/* Address (for Luar Kota) */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase mb-1">
                  Alamat Pengiriman / Domisili
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jl. Pemuda No..., Kota/Kabupaten"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] focus:ring-1 focus:ring-[#7A1C30] outline-hidden text-sm"
                />
              </div>

              {/* Measurement Section for Accurate Fitting */}
              <div className="border-t border-stone-200 pt-4">
                <div className="flex items-center gap-1.5 mb-3">
                  <Ruler className="w-4 h-4 text-[#7A1C30]" />
                  <span className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                    Ukuran Badan Customer (Untuk Penyesuaian Fitting)
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="text-stone-500 block mb-1">Lingkar Dada (cm)</label>
                    <input
                      type="number"
                      value={lingkarDada}
                      onChange={(e) => setLingkarDada(e.target.value)}
                      className="w-full p-2 rounded-lg border border-stone-200 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-stone-500 block mb-1">Lingkar Pinggang (cm)</label>
                    <input
                      type="number"
                      value={lingkarPinggang}
                      onChange={(e) => setLingkarPinggang(e.target.value)}
                      className="w-full p-2 rounded-lg border border-stone-200 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-stone-500 block mb-1">Lingkar Pinggul (cm)</label>
                    <input
                      type="number"
                      value={lingkarPinggul}
                      onChange={(e) => setLingkarPinggul(e.target.value)}
                      className="w-full p-2 rounded-lg border border-stone-200 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-stone-500 block mb-1">Ukuran Kamisol</label>
                    <select
                      value={ukuranKamisol}
                      onChange={(e) => setUkuranKamisol(e.target.value)}
                      className="w-full p-2 rounded-lg border border-stone-200 font-semibold bg-white"
                    >
                      <option value="S">S</option>
                      <option value="M">M</option>
                      <option value="L">L</option>
                      <option value="XL">XL</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 text-xs space-y-1.5">
                <div className="flex justify-between text-stone-600">
                  <span>Sewa Paket Dasar (maks. {standardDays} hari):</span>
                  <span>Rp{basePrice.toLocaleString('id-ID')}</span>
                </div>
                {extraDaysPrice > 0 && (
                  <div className="flex justify-between text-stone-600">
                    <span>Tambahan {extraDays} Hari (&times; Rp{extraDayRate.toLocaleString('id-ID')}):</span>
                    <span>Rp{extraDaysPrice.toLocaleString('id-ID')}</span>
                  </div>
                )}
                {shippingFee > 0 && (
                  <div className="flex justify-between text-stone-600">
                    <span>Ongkos Kirim Luar Kota:</span>
                    <span>Rp{shippingFee.toLocaleString('id-ID')}</span>
                  </div>
                )}
                <div className="border-t border-stone-200 pt-2 flex justify-between font-bold text-sm text-stone-900">
                  <span>Total Tagihan:</span>
                  <span className="text-[#7A1C30]">Rp{totalPrice.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between font-medium text-emerald-700">
                  <span>Uang Muka ({dpLabelShort} untuk lock tgl):</span>
                  <span>Rp{dpAmount.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-stone-500 text-[11px]">
                  <span>Sisa Pelunasan (saat fitting/ambil):</span>
                  <span>Rp{sisaAmount.toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="w-full py-4 rounded-full btn-glass-primary font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4 text-white" />
                <span>Kirim Permintaan Reservasi</span>
              </button>

            </div>

          </form>
        ) : (
          /* Success & Online Payment Instruction + Proof Upload Screen */
          <div className="p-5 sm:p-8 space-y-5 animate-fadeIn">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="text-[11px] uppercase font-bold tracking-widest text-[#7A1C30]">
                Reservasi Berhasil Dibuat
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
                Lanjutkan Pembayaran DP
              </h3>
              <p className="text-xs text-stone-600 mt-1.5 max-w-md mx-auto">
                Nomor Booking Anda{' '}
                <strong className="text-[#7A1C30] font-mono text-sm">{generatedBooking.id}</strong>{' '}
                <button
                  type="button"
                  onClick={handleCopyBookingId}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10.5px] font-semibold align-middle cursor-pointer"
                  title="Salin kode booking"
                >
                  {copiedBookingId ? <Check className="w-3 h-3 text-emerald-700" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedBookingId ? 'Tersalin' : 'Salin'}</span>
                </button>{' '}
                sudah tercatat. Transfer DP &amp; unggah bukti bayar di bawah ini untuk mengunci jadwal.
              </p>
            </div>

            {/* Quick Summary Card */}
            <div className="bg-[#FAF6F7] rounded-2xl p-4 border border-rose-100 text-xs space-y-1.5">
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Kebaya:</span>
                <span className="font-bold text-stone-800 text-right">{generatedBooking.kebayaName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Periode Sewa:</span>
                <span className="font-semibold text-stone-800">{startDate} s/d {endDate} ({durationDays} hr)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-stone-500">Total Tagihan:</span>
                <span className="font-semibold text-stone-800 tabular-nums">Rp{generatedBooking.totalPrice.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center border-t border-rose-200/60 pt-2 mt-1 font-bold text-sm">
                <span>Nominal DP ({dpLabelShort}):</span>
                <span className="text-[#7A1C30] tabular-nums">
                  Rp{(generatedBooking.dpRequired || dpAmount).toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Official Studio Bank / QRIS Payment Box */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 space-y-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-stone-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#7A1C30]" />
                  <span>Rekening Resmi {studioConfig.name}</span>
                </span>
                {studioConfig.qrisImage && (
                  <div className="inline-flex rounded-xl border border-stone-200 bg-stone-50 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('Transfer Bank')}
                      className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                        paymentMethod === 'Transfer Bank'
                          ? 'bg-[#FAF0F3] text-[#7A1C30] border border-[#E5C3CE]'
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      Transfer Bank
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('QRIS')}
                      className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                        paymentMethod === 'QRIS'
                          ? 'bg-[#FAF0F3] text-[#7A1C30] border border-[#E5C3CE]'
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      QRIS
                    </button>
                  </div>
                )}
              </div>

              {paymentMethod === 'QRIS' && studioConfig.qrisImage ? (
                <div className="flex flex-col items-center gap-2.5 p-4 rounded-xl bg-stone-50 border border-stone-200/80">
                  <img
                    src={studioConfig.qrisImage}
                    alt="QRIS Studio"
                    className="w-44 h-44 object-contain rounded-xl bg-white p-2 border border-stone-200"
                  />
                  <div className="text-center">
                    <p className="font-bold text-stone-800 flex items-center justify-center gap-1">
                      <QrCode className="w-3.5 h-3.5 text-[#7A1C30]" />
                      <span>Scan QRIS a.n. {studioConfig.bankHolder}</span>
                    </p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Nominal tepat: <strong className="text-[#7A1C30]">Rp{(generatedBooking.dpRequired || dpAmount).toLocaleString('id-ID')}</strong>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                      {studioConfig.bankName}
                    </span>
                    <p className="font-mono text-lg font-bold text-stone-900 tracking-wide mt-0.5">
                      {studioConfig.bankAccount}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      a.n. <strong className="text-stone-700">{studioConfig.bankHolder}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className={`px-3.5 py-2 rounded-xl text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer self-start sm:self-center ${
                      copiedAccount
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-[#7A1C30] hover:text-[#7A1C30]'
                    }`}
                  >
                    {copiedAccount ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedAccount ? 'Tersalin!' : 'Salin No. Rek'}</span>
                  </button>
                </div>
              )}

              {studioConfig.paymentNote && (
                <p className="text-[11px] text-stone-500 flex items-start gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <span>{studioConfig.paymentNote}</span>
                </p>
              )}
            </div>

            {/* Direct Proof Upload Form */}
            {!proofSubmitted ? (
              <form
                onSubmit={handleUploadProofSubmit}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-[#ECD9DF] space-y-3 text-xs"
              >
                <div>
                  <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider">
                    Upload Bukti Transfer (Verifikasi Admin)
                  </h4>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Unggah screenshot atau foto struk transfer Anda agar langsung masuk ke antrean verifikasi Admin Studio.
                  </p>
                </div>

                {!proofImage ? (
                  <label className="flex flex-col items-center justify-center gap-1.5 p-5 rounded-2xl border-2 border-dashed border-stone-200 hover:border-[#7A1C30]/50 bg-stone-50/70 cursor-pointer transition-colors text-center">
                    <Upload className="w-5 h-5 text-[#7A1C30]" />
                    <span className="font-semibold text-stone-700">Pilih Foto / Screenshot Bukti Bayar</span>
                    <span className="text-[10.5px] text-stone-400">Format JPG, PNG, atau WEBP</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleProofFileChange}
                    />
                  </label>
                ) : (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <img
                      src={proofImage}
                      alt="Pratinjau Bukti Transfer"
                      className="w-16 h-16 object-cover rounded-lg border border-stone-200 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-emerald-700">Foto bukti siap dikirim</p>
                      <p className="text-[11px] text-stone-500">Metode: {paymentMethod}</p>
                    </div>
                    <label className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 text-[11px] font-semibold text-stone-600 hover:text-[#7A1C30] cursor-pointer">
                      Ganti
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleProofFileChange}
                      />
                    </label>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Nama Pengirim / Catatan Transfer (Opsional)
                  </label>
                  <input
                    type="text"
                    value={senderNote}
                    onChange={(e) => setSenderNote(e.target.value)}
                    placeholder={`Contoh: Transfer BCA a.n. ${generatedBooking.customerName}`}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!proofImage}
                  className={`w-full py-3 rounded-full font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                    proofImage
                      ? 'btn-glass-primary shadow-md cursor-pointer'
                      : 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>Kirim Bukti Pembayaran ke Admin</span>
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Bukti Pembayaran Berhasil Dikirim!</p>
                    <p className="text-emerald-800/90 mt-0.5 leading-relaxed">
                      Bukti transfer Anda untuk booking <strong className="font-mono">{generatedBooking.id}</strong> sudah masuk ke sistem Admin dan sedang <strong>Menunggu Verifikasi</strong>.
                    </p>
                  </div>
                </div>

                {/* Ajakan Screenshot & Konfirmasi Langsung ke WA Admin */}
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-amber-900">
                    <Camera className="w-4 h-4 text-amber-700 flex-shrink-0" />
                    <span>Langkah Terakhir — Wajib Simpan &amp; Konfirmasi</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-[11.5px] text-amber-900/90 leading-relaxed">
                    <li>
                      <strong>Screenshot (SS) halaman ini</strong> atau simpan Kode Booking{' '}
                      <strong className="font-mono">{generatedBooking.id}</strong> sebagai bukti reservasi jika halaman web tertutup.
                    </li>
                    <li>
                      Klik tombol <strong>Kirim SS &amp; Konfirmasi ke WhatsApp Admin</strong> di bawah agar admin segera memverifikasi pembayaran dan mengonfirmasi jadwal fitting/pengambilan Anda.
                    </li>
                  </ol>
                </div>
              </div>
            )}

            {/* Action buttons (Soft Pastel WhatsApp + Close) */}
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
              <a
                href={getWhatsAppBookingLink()}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-3 px-5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-xs transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {proofSubmitted
                    ? 'Kirim SS & Konfirmasi ke WhatsApp Admin'
                    : 'Kirim Bukti & Konfirmasi via WhatsApp'}
                </span>
              </a>

              <button
                type="button"
                onClick={onClose}
                className="py-3 px-6 rounded-full btn-glass text-stone-700 font-semibold text-xs transition-all cursor-pointer"
              >
                Selesai &amp; Tutup
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
