// Shared overdue / late-return & status preset helpers for FlashKeyBaya Admin

export const DEFAULT_LATE_FEE_PER_DAY = 50000;

export const BOOKING_STATUS_OPTIONS = [
  {
    value: 'Reserved',
    label: 'Dipesan (Reserved)',
    shortLabel: 'Dipesan',
    pill: 'bg-rose-50 text-[#7A1C30] border-rose-200 hover:bg-rose-100/70',
    activeRow: 'bg-rose-50 text-[#7A1C30]',
    dot: 'bg-rose-500'
  },
  {
    value: 'Rented',
    label: 'Sudah Diambil (Rented)',
    shortLabel: 'Sudah Diambil',
    pill: 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100/70',
    activeRow: 'bg-purple-50 text-purple-800',
    dot: 'bg-purple-500'
  },
  {
    value: 'Completed',
    label: 'Sudah Kembali (Selesai)',
    shortLabel: 'Selesai',
    pill: 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200/70',
    activeRow: 'bg-stone-100 text-stone-800',
    dot: 'bg-stone-400'
  },
  {
    value: 'Cancelled',
    label: 'Dibatalkan',
    shortLabel: 'Dibatalkan',
    pill: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100/70',
    activeRow: 'bg-red-50 text-red-700',
    dot: 'bg-red-400'
  }
];

export const APPOINTMENT_STATUS_OPTIONS = [
  {
    value: 'Pending',
    label: 'Menunggu',
    pill: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100/70',
    activeRow: 'bg-amber-50 text-amber-800',
    dot: 'bg-amber-500'
  },
  {
    value: 'Confirmed',
    label: 'Terkonfirmasi',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100/70',
    activeRow: 'bg-emerald-50 text-emerald-800',
    dot: 'bg-emerald-500'
  },
  {
    value: 'Completed',
    label: 'Selesai Fitting',
    pill: 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200/70',
    activeRow: 'bg-stone-100 text-stone-800',
    dot: 'bg-stone-400'
  },
  {
    value: 'Cancelled',
    label: 'Dibatalkan',
    pill: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100/70',
    activeRow: 'bg-red-50 text-red-700',
    dot: 'bg-red-400'
  }
];

export function parseDateOnly(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) return null;
  return new Date(year, month, day);
}

export function getOverdueInfo(booking, ratePerDay = DEFAULT_LATE_FEE_PER_DAY) {
  const empty = {
    isOverdue: false,
    daysLate: 0,
    ratePerDay,
    lateFee: 0,
    deposit: booking?.deposit || 0,
    depositRefund: booking?.deposit || 0,
    extraChargeAfterDeposit: 0
  };

  if (!booking || booking.status !== 'Rented') return empty;

  const returnDate = parseDateOnly(booking.returnDate);
  if (!returnDate) return empty;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((today.getTime() - returnDate.getTime()) / 86400000);

  if (diffDays <= 0) return empty;

  const effectiveRate = Number(ratePerDay) >= 0 ? Number(ratePerDay) : DEFAULT_LATE_FEE_PER_DAY;
  const lateFee = diffDays * effectiveRate;
  const deposit = booking.deposit || 0;

  return {
    isOverdue: true,
    daysLate: diffDays,
    ratePerDay: effectiveRate,
    lateFee,
    deposit,
    depositRefund: Math.max(0, deposit - lateFee),
    extraChargeAfterDeposit: Math.max(0, lateFee - deposit)
  };
}
