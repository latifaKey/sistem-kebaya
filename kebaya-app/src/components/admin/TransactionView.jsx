import React from 'react';
import { Download } from 'lucide-react';
import XLSX from 'xlsx-js-style';

export function TransactionView({ bookings }) {
  const exportExcel = () => {
    const todayStr = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    const totalOmzet = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const totalDibayar = bookings.reduce((sum, b) => sum + (b.paidAmount || 0), 0);
    const totalSisa = bookings.reduce((sum, b) => sum + (b.remainingAmount || 0), 0);

    const thinBorder = {
      top: { style: 'thin', color: { rgb: 'E2D5D9' } },
      bottom: { style: 'thin', color: { rgb: 'E2D5D9' } },
      left: { style: 'thin', color: { rgb: 'E2D5D9' } },
      right: { style: 'thin', color: { rgb: 'E2D5D9' } }
    };

    const headerStyle = {
      font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '7A1C30' } },
      alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
      border: thinBorder
    };

    const headers = [
      'No',
      'No. Invoice',
      'Nama Pelanggan',
      'Kode Kebaya',
      'Tgl Ambil',
      'Tgl Kembali',
      'Total Sewa',
      'Sudah Dibayar',
      'Sisa Tagihan',
      'Status'
    ];

    const sheetData = [];

    // Title Row
    sheetData.push([
      {
        v: 'LAPORAN TRANSAKSI RENTAL — BYWAZU ATTIRE MOJOKERTO',
        s: {
          font: { name: 'Calibri', sz: 14, bold: true, color: { rgb: '7A1C30' } },
          alignment: { horizontal: 'center', vertical: 'center' }
        }
      }
    ]);

    // Subtitle Row
    sheetData.push([
      {
        v: `Dicetak pada: ${todayStr}  |  Total Transaksi: ${bookings.length} pesanan`,
        s: {
          font: { name: 'Calibri', sz: 10, italic: true, color: { rgb: '6B7280' } },
          alignment: { horizontal: 'center', vertical: 'center' }
        }
      }
    ]);

    // Blank spacer row
    sheetData.push([]);

    // Header Row (Row 4)
    sheetData.push(headers.map(h => ({ v: h, s: headerStyle })));

    // Data Rows
    bookings.forEach((b, idx) => {
      const rowFill = idx % 2 === 1 ? { fgColor: { rgb: 'FAF6F7' } } : { fgColor: { rgb: 'FFFFFF' } };
      const baseCell = {
        font: { name: 'Calibri', sz: 10.5, color: { rgb: '1C1917' } },
        fill: rowFill,
        border: thinBorder,
        alignment: { vertical: 'center' }
      };

      const isPaid = b.paymentStatus === 'PAID';
      const statusStyle = {
        font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: isPaid ? '166534' : '9F1239' } },
        fill: { fgColor: { rgb: isPaid ? 'DCFCE7' : 'FFE4E6' } },
        border: thinBorder,
        alignment: { horizontal: 'center', vertical: 'center' }
      };

      sheetData.push([
        { v: idx + 1, t: 'n', s: { ...baseCell, alignment: { horizontal: 'center', vertical: 'center' } } },
        { v: b.id, s: { ...baseCell, font: { ...baseCell.font, bold: true }, alignment: { horizontal: 'center', vertical: 'center' } } },
        { v: b.customerName, s: { ...baseCell, alignment: { horizontal: 'left', vertical: 'center' } } },
        { v: b.kebayaId, s: { ...baseCell, alignment: { horizontal: 'center', vertical: 'center' } } },
        { v: b.pickupDate.split(' ')[0], s: { ...baseCell, alignment: { horizontal: 'center', vertical: 'center' } } },
        { v: b.returnDate.split(' ')[0], s: { ...baseCell, alignment: { horizontal: 'center', vertical: 'center' } } },
        { v: b.totalPrice || 0, t: 'n', s: { ...baseCell, numFmt: '"Rp"#,##0', alignment: { horizontal: 'right', vertical: 'center' } } },
        { v: b.paidAmount || 0, t: 'n', s: { ...baseCell, numFmt: '"Rp"#,##0', font: { ...baseCell.font, color: { rgb: '047857' } }, alignment: { horizontal: 'right', vertical: 'center' } } },
        { v: b.remainingAmount || 0, t: 'n', s: { ...baseCell, numFmt: '"Rp"#,##0', font: { ...baseCell.font, color: { rgb: (b.remainingAmount || 0) > 0 ? 'BE123C' : '6B7280' } }, alignment: { horizontal: 'right', vertical: 'center' } } },
        { v: b.paymentStatus, s: statusStyle }
      ]);
    });

    // Total Row
    const totalRowIdx = sheetData.length;
    const totalCellStyle = {
      font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: '7A1C30' } },
      fill: { fgColor: { rgb: 'F5ECEF' } },
      border: {
        top: { style: 'medium', color: { rgb: '7A1C30' } },
        bottom: { style: 'medium', color: { rgb: '7A1C30' } },
        left: { style: 'thin', color: { rgb: 'E2D5D9' } },
        right: { style: 'thin', color: { rgb: 'E2D5D9' } }
      },
      alignment: { vertical: 'center' }
    };

    sheetData.push([
      { v: 'TOTAL KESELURUHAN', s: { ...totalCellStyle, alignment: { horizontal: 'right', vertical: 'center' } } },
      { v: '', s: totalCellStyle },
      { v: '', s: totalCellStyle },
      { v: '', s: totalCellStyle },
      { v: '', s: totalCellStyle },
      { v: '', s: totalCellStyle },
      { v: totalOmzet, t: 'n', s: { ...totalCellStyle, numFmt: '"Rp"#,##0', alignment: { horizontal: 'right', vertical: 'center' } } },
      { v: totalDibayar, t: 'n', s: { ...totalCellStyle, numFmt: '"Rp"#,##0', font: { ...totalCellStyle.font, color: { rgb: '047857' } }, alignment: { horizontal: 'right', vertical: 'center' } } },
      { v: totalSisa, t: 'n', s: { ...totalCellStyle, numFmt: '"Rp"#,##0', font: { ...totalCellStyle.font, color: { rgb: 'BE123C' } }, alignment: { horizontal: 'right', vertical: 'center' } } },
      { v: '', s: totalCellStyle }
    ]);

    const ws = XLSX.utils.aoa_to_sheet(sheetData);

    // Merge title, subtitle, and total label cells
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 9 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 9 } },
      { s: { r: totalRowIdx, c: 0 }, e: { r: totalRowIdx, c: 5 } }
    ];

    // Auto-fitted generous column widths so nothing is cut off
    ws['!cols'] = [
      { wch: 6 },   // No
      { wch: 15 },  // No. Invoice
      { wch: 24 },  // Nama Pelanggan
      { wch: 14 },  // Kode Kebaya
      { wch: 14 },  // Tgl Ambil
      { wch: 14 },  // Tgl Kembali
      { wch: 17 },  // Total Sewa
      { wch: 17 },  // Sudah Dibayar
      { wch: 17 },  // Sisa Tagihan
      { wch: 13 }   // Status
    ];

    // Row heights
    ws['!rows'] = [
      { hpt: 28 },  // Title
      { hpt: 18 },  // Subtitle
      { hpt: 10 },  // Spacer
      { hpt: 26 },  // Header
      ...bookings.map(() => ({ hpt: 22 })),
      { hpt: 26 }   // Total
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Laporan Transaksi');
    XLSX.writeFile(wb, `Laporan_Transaksi_BywazuAttire_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      
      {/* Header matching frame 09 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-stone-900">
            Transaction Management
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {bookings.length} transaksi rental tercatat rapi
          </p>
        </div>

        <button
          onClick={exportExcel}
          className="px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Excel (Rapih)</span>
        </button>
      </div>

      {/* Transactions Table directly matching video frame 09 */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF6F7] text-stone-600 font-bold uppercase tracking-wider text-[10px] border-b border-rose-100">
              <tr>
                <th className="py-4 px-4">INVOICE</th>
                <th className="py-4 px-4">CUSTOMER</th>
                <th className="py-4 px-3">KEBAYA</th>
                <th className="py-4 px-3">SEWA - KEMBALI</th>
                <th className="py-4 px-3">TOTAL</th>
                <th className="py-4 px-3">DIBAYAR</th>
                <th className="py-4 px-3">SISA</th>
                <th className="py-4 px-4 text-right">PAYMENT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-rose-50/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-stone-900">{b.id}</td>
                  <td className="py-3.5 px-4 font-bold text-stone-900">{b.customerName}</td>
                  <td className="py-3.5 px-3 font-semibold text-stone-800">{b.kebayaId}</td>
                  <td className="py-3.5 px-3 text-stone-600">
                    {b.pickupDate.split(' ')[0]} &rarr; {b.returnDate.split(' ')[0]}
                  </td>
                  <td className="py-3.5 px-3 font-bold text-stone-900">
                    Rp{b.totalPrice.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-emerald-700">
                    Rp{b.paidAmount.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-rose-700">
                    Rp{b.remainingAmount.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                      b.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {b.paymentStatus}
                    </span>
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
