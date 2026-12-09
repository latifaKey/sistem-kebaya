import React, { useState } from 'react';
import { Download, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import XLSX from 'xlsx-js-style';

// Laporan Finansial & Laba Rugi Studio (sinkron live dengan Bookings & Expenses)
export function ReportsView({ bookings = [], expenses = [] }) {
  const [periodLabel] = useState(() =>
    new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date())
  );

  // Live revenue split: Dalam Kota vs Luar Kota
  const activeBookings = bookings.filter((b) => b.status !== 'Cancelled');
  const dalamKotaRevenue = activeBookings
    .filter((b) => !(b.rentalType || '').toLowerCase().includes('luar kota'))
    .reduce((sum, b) => sum + (b.paidAmount || 0), 0);
  const luarKotaRevenue = activeBookings
    .filter((b) => (b.rentalType || '').toLowerCase().includes('luar kota'))
    .reduce((sum, b) => sum + (b.paidAmount || 0), 0);
  const totalRevenue = dalamKotaRevenue + luarKotaRevenue;

  // Live expenses grouped by category
  const expenseByCategory = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + (exp.amount || 0);
    return acc;
  }, {});
  const expenseCategories = Object.entries(expenseByCategory);
  const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;

  const handleExportExcel = () => {
    const todayStr = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    const thinBorder = {
      top: { style: 'thin', color: { rgb: 'E2D5D9' } },
      bottom: { style: 'thin', color: { rgb: 'E2D5D9' } },
      left: { style: 'thin', color: { rgb: 'E2D5D9' } },
      right: { style: 'thin', color: { rgb: 'E2D5D9' } }
    };

    const headerStyle = {
      font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '7A1C30' } },
      alignment: { horizontal: 'center', vertical: 'center' },
      border: thinBorder
    };

    const sectionStyle = {
      font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '7A1C30' } },
      fill: { fgColor: { rgb: 'FAF6F7' } },
      alignment: { horizontal: 'left', vertical: 'center' },
      border: thinBorder
    };

    const textCell = {
      font: { name: 'Calibri', sz: 10, color: { rgb: '2D1B22' } },
      alignment: { horizontal: 'left', vertical: 'center' },
      border: thinBorder
    };

    const mutedCell = {
      font: { name: 'Calibri', sz: 10, color: { rgb: '6B5C61' } },
      alignment: { horizontal: 'center', vertical: 'center' },
      border: thinBorder
    };

    const numCell = {
      font: { name: 'Calibri', sz: 10, color: { rgb: '2D1B22' } },
      alignment: { horizontal: 'right', vertical: 'center' },
      numFmt: '"Rp"#,##0;-"Rp"#,##0;"Rp"0',
      border: thinBorder
    };

    const subTotalGreenLabel = {
      font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: '065F46' } },
      fill: { fgColor: { rgb: 'ECFDF5' } },
      alignment: { horizontal: 'left', vertical: 'center' },
      border: thinBorder
    };

    const subTotalGreenNum = {
      font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: '065F46' } },
      fill: { fgColor: { rgb: 'ECFDF5' } },
      alignment: { horizontal: 'right', vertical: 'center' },
      numFmt: '"Rp"#,##0;-"Rp"#,##0;"Rp"0',
      border: thinBorder
    };

    const subTotalRedLabel = {
      font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: '9F1239' } },
      fill: { fgColor: { rgb: 'FFF1F2' } },
      alignment: { horizontal: 'left', vertical: 'center' },
      border: thinBorder
    };

    const subTotalRedNum = {
      font: { name: 'Calibri', sz: 10.5, bold: true, color: { rgb: '9F1239' } },
      fill: { fgColor: { rgb: 'FFF1F2' } },
      alignment: { horizontal: 'right', vertical: 'center' },
      numFmt: '"Rp"#,##0;-"Rp"#,##0;"Rp"0',
      border: thinBorder
    };

    const netProfitLabel = {
      font: { name: 'Calibri', sz: 11.5, bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '7A1C30' } },
      alignment: { horizontal: 'left', vertical: 'center' },
      border: thinBorder
    };

    const netProfitNum = {
      font: { name: 'Calibri', sz: 11.5, bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '7A1C30' } },
      alignment: { horizontal: 'right', vertical: 'center' },
      numFmt: '"Rp"#,##0;-"Rp"#,##0;"Rp"0',
      border: thinBorder
    };

    const sheetData = [
      [
        {
          v: 'LAPORAN LABA RUGI — FLASHKEYBAYA MOJOKERTO',
          s: {
            font: { name: 'Calibri', sz: 14, bold: true, color: { rgb: '7A1C30' } },
            alignment: { horizontal: 'left', vertical: 'center' }
          }
        },
        '',
        ''
      ],
      [
        {
          v: `Periode: ${periodLabel}  •  Dicetak: ${todayStr}  •  Margin Bersih: ${profitMargin}%`,
          s: {
            font: { name: 'Calibri', sz: 10, italic: true, color: { rgb: '6B5C61' } },
            alignment: { horizontal: 'left', vertical: 'center' }
          }
        },
        '',
        ''
      ],
      ['', '', ''],
      [
        { v: 'KOMPONEN LAPORAN', s: headerStyle },
        { v: 'KATEGORI', s: headerStyle },
        { v: 'NOMINAL (Rp)', s: headerStyle }
      ],
      [
        { v: 'PENDAPATAN SEWA', s: sectionStyle },
        { v: '', s: sectionStyle },
        { v: '', s: sectionStyle }
      ],
      [
        { v: 'Pendapatan Sewa Kebaya Dalam Kota (Studio)', s: textCell },
        { v: 'Pemasukan', s: mutedCell },
        { v: dalamKotaRevenue, t: 'n', s: numCell }
      ],
      [
        { v: 'Pendapatan Sewa Kebaya Luar Kota (Ekspedisi)', s: textCell },
        { v: 'Pemasukan', s: mutedCell },
        { v: luarKotaRevenue, t: 'n', s: numCell }
      ],
      [
        { v: 'TOTAL PENDAPATAN MASUK', s: subTotalGreenLabel },
        { v: `${activeBookings.length} booking`, s: { ...subTotalGreenLabel, alignment: { horizontal: 'center', vertical: 'center' } } },
        { v: totalRevenue, t: 'n', s: subTotalGreenNum }
      ],
      ['', '', ''],
      [
        { v: 'BEBAN PENGELUARAN OPERASIONAL', s: sectionStyle },
        { v: '', s: sectionStyle },
        { v: '', s: sectionStyle }
      ],
      ...(expenseCategories.length > 0
        ? expenseCategories.map(([cat, amount]) => [
            { v: cat, s: textCell },
            { v: 'Pengeluaran', s: mutedCell },
            { v: -amount, t: 'n', s: numCell }
          ])
        : [[{ v: 'Belum ada pengeluaran tercatat', s: textCell }, { v: '-', s: mutedCell }, { v: 0, t: 'n', s: numCell }]]),
      [
        { v: 'TOTAL BEBAN OPERASIONAL', s: subTotalRedLabel },
        { v: `${expenses.length} catatan`, s: { ...subTotalRedLabel, alignment: { horizontal: 'center', vertical: 'center' } } },
        { v: -totalExpenses, t: 'n', s: subTotalRedNum }
      ],
      ['', '', ''],
      [
        { v: 'LABA BERSIH STUDIO (NET PROFIT)', s: netProfitLabel },
        { v: `Margin ${profitMargin}%`, s: { ...netProfitLabel, alignment: { horizontal: 'center', vertical: 'center' } } },
        { v: netProfit, t: 'n', s: netProfitNum }
      ]
    ];

    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 2 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 2 } }
    ];
    ws['!cols'] = [
      { wch: 44 },
      { wch: 18 },
      { wch: 22 }
    ];
    ws['!rows'] = sheetData.map((_, idx) => ({
      hpt: idx === 0 ? 28 : idx === 3 || idx === sheetData.length - 1 ? 26 : 22
    }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Laporan Laba Rugi');
    XLSX.writeFile(wb, `Laporan_Laba_Rugi_FlashKeyBaya_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Laporan Finansial &amp; Laba Rugi Studio
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Ringkasan otomatis pendapatan sewa masuk, beban pengeluaran, dan laba bersih FlashKeyBaya Mojokerto
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportExcel}
          className="px-4 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-2 self-start sm:self-auto transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-emerald-600" />
          <span>Export Excel</span>
        </button>
      </div>

      {/* 3-Card Financial Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Pendapatan Masuk
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums">
            Rp{totalRevenue.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Dari {activeBookings.length} booking aktif &amp; selesai
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Beban Pengeluaran
            </span>
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-rose-700 tabular-nums">
            Rp{totalExpenses.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Dari {expenses.length} catatan pengeluaran studio
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Laba Bersih (Net Profit)
            </span>
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#7A1C30] flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-[#7A1C30] tabular-nums">
            Rp{netProfit.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Margin keuntungan bersih: <strong className="text-emerald-700">{profitMargin}%</strong>
          </p>
        </div>
      </div>

      {/* Detailed P&L Breakdown */}
      <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-2xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <h3 className="font-serif font-bold text-lg text-stone-900">
            Rincian Laba Rugi — {periodLabel}
          </h3>
          <span className="text-[11px] font-semibold text-stone-500">
            Tersinkronisasi otomatis
          </span>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between py-1 text-stone-700 font-semibold">
            <span>Pendapatan Sewa Kebaya Dalam Kota (Studio Mojokerto):</span>
            <span className="font-mono tabular-nums">Rp{dalamKotaRevenue.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between py-1 text-stone-700 font-semibold">
            <span>Pendapatan Sewa Kebaya Luar Kota (Ekspedisi):</span>
            <span className="font-mono tabular-nums">Rp{luarKotaRevenue.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between py-2 border-t border-stone-200 font-bold text-sm text-emerald-700">
            <span>TOTAL PENDAPATAN MASUK:</span>
            <span className="font-mono tabular-nums">Rp{totalRevenue.toLocaleString('id-ID')}</span>
          </div>

          <div className="pt-3 border-t border-stone-200 space-y-2">
            <span className="font-bold text-[10px] uppercase tracking-wider text-rose-800 block">
              Beban Pengeluaran Operasional Studio:
            </span>
            {expenseCategories.length > 0 ? (
              expenseCategories.map(([cat, amount]) => (
                <div key={cat} className="flex justify-between text-stone-600">
                  <span>{cat}:</span>
                  <span className="font-mono tabular-nums">-Rp{amount.toLocaleString('id-ID')}</span>
                </div>
              ))
            ) : (
              <p className="text-stone-400 italic">Belum ada pengeluaran tercatat.</p>
            )}
            <div className="flex justify-between py-2 border-t border-stone-200 font-bold text-xs text-rose-700">
              <span>TOTAL BEBAN OPERASIONAL:</span>
              <span className="font-mono tabular-nums">-Rp{totalExpenses.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <div className="pt-4 border-t-2 border-[#7A1C30] flex justify-between items-center text-base font-bold text-stone-900">
            <span>LABA BERSIH STUDIO (NET PROFIT):</span>
            <span className="font-mono tabular-nums text-xl text-[#7A1C30]">
              Rp{netProfit.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
