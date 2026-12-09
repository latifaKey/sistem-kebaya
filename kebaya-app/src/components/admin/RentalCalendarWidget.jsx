import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Eye,
  MapPin,
  Search,
  Sparkles,
  User,
  X
} from 'lucide-react';
import { BOOKING_STATUS_OPTIONS, getOverdueInfo } from '../../utils/rentalStatus';
import { StatusDropdown } from './StatusDropdown';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DAY_NAMES_FULL = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const DAY_NAMES_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const WEEKDAY_LONG_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toDateKey(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function parseDatePart(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) return null;
  return new Date(year, month, day);
}

function extractTimePart(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const match = dateStr.trim().match(/\b(\d{2}:\d{2})/);
  return match ? `${match[1]} WIB` : '';
}

function formatLongIndonesianDate(dateKey) {
  const parsed = parseDatePart(dateKey);
  if (!parsed) return dateKey;
  const weekday = WEEKDAY_LONG_ID[parsed.getDay()];
  return `${weekday}, ${parsed.getDate()} ${MONTH_NAMES[parsed.getMonth()]} ${parsed.getFullYear()}`;
}

function getEventStyle(type, booking, lateFeePerDay) {
  const bookingStatus = booking?.status;
  const overdue = getOverdueInfo(booking, lateFeePerDay);

  // Completed / Returned bookings appear muted with a checkmark so active rentals stand out
  if (bookingStatus === 'Completed' || bookingStatus === 'Returned') {
    return {
      label: 'Selesai',
      pill: 'bg-stone-100 text-stone-600 border-stone-200/90 hover:bg-stone-200/70',
      badge: 'bg-stone-200/80 text-stone-700',
      statusBadge: 'bg-stone-100 text-stone-600',
      statusText: '✓ Selesai',
      prefix: '✓ ',
      dot: 'bg-stone-400',
      overdue
    };
  }

  // Overdue (Rented and past returnDate) gets a calm soft-red warning accent
  if (overdue.isOverdue) {
    return {
      label: `Terlambat +${overdue.daysLate} hr`,
      pill: 'bg-red-50 text-red-700 border-red-200/90 border-l-[3px] border-l-red-500 hover:bg-red-100/80',
      badge: 'bg-red-100 text-red-700',
      statusBadge: 'bg-red-100 text-red-700',
      statusText: `Terlambat +${overdue.daysLate} hr`,
      prefix: '! ',
      dot: 'bg-red-500',
      overdue
    };
  }

  // Rented (Sudah Diambil) uses a soft, harmonious pastel plum/lavender with a crisp left accent
  if (bookingStatus === 'Rented') {
    if (type === 'pickup') {
      return {
        label: 'Sudah Diambil',
        pill: 'bg-purple-50 text-purple-800 border-purple-200/90 border-l-[3px] border-l-purple-500 hover:bg-purple-100/80',
        badge: 'bg-purple-100 text-purple-800',
        statusBadge: 'bg-purple-100 text-purple-800',
        statusText: 'Rented • Diambil',
        prefix: '✓ ',
        dot: 'bg-purple-500',
        overdue
      };
    }
    if (type === 'return') {
      return {
        label: 'Jatuh Tempo Kembali',
        pill: 'bg-purple-50 text-purple-800 border-purple-200/90 border-l-[3px] border-l-amber-500 hover:bg-purple-100/80',
        badge: 'bg-amber-100 text-amber-800',
        statusBadge: 'bg-purple-100 text-purple-800',
        statusText: 'Rented • Menunggu Kembali',
        prefix: '● ',
        dot: 'bg-purple-500',
        overdue
      };
    }
    return {
      label: 'Sedang Dipakai (Diambil)',
      pill: 'bg-purple-50 text-purple-800 border-purple-200/90 border-l-[3px] border-l-purple-400 hover:bg-purple-100/80',
      badge: 'bg-purple-100 text-purple-800',
      statusBadge: 'bg-purple-100 text-purple-800',
      statusText: 'Rented • Diambil',
      prefix: '● ',
      dot: 'bg-purple-500',
      overdue
    };
  }

  // Reserved (Scheduled / Belum Diambil) uses pastel day-stage colors
  if (type === 'pickup') {
    return {
      label: 'Ambil / Kirim',
      pill: 'bg-emerald-50 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100',
      badge: 'bg-emerald-100 text-emerald-800',
      statusBadge: 'bg-stone-100 text-stone-700',
      statusText: 'Reserved',
      prefix: '',
      dot: 'bg-emerald-500',
      overdue
    };
  }
  if (type === 'return') {
    return {
      label: 'Pengembalian',
      pill: 'bg-amber-50 text-amber-800 border-amber-200/80 hover:bg-amber-100',
      badge: 'bg-amber-100 text-amber-800',
      statusBadge: 'bg-stone-100 text-stone-700',
      statusText: 'Reserved',
      prefix: '',
      dot: 'bg-amber-500',
      overdue
    };
  }
  return {
    label: 'Masa Pakai',
    pill: 'bg-rose-50 text-[#7A1C30] border-rose-200/80 hover:bg-rose-100',
    badge: 'bg-rose-100 text-[#7A1C30]',
    statusBadge: 'bg-stone-100 text-stone-700',
    statusText: 'Reserved',
    prefix: '',
    dot: 'bg-rose-500',
    overdue
  };
}

