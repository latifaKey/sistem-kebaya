import React, { useState } from 'react';
import { MapPin, Phone, Send } from 'lucide-react';
import { APPOINTMENT_STATUS_OPTIONS } from '../../utils/rentalStatus';
import { StatusDropdown } from './StatusDropdown';

const INITIAL_APPOINTMENTS = [
  {
    id: "APT-101",
    name: "Rani Maulida",
    phone: "081234567801",
    date: "2026-11-21",
    time: "10:00 - 11:30 WIB",
    studio: "The Trowulan Garden A07",
    purpose: "Wisuda Sarjana Unesa",
    dresses: ["FKB-01 Ariana Rose Gold", "FKB-04 Zizi Denim"],
    status: "Confirmed"
  },
  {
    id: "APT-102",
    name: "Siti Rahmawati",
    phone: "085712345678",
    date: "2026-11-21",
    time: "13:00 - 14:30 WIB",
    studio: "Sidomulyo VI/18 Prajurit Kulon",
    purpose: "Acara Lamaran & Engagement",
    dresses: ["FKB-02 Selena Burgundy"],
    status: "Confirmed"
  },
  {
    id: "APT-103",
    name: "Dwi Astuti",
    phone: "081399887711",
    date: "2026-11-22",
    time: "10:30 - 12:00 WIB",
    studio: "The Trowulan Garden A07",
    purpose: "Prewedding Outdoor Trowulan",
    dresses: ["FKB-11 Couple Set Selena & Beskap"],
    status: "Confirmed"
  },
  {
    id: "APT-104",
    name: "Bella Safitri",
    phone: "082155667788",
    date: "2026-11-22",
    time: "15:00 - 16:30 WIB",
    studio: "Sidomulyo VI/18 Prajurit Kulon",
    purpose: "Wisuda ITS Surabaya",
    dresses: ["FKB-06 Alara Sage Green", "FKB-09 Aisha Ice Blue"],
    status: "Completed"
  },
  {
    id: "APT-105",
    name: "Kartika Sari",
    phone: "085233441199",
    date: "2026-11-23",
    time: "16:30 - 18:00 WIB",
    studio: "The Trowulan Garden A07",
    purpose: "Kondangan Resepsi Keluarga",
    dresses: ["FKB-07 Janggan Modern Hitam"],
    status: "Pending"
  }
];

