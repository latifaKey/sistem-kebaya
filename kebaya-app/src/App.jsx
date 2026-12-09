import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { FloatingWhatsapp } from './components/common/FloatingWhatsapp';

// Storefront components
import { HeroBanner } from './components/storefront/HeroBanner';
import { CatalogView } from './components/storefront/CatalogView';
import { ProductDetailModal } from './components/storefront/ProductDetailModal';
import { BookingModal } from './components/storefront/BookingModal';
import { JanjiTemuModal } from './components/storefront/JanjiTemuModal';
import { HowToRentView } from './components/storefront/HowToRentView';
import { AdvantagesSection, FeaturedCatalogSection } from './components/storefront/HomeSections';

// Admin Backoffice components (FlashKeyBaya Studio Backoffice)
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminLoginView } from './components/admin/AdminLoginView';
import { DashboardView } from './components/admin/DashboardView';
import { BookingListView } from './components/admin/BookingListView';
import { BookingDetailModal } from './components/admin/BookingDetailModal';
import { InvoiceModal } from './components/admin/InvoiceModal';
import { PaymentView } from './components/admin/PaymentView';
import { TransactionView } from './components/admin/TransactionView';
import { ExpenseView } from './components/admin/ExpenseView';
import { NotificationCenter } from './components/admin/NotificationCenter';
import { KebayaCatalogAdmin } from './components/admin/KebayaCatalogAdmin';
import { AppointmentAdminView } from './components/admin/AppointmentAdminView';
import { RentalCalendarAdminView } from './components/admin/RentalCalendarAdminView';
import { InventoryStatusView } from './components/admin/InventoryStatusView';
import { MaintenanceLaundryView } from './components/admin/MaintenanceLaundryView';
import { CustomerCRMView } from './components/admin/CustomerCRMView';
import { InvoiceGeneratorListView } from './components/admin/InvoiceGeneratorListView';
import { BepAnalysisView } from './components/admin/BepAnalysisView';
import { ReportsView } from './components/admin/ReportsView';
import { ActivityLogView } from './components/admin/ActivityLogView';
import { SettingsView } from './components/admin/SettingsView';

// Data
import { INITIAL_KEBAYA_LIST } from './data/kebayaData';
import { INITIAL_APPOINTMENTS, INITIAL_BOOKINGS } from './data/bookingsData';
import { INITIAL_EXPENSES, INITIAL_PAYMENTS, STUDIO_CONFIG } from './data/financialData';
import { getOverdueInfo } from './utils/rentalStatus';

// Maintenance workflow stages shared across App, Inventaris, and Maintenance board
const MAINTENANCE_STAGES = [
  {
    id: 0,
    title: '1. Baru Selesai Sewa (H+1)',
    shortTitle: 'Inspeksi Awal',
    desc: 'Kebaya diterima kembali dari customer, inspeksi fisik noda & payet',
    defaultNote: 'Baru diterima kembali, menunggu inspeksi fisik'
  },
  {
    id: 1,
    title: '2. Proses Cuci Dry Clean Khusus',
    shortTitle: 'Dry Clean',
    desc: 'Pencucian higienis tanpa air keras agar serat brokat dan manik kristal awet',
    defaultNote: 'Sedang dalam siklus pembersihan dry-clean steril'
  },
  {
    id: 2,
    title: '3. Perbaikan Payet & Setrika Uap',
    shortTitle: 'Payet & Steam',
    desc: 'Pengencangan payet kristal lepas dan steam press suhu terkontrol',
    defaultNote: 'Proses steam finish & pengecekan payet'
  },
  {
    id: 3,
    title: '4. QC Selesai & Ready Masuk Rak',
    shortTitle: 'QC Akhir',
    desc: 'QC 100% lolos, dimasukkan ke garment bag FlashKeyBaya siap dipesan kembali',
    defaultNote: 'Lolos QC, siap disimpan ke rak studio'
  }
];

function createInitialMaintenance(kebayaList) {
  const maintKebayas = kebayaList.filter((k) => k.status === 'Maintenance');
  return maintKebayas.map((k, idx) => ({
    id: `maint-${k.id}`,
    kebayaId: k.id,
    code: k.code || k.id,
    name: k.name,
    customer: 'Perawatan Rutin Studio',
    tgl: new Date().toISOString().split('T')[0],
    stageIndex: idx % 3,
    note: MAINTENANCE_STAGES[idx % 3].defaultNote
  }));
}