export function RentalCalendarWidget({
  bookings = [],
  lateFeePerDay,
  onOpenBookingDetail,
  onUpdateStatus,
  onNavigateToFullCalendar,
  compact = false
}) {
  const [today] = useState(() => new Date());
  const todayKey = toDateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'pickup' | 'usage' | 'return' | 'rented' | 'overdue' | 'completed'
  const [searchQuery, setSearchQuery] = useState('');

  // Count currently overdue bookings across all months
  const overdueCount = useMemo(
    () => bookings.filter((b) => getOverdueInfo(b).isOverdue).length,
    [bookings]
  );

  // Build map of YYYY-MM-DD -> array of rental events derived from real bookings
  const eventsByDate = useMemo(() => {
    const map = {};
    const addEvent = (key, ev) => {
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    };

    const q = searchQuery.trim().toLowerCase();

    bookings.forEach((b) => {
      if (b.status === 'Cancelled') return;

      if (typeFilter === 'rented' && b.status !== 'Rented') return;
      if (typeFilter === 'overdue' && !getOverdueInfo(b).isOverdue) return;
      if (typeFilter === 'completed' && b.status !== 'Completed' && b.status !== 'Returned') return;

      if (q) {
        const hay = `${b.customerName || ''} ${b.kebayaId || ''} ${b.kebayaName || ''} ${b.id || ''}`.toLowerCase();
        if (!hay.includes(q)) return;
      }

      const start = parseDatePart(b.pickupDate);
      const end = parseDatePart(b.returnDate) || start;
      if (!start) return;

      const isLuarKota = (b.rentalType || '').toLowerCase().includes('luar kota');
      const pickupTime = extractTimePart(b.pickupDate);
      const returnTime = extractTimePart(b.returnDate);
      const firstName = (b.customerName || 'Customer').split(' ')[0];

      const startKey = toDateKey(start.getFullYear(), start.getMonth(), start.getDate());
      const endKey = toDateKey(end.getFullYear(), end.getMonth(), end.getDate());

      const allowAllStages =
        typeFilter === 'all' ||
        typeFilter === 'rented' ||
        typeFilter === 'overdue' ||
        typeFilter === 'completed';

      // Pickup / Shipping day
      if (allowAllStages || typeFilter === 'pickup') {
        addEvent(startKey, {
          id: `${b.id}-pickup`,
          type: 'pickup',
          actionText: isLuarKota ? 'Kirim Ekspedisi' : 'Ambil Studio',
          shortText: `${isLuarKota ? 'Kirim' : 'Ambil'} (${firstName})`,
          time: pickupTime,
          booking: b
        });
      }

      // Intermediate rental usage days (strictly between pickup and return)
      if (allowAllStages || typeFilter === 'usage') {
        const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
        let guard = 0;
        while (cursor < end && guard < 31) {
          const midKey = toDateKey(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
          addEvent(midKey, {
            id: `${b.id}-usage-${midKey}`,
            type: 'usage',
            actionText: 'Sedang Dipakai',
            shortText: `Pakai (${firstName})`,
            time: 'Masa sewa aktif',
            booking: b
          });
          cursor.setDate(cursor.getDate() + 1);
          guard += 1;
        }
      }

      // Return day
      if (allowAllStages || typeFilter === 'return') {
        addEvent(endKey, {
          id: `${b.id}-return`,
          type: 'return',
          actionText: isLuarKota ? 'Kembali Ekspedisi' : 'Kembali Studio',
          shortText: `Kembali (${firstName})`,
          time: returnTime,
          booking: b
        });
      }
    });

    // Sort events within each day: pickup -> usage -> return
    const order = { pickup: 0, usage: 1, return: 2 };
    Object.keys(map).forEach((k) => {
      map[k].sort((a, b) => order[a.type] - order[b.type]);
    });

    return map;
  }, [bookings, typeFilter, searchQuery]);

  // Build Monday-first calendar cells for viewYear / viewMonth
  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthLastDay = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];

    // Leading days from previous month
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const prevDate = new Date(viewYear, viewMonth - 1, d);
      const key = toDateKey(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate());
      cells.push({
        key,
        day: d,
        inCurrentMonth: false,
        events: eventsByDate[key] || []
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const key = toDateKey(viewYear, viewMonth, d);
      cells.push({
        key,
        day: d,
        inCurrentMonth: true,
        events: eventsByDate[key] || []
      });
    }

    // Trailing days to finish the last week cleanly
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const needed = 7 - remainder;
      for (let d = 1; d <= needed; d++) {
        const nextDate = new Date(viewYear, viewMonth + 1, d);
        const key = toDateKey(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate());
        cells.push({
          key,
          day: d,
          inCurrentMonth: false,
          events: eventsByDate[key] || []
        });
      }
    }

    return cells;
  }, [viewYear, viewMonth, eventsByDate]);

  // Monthly statistics for current viewed month
  const monthStats = useMemo(() => {
    let pickup = 0;
    let usage = 0;
    let ret = 0;
    const bookingIds = new Set();

    calendarCells.forEach((cell) => {
      if (!cell.inCurrentMonth) return;
      cell.events.forEach((ev) => {
        bookingIds.add(ev.booking.id);
        if (ev.type === 'pickup') pickup += 1;
        else if (ev.type === 'usage') usage += 1;
        else if (ev.type === 'return') ret += 1;
      });
    });

    return {
      uniqueBookings: bookingIds.size,
      totalEvents: pickup + usage + ret,
      pickup,
      usage,
      ret
    };
  }, [calendarCells]);

  // Selected date events
  const selectedEvents = eventsByDate[selectedDateKey] || [];

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDateKey(todayKey);
  };

  const handleSelectCell = (cell) => {
    setSelectedDateKey(cell.key);
    if (!cell.inCurrentMonth) {
      const parsed = parseDatePart(cell.key);
      if (parsed) {
        setViewYear(parsed.getFullYear());
        setViewMonth(parsed.getMonth());
      }
    }
  };

  const isViewingCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();

  const maxVisibleEvents = compact ? 2 : 3;

  const calendarCard = (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
      {/* Header & Month Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif font-bold text-xl text-stone-900">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-[#7A1C30] text-[10px] font-bold border border-rose-100">
              {monthStats.uniqueBookings} Booking
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Klik tanggal untuk lihat agenda, atau klik jadwal untuk buka detail booking
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {!isViewingCurrentMonth && (
            <button
              type="button"
              onClick={handleJumpToday}
              className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-[11px] font-semibold text-stone-700 transition-colors cursor-pointer"
            >
              Hari Ini
            </button>
          )}
          <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50/80 p-0.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-stone-600 hover:bg-white hover:text-[#7A1C30] transition-colors cursor-pointer"
              title="Bulan sebelumnya"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-stone-600 hover:bg-white hover:text-[#7A1C30] transition-colors cursor-pointer"
              title="Bulan berikutnya"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {compact && onNavigateToFullCalendar && (
            <button
              type="button"
              onClick={onNavigateToFullCalendar}
              className="text-xs font-semibold text-[#7A1C30] hover:underline flex items-center gap-0.5 ml-1 cursor-pointer"
            >
              <span>Kalender penuh</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter & Legend Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'Semua', dot: null },
            { id: 'pickup', label: 'Ambil / Kirim', dot: 'bg-emerald-500' },
            { id: 'usage', label: 'Masa Pakai', dot: 'bg-rose-500' },
            { id: 'return', label: 'Pengembalian', dot: 'bg-amber-500' },
            { id: 'rented', label: 'Sudah Diambil (Rented)', dot: 'bg-purple-500' },
            { id: 'overdue', label: overdueCount > 0 ? `Terlambat (${overdueCount})` : 'Terlambat', dot: 'bg-red-500' },
            { id: 'completed', label: 'Selesai', dot: 'bg-stone-400' }
          ].map((f) => {
            const active = typeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setTypeFilter(f.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#7A1C30] text-white border-[#7A1C30]'
                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {f.dot && (
                  <span
                    className={`w-2 h-2 rounded-full ${active ? 'bg-white' : f.dot}`}
                  />
                )}
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>

        {!compact && (
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter nama / kode..."
              className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-stone-200 bg-stone-50/80 text-xs focus:outline-hidden focus:border-[#7A1C30]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                aria-label="Hapus filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Calendar Grid (Monday -> Sunday, 100% fits mobile screen with zero horizontal scroll) */}
      <div>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {(compact ? DAY_NAMES_SHORT : DAY_NAMES_FULL).map((dayName, idx) => (
            <div
              key={dayName}
              className={`text-center text-[10px] sm:text-[11px] font-bold py-1 uppercase tracking-wider ${
                idx >= 5 ? 'text-[#7A1C30]' : 'text-stone-400'
              }`}
            >
              <span className="hidden sm:inline">{dayName}</span>
              <span className="sm:hidden">{DAY_NAMES_SHORT[idx]}</span>
            </div>
          ))}

          {calendarCells.map((cell) => {
            const isToday = cell.key === todayKey;
            const isSelected = cell.key === selectedDateKey;
            const hasEvents = cell.events.length > 0;
            const visibleEvents = cell.events.slice(0, maxVisibleEvents);
            const overflowCount = cell.events.length - visibleEvents.length;

            return (
              <div
                key={cell.key}
                onClick={() => handleSelectCell(cell)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectCell(cell);
                  }
                }}
                className={`${
                  compact
                    ? 'min-h-[54px] sm:min-h-[76px] p-1 sm:p-1.5 rounded-xl'
                    : 'min-h-[56px] sm:min-h-[96px] p-1 sm:p-2 rounded-xl sm:rounded-2xl'
                } border text-left transition-all cursor-pointer select-none flex flex-col justify-between sm:block ${
                  !cell.inCurrentMonth
                    ? 'opacity-45 border-stone-100 bg-stone-50/40'
                    : hasEvents
                    ? 'border-[#EAD2D8] bg-[#FFFDFD] hover:border-[#7A1C30]/50'
                    : 'border-stone-100 bg-stone-50/50 hover:bg-white hover:border-stone-200'
                } ${isSelected ? 'ring-2 ring-[#7A1C30] border-[#7A1C30]' : ''}`}
              >
                <div className="flex items-center justify-center sm:justify-between sm:mb-1">
                  <span
                    className={`inline-flex items-center justify-center text-[11px] font-bold ${
                      isToday
                        ? 'w-5 h-5 rounded-full bg-[#7A1C30] text-white'
                        : 'text-stone-800'
                    }`}
                  >
                    {cell.day}
                  </span>
                  {hasEvents && (
                    <span className="hidden sm:inline text-[9px] font-bold text-stone-400 tabular-nums">
                      {cell.events.length}
                    </span>
                  )}
                </div>

                {/* Mobile Compact Dot Indicators (fits 360px phones cleanly without overflow) */}
                {hasEvents && (
                  <div className="flex sm:hidden items-center justify-center flex-wrap gap-0.5 mt-1">
                    {cell.events.slice(0, 4).map((ev) => {
                      const style = getEventStyle(ev.type, ev.booking, lateFeePerDay);
                      return (
                        <span
                          key={ev.id}
                          className={`w-1.5 h-1.5 rounded-full ${style.dot}`}
                        />
                      );
                    })}
                    {cell.events.length > 4 && (
                      <span className="text-[8px] font-bold text-[#7A1C30]">+</span>
                    )}
                  </div>
                )}

                {/* Tablet & Desktop Full Text Pills */}
                <div className="hidden sm:block space-y-1">
                  {visibleEvents.map((ev) => {
                    const style = getEventStyle(ev.type, ev.booking, lateFeePerDay);
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDateKey(cell.key);
                          if (onOpenBookingDetail) onOpenBookingDetail(ev.booking);
                        }}
                        className={`w-full text-left text-[9.5px] font-semibold px-1.5 py-0.5 rounded-md border truncate block transition-colors cursor-pointer ${style.pill}`}
                        title={`${ev.booking.kebayaId} (${ev.booking.kebayaName}) — ${ev.actionText} • ${ev.booking.customerName} [${style.statusText}]`}
                      >
                        {style.prefix && <span className="font-bold">{style.prefix}</span>}
                        <span className="font-mono font-bold mr-1">{ev.booking.kebayaId}</span>
                        <span>{ev.shortText}</span>
                      </button>
                    );
                  })}

                  {overflowCount > 0 && (
                    <span className="block text-[9px] font-bold text-[#7A1C30] pl-1">
                      +{overflowCount} lainnya
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact Selected-Day Strip (shown inside Dashboard widget) */}
      {compact && (
        <div className="pt-3 border-t border-stone-100">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <CalendarIcon className="w-3.5 h-3.5 text-[#7A1C30]" />
              <span className="text-xs font-bold text-stone-800">
                Agenda {formatLongIndonesianDate(selectedDateKey)}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-stone-500">
              {selectedEvents.length} jadwal
            </span>
          </div>

          {selectedEvents.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {selectedEvents.map((ev) => {
                const style = getEventStyle(ev.type, ev.booking, lateFeePerDay);
                const b = ev.booking;
                return (
                  <div
                    key={ev.id}
                    className="p-3 rounded-xl border border-stone-200/80 bg-stone-50/50 hover:border-[#EAD2D8] transition-colors space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className={`px-1.5 py-0.5 rounded-md text-[9.5px] font-bold ${style.badge}`}>
                            {ev.actionText}
                          </span>
                          {style.overdue.isOverdue && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9.5px] font-bold bg-red-50 text-red-700 border border-red-200">
                              <AlertTriangle className="w-2.5 h-2.5" />
                              Telat +{style.overdue.daysLate} hr (Rp{style.overdue.lateFee.toLocaleString('id-ID')})
                            </span>
                          )}
                          <span className="font-mono text-[10px] font-bold text-[#7A1C30]">
                            {b.kebayaId}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-stone-900 truncate mt-1">
                          {b.customerName} &bull; {b.kebayaName}
                        </p>
                        {ev.time && (
                          <p className="text-[10px] text-stone-500 mt-0.5">{ev.time}</p>
                        )}
                      </div>
                      {onOpenBookingDetail && (
                        <button
                          type="button"
                          onClick={() => onOpenBookingDetail(b)}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-[#7A1C30] hover:bg-white transition-colors flex-shrink-0 cursor-pointer"
                          title="Buka Detail Booking"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {onUpdateStatus && (
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-stone-200/60">
                        <span className="text-[10px] font-semibold text-stone-500">Status:</span>
                        <StatusDropdown
                          value={b.status}
                          options={BOOKING_STATUS_OPTIONS}
                          onChange={(nextStatus) => onUpdateStatus(b.id, nextStatus)}
                          compact
                          ariaLabel={`Ubah status ${b.id}`}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-stone-500 py-2">
              Tidak ada jadwal ambil, pemakaian, atau pengembalian pada tanggal ini.
            </p>
          )}
        </div>
      )}
    </div>
  );

  if (compact) {
    return calendarCard;
  }

  // Full Mode: 8-col Calendar + 4-col Selected Day Agenda Side Panel
  return (
    <div className="space-y-5">
      {/* Monthly Quick Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-2xs">
          <p className="text-[11px] font-semibold text-stone-500">Booking Bulan Ini</p>
          <p className="font-serif text-2xl font-bold text-stone-900 mt-1">
            {monthStats.uniqueBookings}
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-2xs">
          <p className="text-[11px] font-semibold text-emerald-700">Ambil / Kirim</p>
          <p className="font-serif text-2xl font-bold text-emerald-800 mt-1">
            {monthStats.pickup}
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-2xs">
          <p className="text-[11px] font-semibold text-[#7A1C30]">Hari Pemakaian</p>
          <p className="font-serif text-2xl font-bold text-[#7A1C30] mt-1">
            {monthStats.usage}
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-2xs">
          <p className="text-[11px] font-semibold text-amber-700">Pengembalian</p>
          <p className="font-serif text-2xl font-bold text-amber-800 mt-1">
            {monthStats.ret}
          </p>
        </div>
      </div>

      {/* Main Split: Calendar + Agenda Side Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">{calendarCard}</div>

        <aside className="xl:col-span-4 bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
          <div className="pb-3 border-b border-stone-100">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A1C30]">
              Agenda Tanggal Terpilih
            </span>
            <h4 className="font-serif text-lg font-bold text-stone-900 mt-0.5">
              {formatLongIndonesianDate(selectedDateKey)}
            </h4>
            <p className="text-xs text-stone-500 mt-0.5">
              {selectedEvents.length > 0
                ? `${selectedEvents.length} jadwal tercatat pada hari ini`
                : 'Semua slot kebaya kosong di tanggal ini'}
            </p>
          </div>

          {selectedEvents.length > 0 ? (
            <div className="space-y-3">
              {selectedEvents.map((ev) => {
                const style = getEventStyle(ev.type, ev.booking, lateFeePerDay);
                const b = ev.booking;
                return (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-2xl border border-stone-200/80 bg-stone-50/50 space-y-2.5 hover:border-[#EAD2D8] transition-colors"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-1.5">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${style.badge}`}>
                          {ev.actionText}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${style.statusBadge}`}>
                          {style.statusText}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          b.paymentStatus === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {b.paymentStatus === 'PAID' ? 'LUNAS' : 'DP'}
                      </span>
                    </div>

                    {style.overdue.isOverdue && (
                      <div className="p-2 rounded-xl bg-red-50 border border-red-200/80 text-[11px] text-red-700 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-bold">
                          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                          Terlambat +{style.overdue.daysLate} hari
                        </span>
                        <span className="font-bold">
                          Est. Denda Rp{style.overdue.lateFee.toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}

                    <div>
                      <p className="text-xs font-bold text-stone-900">
                        <span className="font-mono text-[#7A1C30] mr-1.5">{b.kebayaId}</span>
                        {b.kebayaName}
                      </p>
                      <div className="mt-1.5 space-y-1 text-[11px] text-stone-600">
                        <p className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-stone-400 flex-shrink-0" />
                          <span className="font-semibold text-stone-800">{b.customerName}</span>
                          <span className="text-stone-400">({b.id})</span>
                        </p>
                        {ev.time && (
                          <p className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-stone-400 flex-shrink-0" />
                            <span>{ev.time}</span>
                          </p>
                        )}
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-stone-400 flex-shrink-0" />
                          <span className="truncate">{b.rentalType}</span>
                        </p>
                      </div>
                    </div>

                    {onUpdateStatus && (
                      <div className="pt-1">
                        <label className="block text-[10px] font-semibold text-stone-500 mb-1">
                          Ubah Status Barang:
                        </label>
                        <StatusDropdown
                          value={b.status}
                          options={BOOKING_STATUS_OPTIONS}
                          onChange={(nextStatus) => onUpdateStatus(b.id, nextStatus)}
                          fullWidth
                          ariaLabel={`Ubah status ${b.id}`}
                        />
                      </div>
                    )}

                    {onOpenBookingDetail && (
                      <button
                        type="button"
                        onClick={() => onOpenBookingDetail(b)}
                        className="w-full py-1.5 px-3 rounded-xl bg-white hover:bg-rose-50/40 text-[#7A1C30] border border-stone-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Buka Detail Booking</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 px-4 text-center rounded-2xl bg-stone-50/50 border border-dashed border-stone-200">
              <Sparkles className="w-7 h-7 text-stone-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-stone-700">
                Belum ada jadwal pada tanggal ini
              </p>
              <p className="text-[11px] text-stone-500 mt-1">
                Pilih tanggal lain yang bertanda jadwal atau ganti bulan dengan tombol panah di atas.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
