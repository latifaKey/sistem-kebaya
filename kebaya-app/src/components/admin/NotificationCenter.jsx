import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  RefreshCw
} from 'lucide-react';
import { getOverdueInfo, parseDateOnly } from '../../utils/rentalStatus';

const TYPE_META = {
  overdue: {
    label: 'Terlambat',
    dot: 'bg-red-500',
    badge: 'bg-red-50 text-red-700 border-red-200',
    icon: AlertTriangle
  },
  payment: {
    label: 'Pembayaran',
    dot: 'bg-[#7A1C30]',
    badge: 'bg-rose-50 text-[#7A1C30] border-rose-200',
    icon: CreditCard
  },
  schedule: {
    label: 'Jadwal',
    dot: 'bg-blue-500',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: CalendarClock
  },
  maintenance: {
    label: 'Maintenance',
    dot: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: RefreshCw
  },
  info: {
    label: 'Aktivitas',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: Bell
  }
};

export function NotificationCenter({
  bookings = [],
  payments = [],
  maintenanceItems = [],
  stages = [],
  customNotifications = [],
  lateFeePerDay,
  onOpenInvoice,
  onOpenBookingDetail,
  onOpenMaintenance,
  onOpenPayments
}) {
  const [filterType, setFilterType] = useState('all');
  const [today] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });

  // Build real-time notifications from bookings, maintenance queue, and recent system events
  const liveNotifications = useMemo(() => {
    const list = [];

    // 1. Overdue alerts (highest priority)
    bookings.forEach((b) => {
      const overdue = getOverdueInfo(b, lateFeePerDay);
      if (overdue.isOverdue) {
        list.push({
          id: `live-overdue-${b.id}`,
          type: 'overdue',
          urgent: true,
          title: `Terlambat Kembali +${overdue.daysLate} Hari`,
          message: `${b.customerName} (${b.id} • ${b.kebayaId}) melewati batas kembali ${b.returnDate.split(' ')[0]} — estimasi denda Rp${overdue.lateFee.toLocaleString('id-ID')}.`,
          date: 'Segera tindak lanjuti',
          booking: b,
          actionLabel: 'Lihat Detail',
          actionKind: 'detail'
        });
      }
    });

    // 2. Upcoming pickup / return reminders (today or tomorrow)
    bookings.forEach((b) => {
      if (b.status === 'Cancelled' || b.status === 'Completed') return;
      const pickup = parseDateOnly(b.pickupDate);
      const ret = parseDateOnly(b.returnDate);

      if (pickup && b.status === 'Reserved') {
        const diff = Math.round((pickup.getTime() - today.getTime()) / 86400000);
        if (diff === 0 || diff === 1) {
          list.push({
            id: `live-pickup-${b.id}`,
            type: 'schedule',
            urgent: diff === 0,
            title: diff === 0 ? 'Jadwal Ambil / Kirim Hari Ini' : 'Jadwal Ambil / Kirim Besok',
            message: `${b.customerName} dijadwalkan ambil/kirim ${b.kebayaName} (${b.kebayaId}) pada ${b.pickupDate}.`,
            date: b.pickupDate,
            booking: b,
            actionLabel: 'Buka Booking',
            actionKind: 'detail'
          });
        }
      }

      if (ret && b.status === 'Rented') {
        const diff = Math.round((ret.getTime() - today.getTime()) / 86400000);
        if (diff === 0 || diff === 1) {
          list.push({
            id: `live-return-${b.id}`,
            type: 'schedule',
            urgent: diff === 0,
            title: diff === 0 ? 'Batas Kembali Hari Ini' : 'Batas Kembali Besok',
            message: `Kebaya ${b.kebayaName} (${b.kebayaId}) milik booking ${b.customerName} jatuh tempo kembali pada ${b.returnDate}.`,
            date: b.returnDate,
            booking: b,
            actionLabel: 'Buka Booking',
            actionKind: 'detail'
          });
        }
      }
    });

    // 2.5. Pending payment proofs waiting for admin verification
    payments
      .filter((p) => p.status === 'PENDING')
      .forEach((p) => {
        list.push({
          id: `live-proof-${p.id}`,
          type: 'payment',
          urgent: true,
          title: 'Bukti Transfer Menunggu Verifikasi',
          message: `${p.customerName} (${p.bookingId}) telah mengunggah bukti ${p.type} sebesar Rp${p.amount.toLocaleString('id-ID')} via ${p.method || 'Transfer Bank'}.`,
          date: p.date,
          actionLabel: 'Verifikasi Bukti',
          actionKind: 'payments'
        });
      });

    // 3. Unpaid / remaining balance payment alerts
    bookings.forEach((b) => {
      if (b.status === 'Cancelled') return;
      if (b.paymentStatus !== 'PAID' && (b.remainingAmount || 0) > 0) {
        list.push({
          id: `live-pay-${b.id}`,
          type: 'payment',
          urgent: true,
          title: 'Menunggu Pelunasan',
          message: `Pembayaran ${b.customerName} (${b.id} • ${b.kebayaId}) belum lunas — sisa Rp${b.remainingAmount.toLocaleString('id-ID')}.`,
          date: b.date,
          bookingId: b.id,
          booking: b,
          actionLabel: 'Buka Invoice',
          actionKind: 'invoice'
        });
      }
    });

    // 4. Maintenance & Laundry queue alerts
    maintenanceItems.forEach((m) => {
      const stage = stages[m.stageIndex];
      list.push({
        id: `live-maint-${m.id}`,
        type: 'maintenance',
        urgent: false,
        title: stage ? `Maintenance • ${stage.shortTitle}` : 'Antrean Maintenance',
        message: `${m.code} (${m.name}) sedang berada di tahap "${stage ? stage.title : 'Perawatan'}" — ${m.note}.`,
        date: m.tgl,
        actionLabel: 'Kelola Maintenance',
        actionKind: 'maintenance'
      });
    });

    // 5. Recent custom events (e.g. brand new online booking)
    customNotifications.forEach((n) => {
      list.push({
        id: n.id,
        type: n.type === 'booking' ? 'schedule' : n.type || 'info',
        urgent: Boolean(n.urgent),
        title: n.title || 'Aktivitas Sistem',
        message: n.message,
        date: n.date,
        bookingId: n.bookingId,
        actionLabel: n.bookingId ? 'Buka Invoice' : null,
        actionKind: n.bookingId ? 'invoice' : null
      });
    });

    return list;
  }, [bookings, payments, maintenanceItems, stages, customNotifications, lateFeePerDay, today]);

  const counts = {
    all: liveNotifications.length,
    overdue: liveNotifications.filter((n) => n.type === 'overdue').length,
    payment: liveNotifications.filter((n) => n.type === 'payment').length,
    schedule: liveNotifications.filter((n) => n.type === 'schedule').length,
    maintenance: liveNotifications.filter((n) => n.type === 'maintenance').length
  };

  const filtered =
    filterType === 'all'
      ? liveNotifications
      : liveNotifications.filter((n) => n.type === filterType);

  const handleAction = (item) => {
    if (item.actionKind === 'detail' && item.booking && onOpenBookingDetail) {
      onOpenBookingDetail(item.booking);
    } else if (item.actionKind === 'invoice' && (item.bookingId || item.booking?.id) && onOpenInvoice) {
      onOpenInvoice(item.bookingId || item.booking.id);
    } else if (item.actionKind === 'maintenance' && onOpenMaintenance) {
      onOpenMaintenance();
    } else if (item.actionKind === 'payments' && onOpenPayments) {
      onOpenPayments();
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
      <div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
          Notification Center
        </h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Peringatan otomatis real-time untuk keterlambatan, sisa pembayaran, jadwal ambil/kembali, dan antrean maintenance
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center flex-wrap gap-1.5">
        {[
          { id: 'all', label: `Semua (${counts.all})` },
          { id: 'overdue', label: `Terlambat (${counts.overdue})` },
          { id: 'payment', label: `Pembayaran (${counts.payment})` },
          { id: 'schedule', label: `Jadwal (${counts.schedule})` },
          { id: 'maintenance', label: `Maintenance (${counts.maintenance})` }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterType(tab.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
              filterType === tab.id
                ? 'bg-[#7A1C30] text-white border-[#7A1C30]'
                : 'bg-white text-stone-600 border-stone-200 hover:border-[#7A1C30]/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notification List Card */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#7A1C30]" />
            <h3 className="font-serif font-bold text-lg text-stone-900">
              Peringatan &amp; Notifikasi Aktif
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-stone-500">
            {filtered.length} notifikasi
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="divide-y divide-stone-100 text-xs">
            {filtered.map((notif) => {
              const meta = TYPE_META[notif.type] || TYPE_META.info;
              return (
                <div
                  key={notif.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${meta.dot}`} />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${meta.badge}`}>
                          {meta.label}
                        </span>
                        <span className="font-bold text-stone-900">{notif.title}</span>
                      </div>
                      <p className="text-stone-700 leading-relaxed">{notif.message}</p>
                      <span className="text-[10px] text-stone-400 block">{notif.date}</span>
                    </div>
                  </div>

                  {notif.actionLabel && (
                    <button
                      type="button"
                      onClick={() => handleAction(notif)}
                      className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-[#FAF0F3] hover:bg-[#7A1C30] text-[#7A1C30] hover:text-white border border-[#E5C3CE] font-semibold text-[11px] transition-colors flex-shrink-0 cursor-pointer"
                    >
                      {notif.actionLabel} &rarr;
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-10 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
            <p className="text-xs font-bold text-stone-700">Tidak ada notifikasi pada kategori ini</p>
            <p className="text-[11px] text-stone-500">Semua operasional studio berjalan aman &amp; terkendali.</p>
          </div>
        )}
      </div>
    </div>
  );
}
