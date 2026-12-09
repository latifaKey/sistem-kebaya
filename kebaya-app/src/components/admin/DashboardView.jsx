import React, { useState } from 'react';
import {
  Search,
  Shirt,
  CalendarDays,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { RentalCalendarWidget } from './RentalCalendarWidget';

export function DashboardView({
  kebayas,
  bookings,
  expenses = [],
  notifications,
  lateFeePerDay,
  onNavigateToBookings,
  onNavigateToCalendar,
  onOpenBookingDetail,
  onUpdateStatus,
  onOpenInvoice
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const [currentPeriodLabel] = useState(() =>
    new Intl.DateTimeFormat('id-ID', {
      month: 'long',
      year: 'numeric'
    }).format(new Date())
  );

  // Compute metrics
  const totalKebaya = kebayas.length;
  const tersedia = kebayas.filter(k => k.status === 'Available').length;
  const sedangDisewa = bookings.filter(b => b.status === 'Rented').length;
  const maintenance = kebayas.filter(k => k.status === 'Maintenance').length;
  const bookingBulanIni = bookings.length;
  
  const totalPendapatan = bookings.reduce((sum, b) => sum + (b.paidAmount || 0), 0);
  const totalPiutang = bookings.reduce((sum, b) => sum + (b.remainingAmount || 0), 0);
  const pengeluaranBulanIni = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const labaBersih = totalPendapatan - pengeluaranBulanIni;
  const bookingAktif = bookings.filter((b) => b.status === 'Reserved' || b.status === 'Rented').length;

  // Filter bookings if dashboard search input has text
  const filteredBookings = searchTerm.trim()
    ? bookings.filter((b) => {
        const q = searchTerm.trim().toLowerCase();
        return `${b.customerName || ''} ${b.id || ''} ${b.kebayaId || ''} ${b.kebayaName || ''}`
          .toLowerCase()
          .includes(q);
      })
    : bookings;

  return (
    <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
      
      {/* Top Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
        <div className="relative flex-1 sm:max-w-lg">
          <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari customer, invoice, kode kebaya..."
            className="w-full pl-11 pr-4 py-2.5 bg-white rounded-2xl border border-stone-200 text-xs focus:outline-hidden focus:border-[#7A1C30] shadow-2xs"
          />
        </div>

        <div className="flex items-center justify-end gap-3">
          <span className="text-xs font-semibold text-stone-500">
            Periode: <strong className="text-stone-800">{currentPeriodLabel}</strong>
          </span>
        </div>
      </div>

      {/* Minimalist 4-Column Summary Strip (all 8 metrics in 1 compact row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        
        {/* 1. Koleksi & Ketersediaan */}
        <div className="bg-white px-4 py-3.5 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-stone-500">Koleksi Kebaya</span>
            <span className="w-7 h-7 rounded-lg bg-rose-50 text-[#7A1C30] flex items-center justify-center">
              <Shirt className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="font-serif text-2xl font-bold text-stone-900 leading-none tabular-nums">
            {totalKebaya} <span className="font-sans text-xs font-medium text-stone-400">unit</span>
          </p>
          <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-[10.5px] font-semibold pt-2 border-t border-stone-100">
            <span className="text-emerald-700">{tersedia} Ready</span>
            <span className="text-stone-300">&bull;</span>
            <span className="text-purple-700">{sedangDisewa} Disewa</span>
            <span className="text-stone-300">&bull;</span>
            <span className="text-amber-700">{maintenance} Maint.</span>
          </div>
        </div>

        {/* 2. Booking Bulan Ini */}
        <div className="bg-white px-4 py-3.5 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-stone-500">Total Booking</span>
            <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <CalendarDays className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="font-serif text-2xl font-bold text-stone-900 leading-none tabular-nums">
            {bookingBulanIni} <span className="font-sans text-xs font-medium text-stone-400">order</span>
          </p>
          <div className="flex items-center justify-between text-[10.5px] font-semibold pt-2 border-t border-stone-100">
            <span className="text-stone-500">Jadwal aktif</span>
            <span className="text-[#7A1C30]">{bookingAktif} berjalan</span>
          </div>
        </div>

        {/* 3. Pendapatan & Piutang */}
        <div className="bg-white px-4 py-3.5 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-stone-500">Pendapatan Masuk</span>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="font-serif text-2xl font-bold text-emerald-700 leading-none tabular-nums">
            Rp{totalPendapatan.toLocaleString('id-ID')}
          </p>
          <div className="flex items-center justify-between text-[10.5px] font-semibold pt-2 border-t border-stone-100">
            <span className="text-stone-500">Piutang belum lunas</span>
            <span className="text-[#7A1C30] tabular-nums">Rp{totalPiutang.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* 4. Pengeluaran & Laba Bersih */}
        <div className="bg-white px-4 py-3.5 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-stone-500">Pengeluaran Studio</span>
            <span className="w-7 h-7 rounded-lg bg-stone-100 text-stone-600 flex items-center justify-center">
              <DollarSign className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="font-serif text-2xl font-bold text-stone-800 leading-none tabular-nums">
            Rp{pengeluaranBulanIni.toLocaleString('id-ID')}
          </p>
          <div className="flex items-center justify-between text-[10.5px] font-semibold pt-2 border-t border-stone-100">
            <span className="text-stone-500">Laba bersih</span>
            <span className="text-emerald-700 tabular-nums">Rp{labaBersih.toLocaleString('id-ID')}</span>
          </div>
        </div>

      </div>

      {/* Main Row: Rental Calendar & Notification Center */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Interactive Kalender Rental synced with live bookings */}
        <div className="lg:col-span-8">
          <RentalCalendarWidget
            bookings={filteredBookings}
            lateFeePerDay={lateFeePerDay}
            onOpenBookingDetail={onOpenBookingDetail}
            onUpdateStatus={onUpdateStatus}
            onNavigateToFullCalendar={onNavigateToCalendar || onNavigateToBookings}
            compact
          />
        </div>

        {/* Right: Notifikasi Terbaru panel */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-bold text-xl text-stone-900">
                Notifikasi Terbaru
              </h3>
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
            </div>

            <div className="space-y-4 text-xs">
              {notifications.map((notif) => (
                <div key={notif.id} className="pb-3 border-b border-stone-100 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-stone-800 leading-snug">
                      <span className="inline-block w-2 h-2 rounded-full bg-[#7A1C30] mr-2" />
                      {notif.message}
                    </p>
                    {notif.bookingId && (
                      <button
                        onClick={() => onOpenInvoice(notif.bookingId)}
                        className="text-[10px] font-bold text-[#7A1C30] hover:underline flex-shrink-0"
                      >
                        Invoice &rarr;
                      </button>
                    )}
                  </div>
                  <span className="text-[10px] text-stone-400 pl-4 block mt-1">
                    {notif.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
