import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, CheckCircle2, Calendar, Ruler, Info } from 'lucide-react';
import { STUDIO_CONFIG } from '../../data/financialData';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toYmd(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function parseYmd(str) {
  if (!str) return null;
  const m = str.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function addDaysYmd(ymd, deltaDays) {
  const d = parseYmd(ymd);
  if (!d) return ymd;
  d.setDate(d.getDate() + deltaDays);
  return toYmd(d.getFullYear(), d.getMonth(), d.getDate());
}

function diffDaysInclusive(startYmd, endYmd) {
  const s = parseYmd(startYmd);
  const e = parseYmd(endYmd);
  if (!s || !e) return 1;
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / 86400000) + 1);
}

function formatShortId(ymd) {
  const d = parseYmd(ymd);
  if (!d) return '';
  return `${d.getDate()} ${MONTH_NAMES[d.getMonth()].slice(0, 3)}`;
}

export function ProductDetailModal({
  kebaya,
  bookings = [],
  studioConfig = STUDIO_CONFIG,
  onClose,
  onOpenBooking,
  onOpenAppointment
}) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd, setRangeEnd] = useState(null);
  const [rangeNotice, setRangeNotice] = useState('');

  if (!kebaya) return null;

  const standardDays = Math.max(1, studioConfig.rentalDurationDays || 3);
  const extraDayRate = kebaya.additionalDayPrice || studioConfig.extraDayPrice || 50000;

  // Combine static bookedDates and live bookings for this kebaya
  const liveBookedRanges = bookings
    .filter(
      (b) =>
        b.status !== 'Cancelled' &&
        (b.kebayaId === kebaya.id || b.kebayaId === kebaya.code)
    )
    .map((b) => {
      const start = (b.pickupDate || '').slice(0, 10);
      const end = (b.returnDate || '').slice(0, 10) || start;
      const isLuarKota = (b.rentalType || '').toLowerCase().includes('luar kota');
      return {
        start,
        end,
        bufferEnd: addDaysYmd(end, isLuarKota ? 2 : 1),
        customer: b.customerName
      };
    });

  const allBlockedRanges = [...(kebaya.bookedDates || []), ...liveBookedRanges];

  const getRawDateStatus = (formattedDate) => {
    for (const b of allBlockedRanges) {
      if (formattedDate >= b.start && formattedDate <= b.end) {
        if (formattedDate === b.start || formattedDate === b.end) {
          return { type: 'transit', label: 'Ambil / Balik', note: b.customer || 'Reserved' };
        }
        return { type: 'event', label: 'Hari H / Dipakai', note: b.customer || 'Disewa' };
      }
      if (b.bufferEnd && formattedDate > b.end && formattedDate <= b.bufferEnd) {
        return { type: 'maintenance', label: 'Maintenance Pasca Sewa', note: 'Laundry & Ironing' };
      }
    }
    return { type: 'available', label: 'Tersedia' };
  };

  const hasBlockedInRange = (startYmd, endYmd) => {
    const start = parseYmd(startYmd);
    const end = parseYmd(endYmd);
    if (!start || !end) return false;
    const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    let guard = 0;
    while (cursor <= end && guard < 60) {
      const ymd = toYmd(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      if (getRawDateStatus(ymd).type !== 'available') return true;
      cursor.setDate(cursor.getDate() + 1);
      guard += 1;
    }
    return false;
  };

  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const firstDay = new Date(selectedYear, selectedMonth, 1).getDay();

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const handleDateClick = (day) => {
    const clickedYmd = toYmd(selectedYear, selectedMonth, day);
    const raw = getRawDateStatus(clickedYmd);
    if (raw.type !== 'available') return;

    setRangeNotice('');

    // First click or starting a new range
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(clickedYmd);
      setRangeEnd(null);
      return;
    }

    // Clicked earlier date than current start -> move start there
    if (clickedYmd < rangeStart) {
      setRangeStart(clickedYmd);
      setRangeEnd(null);
      return;
    }

    // Clicked same date -> 1-day range
    if (clickedYmd === rangeStart) {
      setRangeEnd(clickedYmd);
      return;
    }

    // Validate no blocked/maintenance date inside range
    if (hasBlockedInRange(rangeStart, clickedYmd)) {
      setRangeNotice('Rentang tanggal melewati jadwal yang sudah terisi/maintenance. Silakan pilih rentang lain.');
      setRangeStart(clickedYmd);
      setRangeEnd(null);
      return;
    }

    setRangeEnd(clickedYmd);
  };

  // Effective end date: if customer only clicked start date, default to standard package duration
  const effectiveEnd = rangeEnd || (rangeStart ? addDaysYmd(rangeStart, standardDays - 1) : null);
  const selectedDuration = rangeStart && effectiveEnd ? diffDaysInclusive(rangeStart, effectiveEnd) : standardDays;
  const extraDays = Math.max(0, selectedDuration - standardDays);
  const estimatedPrice = (kebaya.rentalPrice || 0) + extraDays * extraDayRate;

  const ctaRangeLabel = rangeStart
    ? rangeEnd
      ? `${formatShortId(rangeStart)} – ${formatShortId(rangeEnd)} • ${selectedDuration} Hr`
      : `Mulai ${formatShortId(rangeStart)} (${selectedDuration} Hr)`
    : 'Pilih Tanggal';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-6 animate-fadeIn">
      <div className="relative bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#ECD9DF]">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 shadow-md flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-all cursor-pointer"
          aria-label="Tutup detail kebaya"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Content */}
        <div className="p-4 sm:p-8">
          
          {/* Back link */}
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs text-[#7A1C30] hover:underline font-semibold uppercase tracking-wider mb-5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Kembali ke katalog
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            
            {/* Left Column: Image Gallery */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="relative aspect-3/4 rounded-2xl overflow-hidden bg-stone-100 shadow-inner group">
                <img
                  src={kebaya.images[activeImageIdx] || kebaya.images[0]}
                  alt={kebaya.name}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />

                {/* Status Badge — Frosted Glass */}
                <div className="absolute top-3 left-3">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium tracking-widest uppercase bg-white/80 backdrop-blur-md border border-white/60 shadow-2xs ${
                    kebaya.status === 'Available'
                      ? 'text-stone-700'
                      : 'text-amber-800'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      kebaya.status === 'Available' ? 'bg-emerald-500/80' : 'bg-amber-500'
                    }`} />
                    {kebaya.status === 'Available' ? 'Available' : 'Maintenance'}
                  </span>
                </div>

                {/* Image Counter */}
                <div className="absolute top-3 right-3 bg-stone-900/70 text-white text-xs px-2.5 py-1 rounded-full font-medium">
                  {activeImageIdx + 1} / {kebaya.images.length}
                </div>
              </div>

              {/* Thumbnails */}
              {kebaya.images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {kebaya.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`w-20 h-24 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all cursor-pointer ${
                        activeImageIdx === idx
                          ? 'border-[#7A1C30] ring-2 ring-[#7A1C30]/20'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover object-top" />
                    </button>
                  ))}
                </div>
              )}

              {/* Detailed Measurements Box */}
              <div className="bg-[#FAF6F7] rounded-2xl p-4 border border-[#ECD9DF]">
                <div className="flex items-center gap-2 text-[#7A1C30] font-semibold text-xs uppercase tracking-wider mb-3">
                  <Ruler className="w-4 h-4" />
                  <span>Panduan Ukuran Detail (Fitting Guide)</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-stone-100">
                    <span className="text-stone-400 block text-[11px]">Lingkar Dada (LD):</span>
                    <span className="font-bold text-stone-800">{kebaya.measurements.bust} cm</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-stone-100">
                    <span className="text-stone-400 block text-[11px]">Lingkar Pinggang:</span>
                    <span className="font-bold text-stone-800">{kebaya.measurements.waist} cm</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-stone-100">
                    <span className="text-stone-400 block text-[11px]">Lingkar Pinggul:</span>
                    <span className="font-bold text-stone-800">{kebaya.measurements.hips} cm</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-stone-100">
                    <span className="text-stone-400 block text-[11px]">Panjang Lengan:</span>
                    <span className="font-bold text-stone-800">{kebaya.measurements.armLength} cm</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Title, Interactive Date-Range Calendar, Pricing & CTA */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              
              {/* Header Info */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF0F3] text-[#7A1C30] uppercase tracking-wider">
                    {kebaya.code}
                  </span>
                  <span className="text-xs text-stone-500 font-medium">
                    {kebaya.category} &bull; {kebaya.color}
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-4xl font-bold text-stone-900">
                  {kebaya.name}
                </h2>
                <div className="mt-2.5 flex items-baseline flex-wrap gap-2">
                  <span className="text-2xl sm:text-3xl font-bold text-[#7A1C30] font-serif tabular-nums">
                    Rp{kebaya.rentalPrice.toLocaleString('id-ID')}
                  </span>
                  <span className="text-xs text-stone-500">
                    / paket {standardDays} hari (Tambah hari: Rp{extraDayRate.toLocaleString('id-ID')}/hari)
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-stone-600 leading-relaxed">
                {kebaya.description}
              </p>

              {/* INTERACTIVE DATE-RANGE AVAILABILITY CALENDAR */}
              <div className="bg-white rounded-2xl border border-[#EAD2D8] p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#7A1C30]" />
                      <h3 className="font-serif font-bold text-lg text-stone-900">
                        Pilih Tanggal Sewa (Dari &rarr; Sampai)
                      </h3>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Klik tanggal mulai sewa, lalu klik tanggal kembali untuk memilih durasi sendiri
                    </p>
                  </div>

                  {/* Month Switcher */}
                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      className="p-1.5 rounded-full hover:bg-stone-100 text-stone-600 transition-colors cursor-pointer"
                      aria-label="Bulan sebelumnya"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs sm:text-sm font-semibold text-stone-800 min-w-[118px] text-center">
                      {MONTH_NAMES[selectedMonth]} {selectedYear}
                    </span>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      className="p-1.5 rounded-full hover:bg-stone-100 text-stone-600 transition-colors cursor-pointer"
                      aria-label="Bulan berikutnya"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Selected Date Range Feedback Strip */}
                {rangeStart && (
                  <div className="p-3 rounded-xl bg-[#FAF0F3] border border-[#E5C3CE] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5">
                      <p className="font-bold text-[#7A1C30]">
                        {rangeEnd
                          ? `Dipilih: ${formatShortId(rangeStart)} – ${formatShortId(rangeEnd)} (${selectedDuration} hari)`
                          : `Mulai: ${formatShortId(rangeStart)} — klik tanggal kembali (atau default ${standardDays} hari)`}
                      </p>
                      <p className="text-[11px] text-stone-600 tabular-nums">
                        Estimasi sewa: <strong className="text-stone-900">Rp{estimatedPrice.toLocaleString('id-ID')}</strong>
                        {extraDays > 0 && ` (termasuk +${extraDays} hari tambahan)`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setRangeStart(null);
                        setRangeEnd(null);
                        setRangeNotice('');
                      }}
                      className="text-[11px] font-bold text-[#7A1C30] hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                )}

                {rangeNotice && (
                  <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    {rangeNotice}
                  </p>
                )}

                {/* Calendar Days Grid */}
                <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center">
                  {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
                    <div key={d} className="text-[10.5px] font-bold text-stone-400 py-1 uppercase">
                      {d}
                    </div>
                  ))}

                  {/* Empty cells for offset */}
                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-9" />
                  ))}

                  {/* Day cells */}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const ymd = toYmd(selectedYear, selectedMonth, day);
                    const raw = getRawDateStatus(ymd);

                    const isStart = rangeStart === ymd;
                    const isEnd = rangeEnd === ymd;
                    const isInRange =
                      Boolean(rangeStart && rangeEnd && ymd > rangeStart && ymd < rangeEnd);

                    let cellBg = 'bg-white text-stone-700 hover:bg-rose-50 border border-stone-100 cursor-pointer';
                    if (raw.type === 'event') {
                      cellBg = 'bg-[#FAD2DB] text-[#7A1C30] font-bold border border-[#F3B0C1] cursor-not-allowed';
                    } else if (raw.type === 'transit') {
                      cellBg = 'bg-[#FCE8A9] text-[#785B0C] font-semibold border border-[#EED076] cursor-not-allowed';
                    } else if (raw.type === 'maintenance') {
                      cellBg = 'bg-[#E1ECF4] text-[#2C6288] border border-[#BFD9EA] cursor-not-allowed';
                    } else if (isStart || isEnd) {
                      cellBg = 'bg-[#7A1C30] text-white font-bold ring-2 ring-[#7A1C30]/25 cursor-pointer';
                    } else if (isInRange) {
                      cellBg = 'bg-rose-100 text-[#7A1C30] font-semibold border border-rose-200 cursor-pointer';
                    }

                    return (
                      <button
                        key={day}
                        type="button"
                        disabled={raw.type !== 'available'}
                        onClick={() => handleDateClick(day)}
                        title={`${day} ${MONTH_NAMES[selectedMonth]}: ${raw.label}`}
                        className={`h-9 flex items-center justify-center rounded-lg text-xs font-medium transition-all ${cellBg}`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>

                {/* Color Legend */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-stone-100 text-[11px] text-stone-600">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-[#7A1C30]" />
                    <span>Pilihan Anda</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-[#FAD2DB] border border-[#F3B0C1]" />
                    <span>Hari H / Dipakai</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-[#FCE8A9] border border-[#EED076]" />
                    <span>Kirim / Ambil / Pulang</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-[#E1ECF4] border border-[#BFD9EA]" />
                    <span>Maintenance</span>
                  </div>
                </div>

                {/* Explanatory Buffer Note */}
                <div className="bg-[#FAF8F6] p-3 rounded-xl border border-stone-200/80 flex items-start gap-2.5 text-xs text-stone-600 leading-relaxed">
                  <Info className="w-4 h-4 text-[#7A1C30] flex-shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-stone-800">Jadwal Maintenance Pasca Sewa:</strong> Setelah kebaya dikembalikan, terdapat jeda maintenance selama 1 hari (area dalam kota) atau 2 hari (area luar kota) untuk dry-clean &amp; setrika uap sebelum siap dibooking kembali.
                  </p>
                </div>
              </div>

              {/* Items included */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-900 mb-2">
                  Paket Sewa Termasuk:
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600">
                  {(kebaya.includedItems || []).map((item, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => onOpenBooking(kebaya, rangeStart, effectiveEnd)}
                  className="flex-1 py-3.5 px-6 rounded-full btn-glass-primary font-semibold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Sewa Sekarang ({ctaRangeLabel})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenAppointment) onOpenAppointment(kebaya, rangeStart);
                  }}
                  className="py-3.5 px-6 rounded-full btn-glass text-[#7A1C30] font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#7A1C30]" />
                  <span>
                    Jadwal Fitting Studio{rangeStart ? ` (${formatShortId(rangeStart)})` : ''}
                  </span>
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