// Jadwal Janji Temu Fitting Studio
export function AppointmentAdminView() {
  const [filterStudio, setFilterStudio] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [appointments, setAppointments] = useState(() => {
    try {
      const saved = localStorage.getItem('flashkeybaya_appointments_v1');
      return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
    } catch {
      return INITIAL_APPOINTMENTS;
    }
  });

  const handleUpdateStatus = (aptId, nextStatus) => {
    setAppointments((prev) => {
      const updated = prev.map((a) =>
        a.id === aptId ? { ...a, status: nextStatus } : a
      );
      try {
        localStorage.setItem('flashkeybaya_appointments_v1', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const filtered = appointments.filter((a) => {
    const matchStudio =
      filterStudio === 'all' ||
      (filterStudio === 'trowulan' && a.studio.includes('Trowulan')) ||
      (filterStudio === 'sidomulyo' && a.studio.includes('Sidomulyo'));

    const matchStatus = filterStatus === 'all' || a.status === filterStatus;
    return matchStudio && matchStatus;
  });

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Jadwal Janji Temu Fitting Studio
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Kelola sesi fitting 1-on-1 customer di Home Studio Trowulan &amp; Prajurit Kulon Mojokerto
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter status janji temu"
            className="px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-xs font-medium focus:outline-hidden focus:border-[#7A1C30] cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="Pending">Menunggu (Pending)</option>
            <option value="Confirmed">Terkonfirmasi (Confirmed)</option>
            <option value="Completed">Selesai Fitting</option>
            <option value="Cancelled">Dibatalkan</option>
          </select>

          <select
            value={filterStudio}
            onChange={(e) => setFilterStudio(e.target.value)}
            aria-label="Filter lokasi studio"
            className="px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-xs font-medium focus:outline-hidden focus:border-[#7A1C30] cursor-pointer"
          >
            <option value="all">Semua Lokasi Studio</option>
            <option value="trowulan">Studio The Trowulan Garden</option>
            <option value="sidomulyo">Studio Sidomulyo Prajurit Kulon</option>
          </select>
        </div>
      </div>

      {/* Mobile Stacked Appointment Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((item) => {
          const waPhone = item.phone.startsWith('0') ? `62${item.phone.slice(1)}` : item.phone;
          const dressList = item.dresses.join(', ');
          let msg = `Halo Kak ${item.name}, kami dari FlashKeyBaya Mojokerto mengingatkan jadwal fitting Anda pada ${item.date} jam ${item.time} di ${item.studio}. Pilihan kebaya: ${dressList}. Ditunggu kehadirannya ya Kak!`;
          if (item.status === 'Pending') {
            msg = `Halo Kak ${item.name}, kami dari FlashKeyBaya Mojokerto ingin mengonfirmasi jadwal fitting Anda pada ${item.date} jam ${item.time} di ${item.studio} (pilihan kebaya: ${dressList}). Apakah jadi hadir ya Kak?`;
          } else if (item.status === 'Completed') {
            msg = `Halo Kak ${item.name}, terima kasih sudah berkunjung untuk fitting di FlashKeyBaya Mojokerto! Jika ingin lanjut kunci tanggal sewa kebaya, silakan hubungi kami kapan saja ya Kak.`;
          }

          return (
            <div key={item.id} className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono font-bold text-[#7A1C30] text-[11px]">{item.id}</span>
                  <p className="font-bold text-stone-900 text-sm mt-0.5">{item.name}</p>
                  <p className="text-[11px] text-emerald-700 font-mono">{item.phone}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-semibold text-stone-800">{item.date}</p>
                  <span className="text-[10.5px] text-stone-500">{item.time}</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 space-y-1 text-[11px]">
                <p className="flex items-center gap-1.5 text-stone-700 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#7A1C30] flex-shrink-0" />
                  <span>{item.studio}</span>
                </p>
                <p className="font-semibold text-stone-800">{item.purpose}</p>
                <p className="text-[10px] text-stone-500">{dressList}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                <StatusDropdown
                  value={item.status}
                  options={APPOINTMENT_STATUS_OPTIONS}
                  onChange={(nextStatus) => handleUpdateStatus(item.id, nextStatus)}
                  compact
                  ariaLabel={`Ubah status janji temu ${item.id}`}
                />
                <a
                  href={`https://api.whatsapp.com/send?phone=${waPhone}&text=${encodeURIComponent(msg)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-[11px] border border-emerald-200"
                >
                  <Send className="w-3 h-3 text-emerald-600" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Appointments Table */}
      <div className="hidden md:block bg-white rounded-3xl border border-stone-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF6F7] border-b border-rose-100 text-stone-600 uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3.5 px-4 text-left">No. Jadwal</th>
                <th className="py-3.5 px-4 text-left">Customer</th>
                <th className="py-3.5 px-4 text-left">Waktu &amp; Sesi</th>
                <th className="py-3.5 px-4 text-left">Lokasi Studio</th>
                <th className="py-3.5 px-4 text-left">Keperluan &amp; Pilihan Kebaya</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-rose-50/30 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#7A1C30] whitespace-nowrap">
                    {item.id}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-stone-900">{item.name}</p>
                    <a
                      href={`https://api.whatsapp.com/send?phone=${item.phone}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-emerald-700 font-mono hover:underline flex items-center gap-1 mt-0.5"
                    >
                      <Phone className="w-3 h-3" />
                      <span>{item.phone}</span>
                    </a>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-semibold text-stone-800">{item.date}</p>
                    <span className="text-[11px] text-stone-500">{item.time}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="flex items-center gap-1 text-stone-700">
                      <MapPin className="w-3.5 h-3.5 text-[#7A1C30] flex-shrink-0" />
                      <span>{item.studio}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-stone-800">{item.purpose}</p>
                    <span className="text-[10px] text-stone-400 block mt-0.5">{item.dresses.join(', ')}</span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <StatusDropdown
                      value={item.status}
                      options={APPOINTMENT_STATUS_OPTIONS}
                      onChange={(nextStatus) => handleUpdateStatus(item.id, nextStatus)}
                      compact
                      ariaLabel={`Ubah status janji temu ${item.id}`}
                    />
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <a
                      href={(() => {
                        const waPhone = item.phone.startsWith('0')
                          ? `62${item.phone.slice(1)}`
                          : item.phone;
                        const dressList = item.dresses.join(', ');
                        let msg = `Halo Kak ${item.name}, kami dari FlashKeyBaya Mojokerto mengingatkan jadwal fitting Anda pada ${item.date} jam ${item.time} di ${item.studio}. Pilihan kebaya: ${dressList}. Ditunggu kehadirannya ya Kak!`;
                        if (item.status === 'Pending') {
                          msg = `Halo Kak ${item.name}, kami dari FlashKeyBaya Mojokerto ingin mengonfirmasi jadwal fitting Anda pada ${item.date} jam ${item.time} di ${item.studio} (pilihan kebaya: ${dressList}). Apakah jadi hadir ya Kak?`;
                        } else if (item.status === 'Completed') {
                          msg = `Halo Kak ${item.name}, terima kasih sudah berkunjung untuk fitting di FlashKeyBaya Mojokerto! Jika ingin lanjut kunci tanggal sewa kebaya, silakan hubungi kami kapan saja ya Kak.`;
                        }
                        return `https://api.whatsapp.com/send?phone=${waPhone}&text=${encodeURIComponent(msg)}`;
                      })()}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-[11px] border border-emerald-200 transition-colors"
                    >
                      <Send className="w-3 h-3 text-emerald-600" />
                      <span>WhatsApp</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
