import React, { useState } from 'react';
import { AlertTriangle, MapPin, RefreshCw, User } from 'lucide-react';
import { getOverdueInfo } from '../../utils/rentalStatus';

// Status Inventaris & Lokasi Fisik Kebaya (sinkron otomatis dengan Booking & Maintenance)
export function InventoryStatusView({
  kebayas = [],
  bookings = [],
  maintenanceItems = [],
  stages = [],
  onOpenMaintenance
}) {
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'ready' | 'rented' | 'maintenance'

  // Derive true live physical status for every kebaya
  const enrichedKebayas = kebayas.map((k, idx) => {
    const activeRental = bookings.find(
      (b) => (b.kebayaId === k.id || b.kebayaId === k.code) && b.status === 'Rented'
    );
    const maintEntry = maintenanceItems.find(
      (m) => m.kebayaId === k.id || m.code === k.code
    );
    const defaultRack =
      idx % 2 === 0
        ? 'Home Studio Trowulan (Garden A07)'
        : 'Home Studio Sidomulyo (Prajurit Kulon)';

    if (activeRental) {
      const overdue = getOverdueInfo(activeRental);
      return {
        ...k,
        liveType: 'rented',
        badgeText: overdue.isOverdue
          ? `Dipakai • Telat +${overdue.daysLate} hr`
          : 'Dipakai Customer',
        badgeClass: overdue.isOverdue
          ? 'bg-red-50 text-red-700 border border-red-200'
          : 'bg-purple-50 text-purple-800 border border-purple-200',
        locationText: `Di tangan ${activeRental.customerName} (Kembali ${activeRental.returnDate.split(' ')[0]})`,
        conditionText: overdue.isOverdue ? 'Melewati Batas' : 'Sedang Disewa',
        conditionClass: overdue.isOverdue ? 'text-red-700' : 'text-purple-700',
        overdue,
        activeRental,
        maintEntry: null
      };
    }

    if (maintEntry || k.status === 'Maintenance') {
      const stageObj = maintEntry ? stages[maintEntry.stageIndex] : null;
      return {
        ...k,
        liveType: 'maintenance',
        badgeText: stageObj ? `Maintenance • ${stageObj.shortTitle}` : 'Maintenance & Laundry',
        badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200',
        locationText: stageObj
          ? `Ruang Atelier — ${stageObj.title}`
          : 'Ruang Atelier / Laundry Studio',
        conditionText: stageObj ? stageObj.shortTitle : 'Perawatan',
        conditionClass: 'text-amber-700',
        overdue: null,
        activeRental: null,
        maintEntry
      };
    }

    return {
      ...k,
      liveType: 'ready',
      badgeText: 'Ready di Rak',
      badgeClass: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
      locationText: defaultRack,
      conditionText: '100% Siap Sewa',
      conditionClass: 'text-emerald-700',
      overdue: null,
      activeRental: null,
      maintEntry: null
    };
  });

  const readyCount = enrichedKebayas.filter((k) => k.liveType === 'ready').length;
  const rentedCount = enrichedKebayas.filter((k) => k.liveType === 'rented').length;
  const maintCount = enrichedKebayas.filter((k) => k.liveType === 'maintenance').length;

  const filtered =
    statusFilter === 'all'
      ? enrichedKebayas
      : enrichedKebayas.filter((k) => k.liveType === statusFilter);

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Status Inventaris &amp; Lokasi Fisik Kebaya
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Otomatis sinkron dengan Katalog, Data Booking (Dipakai Customer), dan papan Maintenance &amp; Laundry
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-1.5">
          {[
            { id: 'all', label: `Semua (${enrichedKebayas.length})` },
            { id: 'ready', label: `Ready (${readyCount})` },
            { id: 'rented', label: `Dipakai (${rentedCount})` },
            { id: 'maintenance', label: `Maintenance (${maintCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#7A1C30] text-white border-[#7A1C30]'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-[#7A1C30]/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((k, idx) => {
          const times = k.timesRented || (20 + idx * 2);

          return (
            <div key={k.id} className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-2xs hover:shadow-xs transition-all space-y-3">
              <div className="flex gap-3">
                <img
                  src={k.images && k.images[0] ? k.images[0] : '/images/bywazu/bywazu_ariana_rose_gold.jpg'}
                  alt={k.name}
                  className="w-16 h-20 rounded-xl object-cover border border-stone-200 flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono font-bold text-[#7A1C30] text-xs">{k.code || k.id}</span>
                    <span className={`px-2 py-0.5 text-[9.5px] font-bold rounded-full truncate ${k.badgeClass}`}>
                      {k.badgeText}
                    </span>
                  </div>
                  <h4 className="font-serif font-bold text-sm text-stone-900 truncate mt-0.5">{k.name}</h4>
                  <p className="text-[11px] text-stone-500">LD: {k.measurements.bust} cm &bull; Warna: {k.color}</p>
                  <p className="text-[10px] text-stone-500 mt-1 flex items-center gap-1 truncate" title={k.locationText}>
                    {k.liveType === 'rented' ? (
                      k.overdue?.isOverdue ? (
                        <AlertTriangle className="w-3 h-3 text-red-600 flex-shrink-0" />
                      ) : (
                        <User className="w-3 h-3 text-purple-600 flex-shrink-0" />
                      )
                    ) : k.liveType === 'maintenance' ? (
                      <RefreshCw className="w-3 h-3 text-amber-600 flex-shrink-0" />
                    ) : (
                      <MapPin className="w-3 h-3 text-[#7A1C30] flex-shrink-0" />
                    )}
                    <span className="truncate">{k.locationText}</span>
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-stone-100 grid grid-cols-3 gap-2 text-[10px] text-stone-600 text-center">
                <div className="bg-stone-50 p-1.5 rounded-lg">
                  <span className="text-stone-400 block">Sewa:</span>
                  <strong className="text-stone-800 font-bold">{times}x</strong>
                </div>
                <div className="bg-stone-50 p-1.5 rounded-lg">
                  <span className="text-stone-400 block">Kondisi:</span>
                  <strong className={`font-bold ${k.conditionClass}`}>{k.conditionText}</strong>
                </div>
                <div className="bg-stone-50 p-1.5 rounded-lg">
                  <span className="text-stone-400 block">Tarif/3hr:</span>
                  <strong className="text-[#7A1C30] font-bold">{(k.rentalPrice / 1000)}k</strong>
                </div>
              </div>

              {k.liveType === 'maintenance' && onOpenMaintenance && (
                <button
                  type="button"
                  onClick={onOpenMaintenance}
                  className="w-full py-1.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  Kelola di Maintenance &amp; Laundry &rarr;
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
