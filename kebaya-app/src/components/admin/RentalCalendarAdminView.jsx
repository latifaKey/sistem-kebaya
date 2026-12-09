import React from 'react';
import { Plus } from 'lucide-react';
import { RentalCalendarWidget } from './RentalCalendarWidget';

// Kalender Booking & Ketersediaan Kebaya (Interaktif & Real-Time)
export function RentalCalendarAdminView({
  bookings,
  lateFeePerDay,
  onOpenBookingDetail,
  onUpdateStatus,
  onNewBookingClick
}) {
  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Kalender Booking &amp; Ketersediaan Kebaya
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Tersinkronisasi otomatis dengan data reservasi sewa, jadwal ambil/kirim, masa pakai, dan pengembalian
          </p>
        </div>

        {onNewBookingClick && (
          <button
            type="button"
            onClick={onNewBookingClick}
            className="btn-glass-primary px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Booking</span>
          </button>
        )}
      </div>

      <RentalCalendarWidget
        bookings={bookings}
        lateFeePerDay={lateFeePerDay}
        onOpenBookingDetail={onOpenBookingDetail}
        onUpdateStatus={onUpdateStatus}
      />
    </div>
  );
}
