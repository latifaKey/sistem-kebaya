import React, { useState } from 'react';
import { Plus, Trash2, TrendingDown, Receipt, Tag } from 'lucide-react';
import { INITIAL_EXPENSES } from '../../data/financialData';

export function ExpenseView({ expenses: propExpenses, onAddExpense, onDeleteExpense }) {
  const [localExpenses, setLocalExpenses] = useState(INITIAL_EXPENSES);
  const expenses = propExpenses || localExpenses;

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [category, setCategory] = useState('Laundry & Dry Clean');
  const [description, setDescription] = useState('');
  const [relatedKebaya, setRelatedKebaya] = useState('FKB-01');
  const [amount, setAmount] = useState('50000');

  const totalExpense = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);

  // Compute top spending category dynamically
  const categoryTotals = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + (e.amount || 0);
    return acc;
  }, {});
  const topCategoryEntry = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  const handleAdd = (e) => {
    e.preventDefault();
    if (!description) return;

    const newExp = {
      id: `EXP-${Date.now().toString().slice(-4)}`,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      category,
      description: description.trim(),
      relatedKebaya: relatedKebaya.trim() || '-',
      amount: parseInt(amount, 10) || 0
    };

    if (onAddExpense) {
      onAddExpense(newExp);
    } else {
      setLocalExpenses([newExp, ...localExpenses]);
    }
    setIsModalOpen(false);
    setDescription('');
    setAmount('50000');
  };

  const handleDelete = (id) => {
    if (onDeleteExpense) {
      onDeleteExpense(id);
    } else {
      setLocalExpenses(localExpenses.filter((e) => e.id !== id));
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold text-stone-900">
            Expense Management
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Catatan biaya laundry, perawatan payet, kemasan, dan operasional studio (sinkron dengan Laporan Laba Rugi)
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 rounded-full btn-glass-primary text-xs font-bold uppercase tracking-wider shadow-md flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pengeluaran</span>
        </button>
      </div>

      {/* 3-Card Financial Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Pengeluaran
            </span>
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-rose-700 tabular-nums">
            Rp{totalExpense.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Otomatis terhitung di Dashboard &amp; Laporan
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Jumlah Catatan Biaya
            </span>
            <span className="w-8 h-8 rounded-xl bg-stone-100 text-stone-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tabular-nums">
            {expenses.length} Item
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Rata-rata Rp{expenses.length ? Math.round(totalExpense / expenses.length).toLocaleString('id-ID') : 0} / item
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Kategori Terbesar
            </span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </span>
          </div>
          <p className="font-serif text-xl sm:text-2xl font-bold text-stone-900 truncate" title={topCategoryEntry?.[0] || '-'}>
            {topCategoryEntry ? topCategoryEntry[0] : '-'}
          </p>
          <p className="text-[11px] text-stone-500 mt-1 tabular-nums">
            {topCategoryEntry ? `Rp${topCategoryEntry[1].toLocaleString('id-ID')}` : 'Belum ada data'}
          </p>
        </div>
      </div>

      {/* Mobile Stacked Expense Cards */}
      <div className="md:hidden space-y-3">
        {expenses.map((exp) => (
          <div key={exp.id} className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-4 space-y-2 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-stone-100 text-stone-700">
                  {exp.category}
                </span>
                <p className="font-bold text-stone-900 mt-1.5">{exp.description}</p>
                <p className="text-[10.5px] text-stone-400 mt-0.5">
                  {exp.date} &bull; Kode: <span className="font-mono font-semibold text-stone-600">{exp.relatedKebaya}</span>
                </p>
              </div>
              <div className="text-right flex-shrink-0 flex flex-col items-end gap-1.5">
                <p className="font-bold text-rose-700 tabular-nums">Rp{exp.amount.toLocaleString('id-ID')}</p>
                <button
                  onClick={() => handleDelete(exp.id)}
                  className="text-stone-400 hover:text-rose-600 p-1 cursor-pointer"
                  title="Hapus pengeluaran"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF6F7] text-stone-600 font-bold uppercase tracking-wider text-[10px] border-b border-rose-100">
              <tr>
                <th className="py-4 px-4 text-left">TANGGAL</th>
                <th className="py-4 px-4 text-left">KATEGORI</th>
                <th className="py-4 px-4 text-left">DESKRIPSI</th>
                <th className="py-4 px-3 text-center">KEBAYA TERKAIT</th>
                <th className="py-4 px-3 text-right">NOMINAL</th>
                <th className="py-4 px-4 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-rose-50/40 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-stone-600 whitespace-nowrap">{exp.date}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-700">
                      {exp.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-stone-800">{exp.description}</td>
                  <td className="py-3.5 px-3 text-center font-mono font-bold text-stone-700">{exp.relatedKebaya}</td>
                  <td className="py-3.5 px-3 text-right tabular-nums font-bold text-rose-700 whitespace-nowrap">
                    Rp{exp.amount.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => handleDelete(exp.id)}
                      className="text-stone-400 hover:text-rose-600 cursor-pointer"
                      title="Hapus pengeluaran"
                    >
                      <Trash2 className="w-4 h-4 mx-auto" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-stone-50/90 border-t border-stone-200 text-xs">
              <tr>
                <td colSpan={4} className="py-3.5 px-4 font-bold text-stone-700">
                  Total Pengeluaran ({expenses.length} catatan)
                </td>
                <td className="py-3.5 px-3 text-right tabular-nums font-bold text-rose-700 whitespace-nowrap">
                  Rp{totalExpense.toLocaleString('id-ID')}
                </td>
                <td className="py-3.5 px-4" />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-100">
            <h3 className="font-serif text-xl font-bold text-stone-900 mb-3">
              Tambah Pengeluaran Baru
            </h3>
            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <div>
                <label className="text-stone-600 font-semibold block mb-1">Kategori Biaya</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-white outline-hidden focus:border-[#7A1C30]"
                >
                  <option value="Laundry & Dry Clean">Laundry & Dry Clean</option>
                  <option value="Perbaikan Payet & Jahit">Perbaikan Payet & Jahit</option>
                  <option value="Packaging & Garment Bag">Packaging & Garment Bag</option>
                  <option value="Operasional Studio">Operasional Studio</option>
                </select>
              </div>

              <div>
                <label className="text-stone-600 font-semibold block mb-1">Deskripsi *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Dry clean khusus brokat FKB-02"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 outline-hidden focus:border-[#7A1C30]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-stone-600 font-semibold block mb-1">Kode Kebaya</label>
                  <input
                    type="text"
                    value={relatedKebaya}
                    onChange={(e) => setRelatedKebaya(e.target.value)}
                    placeholder="FKB-01"
                    className="w-full p-2.5 rounded-xl border border-stone-200 font-mono outline-hidden focus:border-[#7A1C30]"
                  />
                </div>
                <div>
                  <label className="text-stone-600 font-semibold block mb-1">Nominal (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-200 font-bold outline-hidden focus:border-[#7A1C30]"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full btn-glass-primary font-bold text-xs uppercase cursor-pointer"
                >
                  Simpan Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-3 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