export default function App() {
  // Mode: 'client' (Public Storefront) vs 'admin' (Studio Management)
  const [currentMode, setCurrentMode] = useState('client');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem('flashkeybaya_admin_auth_v1') === 'true';
    } catch {
      return false;
    }
  });

  // Client navigation view: 'home' (1-page Beranda) vs 'catalog' (Dedicated Full Catalog page)
  const [activeClientTab, setActiveClientTab] = useState('home');
  const [activeHomeSection, setActiveHomeSection] = useState('hero');

  const handleNavigateHomeSection = (sectionId, navKey = 'hero') => {
    setActiveClientTab('home');
    setActiveHomeSection(navKey);

    setTimeout(() => {
      if (!sectionId) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleOpenFullCatalog = () => {
    setActiveClientTab('catalog');
    setActiveHomeSection('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Admin navigation page: 'dashboard', 'bookings', 'notifications', 'catalog-admin', 'payments', 'transactions', 'expenses', etc.
  const [activeAdminPage, setActiveAdminPage] = useState('dashboard');

  // Core stateful data
  const [kebayas, setKebayas] = useState(INITIAL_KEBAYA_LIST);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [appointments, setAppointments] = useState(() => {
    try {
      const saved = localStorage.getItem('flashkeybaya_appointments_v1');
      return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
    } catch {
      return INITIAL_APPOINTMENTS;
    }
  });
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [maintenanceItems, setMaintenanceItems] = useState(() =>
    createInitialMaintenance(INITIAL_KEBAYA_LIST)
  );
  const [notifications, setNotifications] = useState([]);
  const [studioConfig, setStudioConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('flashkeybaya_studio_config');
      return saved ? { ...STUDIO_CONFIG, ...JSON.parse(saved) } : STUDIO_CONFIG;
    } catch {
      return STUDIO_CONFIG;
    }
  });

  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    try {
      sessionStorage.setItem('flashkeybaya_admin_auth_v1', 'true');
    } catch {
      // ignore storage errors
    }
    showToast(`Selamat datang di Dashboard Admin ${studioConfig.name}!`);
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    setCurrentMode('client');
    try {
      sessionStorage.removeItem('flashkeybaya_admin_auth_v1');
    } catch {
      // ignore storage errors
    }
    showToast('Anda telah keluar dari sesi Admin Studio.');
  };

  const handleSaveStudioConfig = (nextConfig) => {
    setStudioConfig(nextConfig);
    try {
      localStorage.setItem('flashkeybaya_studio_config', JSON.stringify(nextConfig));
    } catch {
      // ignore storage errors
    }
    showToast('Pengaturan website & studio berhasil diperbarui!');
  };

  const handleResetStudioConfig = () => {
    setStudioConfig(STUDIO_CONFIG);
    try {
      localStorage.removeItem('flashkeybaya_studio_config');
    } catch {
      // ignore storage errors
    }
    showToast('Pengaturan dikembalikan ke konfigurasi awal.');
  };

  // Active Modals
  const [detailKebaya, setDetailKebaya] = useState(null);
  const [bookingKebaya, setBookingKebaya] = useState(null);
  const [bookingPreselectedDate, setBookingPreselectedDate] = useState(null);
  const [bookingPreselectedEndDate, setBookingPreselectedEndDate] = useState(null);
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
  const [appointmentKebaya, setAppointmentKebaya] = useState(null);
  const [appointmentPreselectedDate, setAppointmentPreselectedDate] = useState(null);

  // Admin Modals
  const [activeBookingDetail, setActiveBookingDetail] = useState(null);
  const [activeInvoiceBookingId, setActiveInvoiceBookingId] = useState(null);

  // Toast alert
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // HANDLERS
  const handleBookingSuccess = (newBooking) => {
    // Prepend to bookings list
    setBookings([newBooking, ...bookings]);

    // Add to notifications
    const newNotif = {
      id: `notif-${Date.now()}`,
      type: 'booking',
      title: 'Reservasi Baru Masuk',
      message: `Reservasi baru ${newBooking.id} oleh ${newBooking.customerName} (${newBooking.kebayaName}).`,
      date: 'Baru saja',
      urgent: true,
      bookingId: newBooking.id
    };
    setNotifications([newNotif, ...notifications]);

    showToast(`Booking ${newBooking.id} berhasil dicatat ke sistem studio!`);
  };

  const handleAppointmentSuccess = (newApt) => {
    setAppointments((prev) => {
      const updated = [newApt, ...prev];
      try {
        localStorage.setItem('flashkeybaya_appointments_v1', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });

    const newNotif = {
      id: `notif-apt-${Date.now()}`,
      type: 'schedule',
      title: 'Janji Temu Fitting Baru',
      message: `${newApt.name} menjadwalkan fitting (${newApt.dresses.join(', ')}) pada ${newApt.date} jam ${newApt.time} di ${newApt.studio}.`,
      date: 'Baru saja',
      urgent: true
    };
    setNotifications((prev) => [newNotif, ...prev]);
    showToast(`Janji temu ${newApt.id} berhasil dikirim ke Admin Studio!`);
  };

  const handleUpdateAppointmentStatus = (aptId, nextStatus) => {
    setAppointments((prev) => {
      const updated = prev.map((a) => (a.id === aptId ? { ...a, status: nextStatus } : a));
      try {
        localStorage.setItem('flashkeybaya_appointments_v1', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    showToast(`Status janji temu ${aptId} diperbarui.`);
  };

  const handleMarkDpPaid = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    const dpVal =
      target.dpRequired ||
      (studioConfig.dpType === 'fixed'
        ? Math.min(target.totalPrice, studioConfig.downPaymentDefault ?? 150000)
        : Math.round(target.totalPrice * ((studioConfig.dpPercent ?? 50) / 100)));

    const nextPaid = Math.min(target.totalPrice, (target.paidAmount || 0) + dpVal);
    const nextRem = Math.max(0, target.totalPrice - nextPaid);
    const nextPayStatus = nextRem <= 0 ? 'PAID' : 'DP';

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              paidAmount: nextPaid,
              remainingAmount: nextRem,
              paymentStatus: nextPayStatus
            }
          : b
      )
    );

    setPayments((prev) => [
      {
        id: `PAY-${Date.now().toString().slice(-5)}`,
        date: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }),
        bookingId: target.id,
        customerName: target.customerName,
        isLuarKota: target.rentalType.includes('Luar Kota'),
        type: 'DP',
        method: 'Konfirmasi Admin',
        amount: dpVal,
        shippingFee: 0,
        status: 'PAID'
      },
      ...prev
    ]);

    if (activeBookingDetail && activeBookingDetail.id === bookingId) {
      setActiveBookingDetail({
        ...activeBookingDetail,
        paidAmount: nextPaid,
        remainingAmount: nextRem,
        paymentStatus: nextPayStatus
      });
    }

    showToast(
      `DP Rp${dpVal.toLocaleString('id-ID')} untuk ${bookingId} diterima! Sisa tagihan: Rp${nextRem.toLocaleString('id-ID')}.`
    );
  };

  const handleMarkAsPaid = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    const remainingToPay = target ? Math.max(0, target.remainingAmount || 0) : 0;

    setBookings(bookings.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          paidAmount: b.totalPrice,
          remainingAmount: 0,
          paymentStatus: 'PAID'
        };
      }
      return b;
    }));

    if (target && remainingToPay > 0) {
      setPayments((prev) => [
        {
          id: `PAY-${Date.now().toString().slice(-5)}`,
          date: new Date().toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          }),
          bookingId: target.id,
          customerName: target.customerName,
          isLuarKota: target.rentalType.includes('Luar Kota'),
          type: 'Pelunasan',
          method: 'Konfirmasi Admin',
          amount: remainingToPay,
          shippingFee: 0,
          status: 'PAID'
        },
        ...prev
      ]);
    }

    // Update active modals if currently viewed
    if (activeBookingDetail && activeBookingDetail.id === bookingId) {
      setActiveBookingDetail({
        ...activeBookingDetail,
        paidAmount: activeBookingDetail.totalPrice,
        remainingAmount: 0,
        paymentStatus: 'PAID'
      });
    }

    // Remove or resolve unpaid notification
    setNotifications(notifications.filter(n => n.bookingId !== bookingId));

    showToast(`Pembayaran ${bookingId} telah ditandai LUNAS!`);
  };

  const handleUpdateStatus = (bookingId, newStatus) => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
    );
    if (activeBookingDetail && activeBookingDetail.id === bookingId) {
      setActiveBookingDetail({ ...activeBookingDetail, status: newStatus });
    }

    // When a rental is marked Completed (returned), automatically route the kebaya into Maintenance & Laundry
    if (newStatus === 'Completed' && targetBooking) {
      const kebaya = kebayas.find(
        (k) => k.id === targetBooking.kebayaId || k.code === targetBooking.kebayaId
      );
      if (kebaya) {
        setKebayas((prev) =>
          prev.map((k) => (k.id === kebaya.id ? { ...k, status: 'Maintenance' } : k))
        );
        setMaintenanceItems((prev) => {
          if (prev.some((m) => m.kebayaId === kebaya.id)) return prev;
          return [
            {
              id: `maint-${kebaya.id}-${Date.now()}`,
              kebayaId: kebaya.id,
              code: kebaya.code || kebaya.id,
              name: kebaya.name,
              customer: `${targetBooking.customerName} (Selesai Sewa)`,
              tgl: new Date().toISOString().split('T')[0],
              stageIndex: 0,
              note: `Baru kembali dari ${targetBooking.customerName}, menunggu inspeksi & laundry`
            },
            ...prev
          ];
        });
        showToast(
          `${kebaya.code || kebaya.id} selesai disewa & otomatis masuk antrean Maintenance & Laundry!`
        );
        return;
      }
    }

    showToast(`Status reservasi ${bookingId} diubah menjadi ${newStatus}!`);
  };

  const handleDeleteBooking = (bookingId) => {
    setBookings(bookings.filter(b => b.id !== bookingId));
    setActiveBookingDetail(null);
    showToast(`Reservasi ${bookingId} telah dihapus.`);
  };

  const handleToggleKebayaStatus = (kebayaId) => {
    const target = kebayas.find((k) => k.id === kebayaId);
    if (!target) return;

    const nextStatus = target.status === 'Available' ? 'Maintenance' : 'Available';
    setKebayas((prev) =>
      prev.map((k) => (k.id === kebayaId ? { ...k, status: nextStatus } : k))
    );

    if (nextStatus === 'Maintenance') {
      setMaintenanceItems((prev) => {
        if (prev.some((m) => m.kebayaId === target.id)) return prev;
        return [
          {
            id: `maint-${target.id}-${Date.now()}`,
            kebayaId: target.id,
            code: target.code || target.id,
            name: target.name,
            customer: 'Set Manual dari Katalog',
            tgl: new Date().toISOString().split('T')[0],
            stageIndex: 0,
            note: MAINTENANCE_STAGES[0].defaultNote
          },
          ...prev
        ];
      });
      showToast(`${target.code || target.id} (${target.name}) otomatis masuk antrean Maintenance & Laundry!`);
    } else {
      setMaintenanceItems((prev) => prev.filter((m) => m.kebayaId !== target.id));
      showToast(`${target.code || target.id} (${target.name}) ditandai Ready di Rak!`);
    }
  };

  const handleMoveMaintenanceItem = (itemId, direction) => {
    const target = maintenanceItems.find((m) => m.id === itemId);
    if (!target) return;

    const nextStageIndex = target.stageIndex + direction;
    if (nextStageIndex < 0) return;

    // Completing the final stage returns the kebaya to Available / Ready di Rak
    if (nextStageIndex >= MAINTENANCE_STAGES.length) {
      setMaintenanceItems((prev) => prev.filter((m) => m.id !== itemId));
      setKebayas((prev) =>
        prev.map((k) => (k.id === target.kebayaId ? { ...k, status: 'Available' } : k))
      );
      showToast(`${target.code} (${target.name}) lolos QC & otomatis kembali Ready di Rak!`);
      return;
    }

    setMaintenanceItems((prev) =>
      prev.map((m) =>
        m.id === itemId
          ? {
              ...m,
              stageIndex: nextStageIndex,
              note: MAINTENANCE_STAGES[nextStageIndex].defaultNote
            }
          : m
      )
    );
    showToast(`${target.code} dipindahkan ke "${MAINTENANCE_STAGES[nextStageIndex].title}".`);
  };

  const handleAddKebaya = (newK) => {
    setKebayas((prev) => [newK, ...prev]);
    showToast(`Kebaya baru ${newK.code} berhasil ditambahkan ke katalog!`);
  };

  const handleUpdateKebaya = (updatedK) => {
    setKebayas((prev) => prev.map((k) => (k.id === updatedK.id ? updatedK : k)));
    showToast(`Koleksi ${updatedK.code} (${updatedK.name}) berhasil diperbarui!`);
  };

  const handleDeleteKebaya = (kebayaId) => {
    const target = kebayas.find((k) => k.id === kebayaId);
    setKebayas((prev) => prev.filter((k) => k.id !== kebayaId));
    setMaintenanceItems((prev) => prev.filter((m) => m.kebayaId !== kebayaId));
    showToast(`Koleksi ${target ? `${target.code || target.id} (${target.name})` : kebayaId} telah dihapus.`);
  };

  const handleSubmitPaymentProof = (bookingId, proofPayload) => {
    const paymentEntry = {
      id: `PAY-${Date.now().toString().slice(-5)}`,
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }),
      bookingId,
      customerName: proofPayload.customerName,
      isLuarKota: Boolean(proofPayload.isLuarKota),
      type: proofPayload.type || 'DP',
      method: proofPayload.method || 'Transfer Bank',
      amount: proofPayload.amount || 0,
      shippingFee: proofPayload.shippingFee || 0,
      status: 'PENDING',
      proofImage: proofPayload.proofImage,
      senderNote: proofPayload.senderNote || ''
    };

    setPayments((prev) => [paymentEntry, ...prev]);
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              paymentStatus: 'WAITING_VERIFICATION',
              paymentProof: paymentEntry.proofImage,
              paymentMethod: paymentEntry.method,
              paymentSenderNote: paymentEntry.senderNote
            }
          : b
      )
    );
    showToast(`Bukti pembayaran ${bookingId} diterima & menunggu verifikasi Admin!`);
  };

  const handleAddPayment = (newEntry) => {
    setPayments((prev) => [newEntry, ...prev]);
    showToast(`Pembayaran ${newEntry.bookingId} sebesar Rp${newEntry.amount.toLocaleString('id-ID')} dicatat.`);
  };

  const handleVerifyPayment = (paymentId) => {
    const target = payments.find((p) => p.id === paymentId);
    if (!target) return;

    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'PAID' } : p))
    );

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== target.bookingId) return b;
        const nextPaid = Math.min(b.totalPrice, (b.paidAmount || 0) + (target.amount || 0));
        const nextRem = Math.max(0, b.totalPrice - nextPaid);
        return {
          ...b,
          paidAmount: nextPaid,
          remainingAmount: nextRem,
          paymentStatus: nextRem <= 0 ? 'PAID' : 'DP'
        };
      })
    );

    if (activeBookingDetail && activeBookingDetail.id === target.bookingId) {
      const nextPaid = Math.min(
        activeBookingDetail.totalPrice,
        (activeBookingDetail.paidAmount || 0) + (target.amount || 0)
      );
      const nextRem = Math.max(0, activeBookingDetail.totalPrice - nextPaid);
      setActiveBookingDetail({
        ...activeBookingDetail,
        paidAmount: nextPaid,
        remainingAmount: nextRem,
        paymentStatus: nextRem <= 0 ? 'PAID' : 'DP'
      });
    }

    showToast(`Pembayaran ${target.bookingId} (${target.customerName}) berhasil diverifikasi!`);
  };

  const handleRejectPayment = (paymentId) => {
    const target = payments.find((p) => p.id === paymentId);
    if (!target) return;

    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'REJECTED' } : p))
    );

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== target.bookingId) return b;
        return {
          ...b,
          paymentStatus: (b.paidAmount || 0) > 0 ? 'DP' : 'UNPAID'
        };
      })
    );

    if (activeBookingDetail && activeBookingDetail.id === target.bookingId) {
      setActiveBookingDetail({
        ...activeBookingDetail,
        paymentStatus: (activeBookingDetail.paidAmount || 0) > 0 ? 'DP' : 'UNPAID'
      });
    }

    showToast(`Bukti pembayaran ${target.bookingId} ditolak. Silakan hubungi customer.`);
  };

  const handleAddExpense = (newExpense) => {
    setExpenses((prev) => [newExpense, ...prev]);
    showToast(`Pengeluaran "${newExpense.description}" berhasil dicatat.`);
  };

  const handleDeleteExpense = (expenseId) => {
    setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
    showToast('Catatan pengeluaran dihapus.');
  };

  // Find invoice booking object
  const activeInvoiceBooking = bookings.find(b => b.id === activeInvoiceBookingId);

  // Live alert count for sidebar badge (overdue + pending proofs + unpaid + maintenance + custom urgent)
  const liveAlertCount =
    bookings.filter((b) => getOverdueInfo(b, studioConfig.lateFeePerDay).isOverdue).length +
    payments.filter((p) => p.status === 'PENDING').length +
    bookings.filter((b) => b.status !== 'Cancelled' && b.paymentStatus !== 'PAID' && (b.remainingAmount || 0) > 0).length +
    maintenanceItems.length +
    notifications.filter((n) => n.urgent).length;

  // Compact live notification feed for Dashboard right panel
  const dashboardNotifications = [
    ...bookings
      .filter((b) => getOverdueInfo(b, studioConfig.lateFeePerDay).isOverdue)
      .map((b) => {
        const ov = getOverdueInfo(b, studioConfig.lateFeePerDay);
        return {
          id: `dash-ov-${b.id}`,
          message: `Terlambat +${ov.daysLate} hr: ${b.customerName} (${b.id} • ${b.kebayaId}) — denda Rp${ov.lateFee.toLocaleString('id-ID')}.`,
          date: `Batas ${b.returnDate.split(' ')[0]}`,
          bookingId: b.id
        };
      }),
    ...payments
      .filter((p) => p.status === 'PENDING')
      .map((p) => ({
        id: `dash-proof-${p.id}`,
        message: `Bukti transfer ${p.customerName} (${p.bookingId}) sebesar Rp${p.amount.toLocaleString('id-ID')} menunggu verifikasi.`,
        date: p.date,
        bookingId: p.bookingId
      })),
    ...bookings
      .filter((b) => b.status !== 'Cancelled' && b.paymentStatus !== 'PAID' && (b.remainingAmount || 0) > 0)
      .map((b) => ({
        id: `dash-pay-${b.id}`,
        message: `Pembayaran ${b.customerName} (${b.id}) belum lunas — sisa Rp${b.remainingAmount.toLocaleString('id-ID')}.`,
        date: b.date,
        bookingId: b.id
      })),
    ...maintenanceItems.map((m) => ({
      id: `dash-m-${m.id}`,
      message: `${m.code} (${m.name}) sedang dalam antrean Maintenance & Laundry.`,
      date: m.tgl,
      bookingId: null
    })),
    ...notifications
  ].slice(0, 6);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F5] text-stone-800">

      {/* Toast Notification Banner - Frosted Glass Style */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 btn-glass-dark px-5 py-3 rounded-2xl shadow-2xl text-xs font-semibold flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* RENDER MODE: CLIENT WEBSITE */}
      {currentMode === 'client' && (
        <>
          <Navbar
            activeTab={activeClientTab}
            activeSection={activeHomeSection}
            onNavigateHomeSection={handleNavigateHomeSection}
            onOpenCatalogPage={handleOpenFullCatalog}
            currentMode={currentMode}
            setCurrentMode={setCurrentMode}
            studioConfig={studioConfig}
          />

          <main className="flex-1">
            {activeClientTab === 'home' && (
              <>
                <HeroBanner
                  studioConfig={studioConfig}
                  onExploreCatalog={handleOpenFullCatalog}
                  onOpenAppointment={() => {
                    setAppointmentKebaya(null);
                    setAppointmentPreselectedDate(null);
                    setIsAppointmentOpen(true);
                  }}
                />

                <AdvantagesSection
                  studioConfig={studioConfig}
                  onOpenAppointment={() => {
                    setAppointmentKebaya(null);
                    setAppointmentPreselectedDate(null);
                    setIsAppointmentOpen(true);
                  }}
                />

                <HowToRentView studioConfig={studioConfig} />

                <FeaturedCatalogSection
                  kebayas={kebayas}
                  onSelectKebaya={(k) => setDetailKebaya(k)}
                  onOpenFullCatalog={handleOpenFullCatalog}
                />
              </>
            )}

            {activeClientTab === 'catalog' && (
              <CatalogView
                kebayas={kebayas}
                bookings={bookings}
                onSelectKebaya={(k) => setDetailKebaya(k)}
                onBackToHome={() => handleNavigateHomeSection(null, 'hero')}
              />
            )}
          </main>

          <Footer studioConfig={studioConfig} />
          <FloatingWhatsapp studioConfig={studioConfig} />

          {/* Client Modals */}
          {detailKebaya && (
            <ProductDetailModal
              kebaya={detailKebaya}
              bookings={bookings}
              studioConfig={studioConfig}
              onClose={() => setDetailKebaya(null)}
              onOpenBooking={(k, startDate, endDate) => {
                setDetailKebaya(null);
                setBookingKebaya(k);
                setBookingPreselectedDate(startDate || null);
                setBookingPreselectedEndDate(endDate || null);
              }}
              onOpenAppointment={(k, date) => {
                setDetailKebaya(null);
                setAppointmentKebaya(k || null);
                setAppointmentPreselectedDate(date || null);
                setIsAppointmentOpen(true);
              }}
            />
          )}

          {isAppointmentOpen && (
            <JanjiTemuModal
              key={`${appointmentKebaya?.id || 'any'}-${appointmentPreselectedDate || 'today'}`}
              preselectedDate={appointmentPreselectedDate}
              preselectedKebaya={appointmentKebaya}
              onAppointmentSuccess={handleAppointmentSuccess}
              onClose={() => {
                setIsAppointmentOpen(false);
                setAppointmentKebaya(null);
                setAppointmentPreselectedDate(null);
              }}
            />
          )}

          {bookingKebaya && (
            <BookingModal
              kebaya={bookingKebaya}
              preselectedDate={bookingPreselectedDate}
              preselectedEndDate={bookingPreselectedEndDate}
              studioConfig={studioConfig}
              onClose={() => {
                setBookingKebaya(null);
                setBookingPreselectedDate(null);
                setBookingPreselectedEndDate(null);
              }}
              onBookingSuccess={handleBookingSuccess}
              onSubmitPaymentProof={handleSubmitPaymentProof}
            />
          )}
        </>
      )}

      {/* RENDER MODE: STUDIO ADMIN LOGIN GATE */}
      {currentMode === 'admin' && !isAdminAuthenticated && (
        <AdminLoginView
          studioConfig={studioConfig}
          onLoginSuccess={handleAdminLoginSuccess}
          onBackToClient={() => setCurrentMode('client')}
        />
      )}

      {/* RENDER MODE: STUDIO ADMIN (BACKOFFICE) */}
      {currentMode === 'admin' && isAdminAuthenticated && (
        <AdminLayout
          activePage={activeAdminPage}
          setActivePage={setActiveAdminPage}
          onExitToClient={() => setCurrentMode('client')}
          onLogoutAdmin={handleAdminLogout}
          unpaidCount={liveAlertCount}
          studioConfig={studioConfig}
        >
          {activeAdminPage === 'dashboard' && (
            <DashboardView
              kebayas={kebayas}
              bookings={bookings}
              expenses={expenses}
              notifications={dashboardNotifications}
              lateFeePerDay={studioConfig.lateFeePerDay}
              onNavigateToBookings={() => setActiveAdminPage('bookings')}
              onNavigateToCalendar={() => setActiveAdminPage('rental-calendar')}
              onOpenBookingDetail={(b) => setActiveBookingDetail(b)}
              onUpdateStatus={handleUpdateStatus}
              onOpenInvoice={(id) => setActiveInvoiceBookingId(id)}
            />
          )}

          {activeAdminPage === 'bookings' && (
            <BookingListView
              bookings={bookings}
              lateFeePerDay={studioConfig.lateFeePerDay}
              onOpenBookingDetail={(b) => setActiveBookingDetail(b)}
              onOpenInvoice={(id) => setActiveInvoiceBookingId(id)}
              onMarkDpPaid={handleMarkDpPaid}
              onMarkAsPaid={handleMarkAsPaid}
              onUpdateStatus={handleUpdateStatus}
              onNewBookingClick={() => {
                setBookingKebaya(kebayas[0]);
                setBookingPreselectedDate('2026-11-28');
              }}
            />
          )}

          {activeAdminPage === 'notifications' && (
            <NotificationCenter
              bookings={bookings}
              payments={payments}
              maintenanceItems={maintenanceItems}
              stages={MAINTENANCE_STAGES}
              customNotifications={notifications}
              lateFeePerDay={studioConfig.lateFeePerDay}
              onOpenInvoice={(id) => setActiveInvoiceBookingId(id)}
              onOpenBookingDetail={(b) => setActiveBookingDetail(b)}
              onOpenMaintenance={() => setActiveAdminPage('maintenance')}
              onOpenPayments={() => setActiveAdminPage('payments')}
            />
          )}

          {activeAdminPage === 'catalog-admin' && (
            <KebayaCatalogAdmin
              kebayas={kebayas}
              onToggleStatus={handleToggleKebayaStatus}
              onAddKebaya={handleAddKebaya}
              onUpdateKebaya={handleUpdateKebaya}
              onDeleteKebaya={handleDeleteKebaya}
            />
          )}

          {activeAdminPage === 'transactions' && (
            <TransactionView bookings={bookings} />
          )}

          {activeAdminPage === 'payments' && (
            <PaymentView
              payments={payments}
              studioConfig={studioConfig}
              onAddPayment={handleAddPayment}
              onVerifyPayment={handleVerifyPayment}
              onRejectPayment={handleRejectPayment}
              onOpenInvoice={(id) => setActiveInvoiceBookingId(id)}
            />
          )}

          {activeAdminPage === 'expenses' && (
            <ExpenseView
              expenses={expenses}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {/* Admin Feature Modules */}
          {activeAdminPage === 'appointment-admin' && (
            <AppointmentAdminView
              appointments={appointments}
              onUpdateStatus={handleUpdateAppointmentStatus}
            />
          )}

          {activeAdminPage === 'rental-calendar' && (
            <RentalCalendarAdminView
              bookings={bookings}
              lateFeePerDay={studioConfig.lateFeePerDay}
              onOpenBookingDetail={(b) => setActiveBookingDetail(b)}
              onUpdateStatus={handleUpdateStatus}
              onNewBookingClick={() => {
                setBookingKebaya(kebayas[0]);
                setBookingPreselectedDate(new Date().toISOString().split('T')[0]);
              }}
            />
          )}

          {activeAdminPage === 'inventory' && (
            <InventoryStatusView
              kebayas={kebayas}
              bookings={bookings}
              maintenanceItems={maintenanceItems}
              stages={MAINTENANCE_STAGES}
              onOpenMaintenance={() => setActiveAdminPage('maintenance')}
            />
          )}

          {activeAdminPage === 'maintenance' && (
            <MaintenanceLaundryView
              stages={MAINTENANCE_STAGES}
              items={maintenanceItems}
              onMoveItem={handleMoveMaintenanceItem}
            />
          )}

          {activeAdminPage === 'customers' && (
            <CustomerCRMView bookings={bookings} />
          )}

          {activeAdminPage === 'invoices' && (
            <InvoiceGeneratorListView
              bookings={bookings}
              onOpenInvoice={(id) => setActiveInvoiceBookingId(id)}
            />
          )}

          {activeAdminPage === 'bep-analysis' && (
            <BepAnalysisView kebayas={kebayas} bookings={bookings} />
          )}

          {activeAdminPage === 'reports' && (
            <ReportsView bookings={bookings} expenses={expenses} />
          )}

          {activeAdminPage === 'logs' && (
            <ActivityLogView />
          )}

          {activeAdminPage === 'settings' && (
            <SettingsView
              studioConfig={studioConfig}
              onSaveConfig={handleSaveStudioConfig}
              onResetConfig={handleResetStudioConfig}
            />
          )}

          {/* Admin Modals */}
          {activeBookingDetail && (
            <BookingDetailModal
              booking={activeBookingDetail}
              pendingPayment={payments.find(
                (p) => p.bookingId === activeBookingDetail.id && p.proofImage
              )}
              defaultLateFeeRate={studioConfig.lateFeePerDay}
              onClose={() => setActiveBookingDetail(null)}
              onOpenInvoice={(id) => {
                setActiveInvoiceBookingId(id);
              }}
              onUpdateStatus={handleUpdateStatus}
              onMarkDpPaid={handleMarkDpPaid}
              onMarkAsPaid={handleMarkAsPaid}
              onVerifyPayment={handleVerifyPayment}
              onRejectPayment={handleRejectPayment}
              onDeleteBooking={handleDeleteBooking}
            />
          )}

          {activeInvoiceBooking && (
            <InvoiceModal
              booking={activeInvoiceBooking}
              onClose={() => setActiveInvoiceBookingId(null)}
              onMarkAsPaid={handleMarkAsPaid}
            />
          )}

          {bookingKebaya && (
            <BookingModal
              kebaya={bookingKebaya}
              preselectedDate={bookingPreselectedDate}
              preselectedEndDate={bookingPreselectedEndDate}
              studioConfig={studioConfig}
              onClose={() => {
                setBookingKebaya(null);
                setBookingPreselectedDate(null);
                setBookingPreselectedEndDate(null);
              }}
              onBookingSuccess={handleBookingSuccess}
              onSubmitPaymentProof={handleSubmitPaymentProof}
            />
          )}
        </AdminLayout>
      )}

    </div>
  );
}
