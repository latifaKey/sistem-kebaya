import React, { useState, useEffect } from 'react';
import {
  Globe,
  MapPin,
  ShieldCheck,
  FileText,
  CreditCard,
  CheckCircle2,
  RotateCcw,
  Plus,
  Trash2,
  Save,
  Sparkles
} from 'lucide-react';
import { STUDIO_CONFIG } from '../../data/financialData';

export function SettingsView({ studioConfig, onSaveConfig, onResetConfig }) {
  const [activeTab, setActiveTab] = useState('brand');
  const [form, setForm] = useState(studioConfig);
  const [newTerm, setNewTerm] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setForm(studioConfig);
  }, [studioConfig]);

  const hasChanges = JSON.stringify(form) !== JSON.stringify(studioConfig);

  const tabs = [
    { id: 'brand', label: 'Identitas & Tampilan Web', icon: Globe },
    { id: 'contact', label: 'Kontak & Lokasi', icon: MapPin },
    { id: 'rental', label: 'Aturan Sewa', icon: ShieldCheck },
    { id: 'terms', label: 'Panduan & Syarat', icon: FileText },
    { id: 'payment', label: 'Rekening Pembayaran', icon: CreditCard }
  ];

  const handleField = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handlePolicyToggle = (policyKey) => {
    setForm(prev => ({
      ...prev,
      policies: {
        ...(prev.policies || {}),
        [policyKey]: !prev.policies?.[policyKey]
      }
    }));
  };

  const handleTermChange = (index, value) => {
    const updated = [...(form.terms || [])];
    updated[index] = value;
    handleField('terms', updated);
  };

  const handleAddTerm = () => {
    const trimmed = newTerm.trim();
    if (!trimmed) return;
    handleField('terms', [...(form.terms || []), trimmed]);
    setNewTerm('');
  };

  const handleRemoveTerm = (index) => {
    handleField('terms', (form.terms || []).filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedWa = (form.whatsappNumber || '').replace(/[^0-9]/g, '');
    const normalized = {
      ...form,
      whatsappNumber: cleanedWa || STUDIO_CONFIG.whatsappNumber,
      address: form.studio2 ? `${form.studio1} & ${form.studio2}` : form.studio1
    };
    onSaveConfig(normalized);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3500);
  };

  const handleReset = () => {
    onResetConfig();
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const policyItems = [
    {
      key: 'freeResize',
      title: 'Fasilitas Free Resize',
      desc: 'Penyesuaian ukuran kebaya gratis sesuai bentuk tubuh pelanggan saat fitting.'
    },
    {
      key: 'freeLaundry',
      title: 'Fasilitas Free Laundry',
      desc: 'Pelanggan tidak perlu mencuci kebaya setelah dipakai (terima bersih).'
    },
    {
      key: 'outOfTownShipping',
      title: 'Pengiriman Luar Kota',
      desc: 'Aktifkan opsi pengiriman Paxel / JNE YES untuk area luar kota.'
    },
    {
      key: 'requireKtp',
      title: 'Wajib Jaminan e-KTP Asli',
      desc: 'Pelanggan wajib melampirkan foto e-KTP sebagai jaminan sewa.'
    }
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6 w-full">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Pengaturan Website &amp; Studio
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Kelola informasi brand, kontak WhatsApp, lokasi studio, aturan sewa, hingga rekening pembayaran. Perubahan langsung tampil di website publik.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-stone-600 bg-white border border-stone-200 hover:border-[#7A1C30] hover:text-[#7A1C30] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Default</span>
        </button>
      </div>

      {/* Saved Confirmation Toast */}
      {savedBanner && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>Pengaturan berhasil disimpan dan langsung diperbarui ke tampilan website publik!</span>
        </div>
      )}

      {/* Horizontal Section Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                isActive
                  ? 'btn-glass-primary border-transparent shadow-xs'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-[#7A1C30]/40 hover:text-[#7A1C30]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Form Container */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-5 sm:p-7 rounded-3xl border border-stone-200/80 shadow-2xs space-y-6 text-xs">

          {/* TAB 1: IDENTITAS & TAMPILAN WEB */}
          {activeTab === 'brand' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  Identitas Brand &amp; Halaman Depan
                </h3>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Teks di bawah ini akan tampil pada navbar, banner utama (Hero), dan footer website publik.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Nama Brand / Usaha</label>
                  <input
                    type="text"
                    value={form.name || ''}
                    onChange={(e) => handleField('name', e.target.value)}
                    placeholder="Contoh: Bywazu Attire"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Kota / Wilayah</label>
                  <input
                    type="text"
                    value={form.city || ''}
                    onChange={(e) => handleField('city', e.target.value)}
                    placeholder="Contoh: Mojokerto, Jawa Timur"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold text-stone-700 block mb-1.5">Tagline / Sub-Judul Website</label>
                  <input
                    type="text"
                    value={form.tagline || ''}
                    onChange={(e) => handleField('tagline', e.target.value)}
                    placeholder="Contoh: Persewaan Kebaya Modern Mojokerto & Luar Kota"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 space-y-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A1C30] block">
                  Teks Banner Utama (Hero Section)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">Judul Baris 1</label>
                    <input
                      type="text"
                      value={form.heroTitle || ''}
                      onChange={(e) => handleField('heroTitle', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">Kata Sorotan (Miring)</label>
                    <input
                      type="text"
                      value={form.heroHighlight || ''}
                      onChange={(e) => handleField('heroHighlight', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden italic"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">Lanjutan Judul</label>
                    <input
                      type="text"
                      value={form.heroTitleSuffix || ''}
                      onChange={(e) => handleField('heroTitleSuffix', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Deskripsi Singkat Banner</label>
                  <textarea
                    rows={3}
                    value={form.heroDesc || ''}
                    onChange={(e) => handleField('heroDesc', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden leading-relaxed"
                  />
                </div>

                {/* Live Mini Preview */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/70 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#7A1C30]">
                    <Sparkles className="w-3 h-3" />
                    <span>Pratinjau Tampilan Banner</span>
                  </div>
                  <p className="font-serif text-xl font-bold text-stone-900 leading-snug">
                    {form.heroTitle}{' '}
                    <span className="italic font-normal text-[#7A1C30]">{form.heroHighlight}</span>{' '}
                    {form.heroTitleSuffix}
                  </p>
                  <p className="text-[11px] text-stone-500 leading-relaxed">
                    {form.heroDesc}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KONTAK & LOKASI STUDIO */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  Kontak, Media Sosial &amp; Lokasi Studio
                </h3>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Nomor WhatsApp di sini otomatis digunakan untuk tombol chat WhatsApp di pojok bawah dan konfirmasi booking.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Nomor WhatsApp (Format 628...)</label>
                  <input
                    type="text"
                    value={form.whatsappNumber || ''}
                    onChange={(e) => handleField('whatsappNumber', e.target.value)}
                    placeholder="6281312193765"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Format Tampilan Nomor</label>
                  <input
                    type="text"
                    value={form.whatsappDisplay || ''}
                    onChange={(e) => handleField('whatsappDisplay', e.target.value)}
                    placeholder="+62 813-1219-3765"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Username Instagram</label>
                  <input
                    type="text"
                    value={form.instagram || ''}
                    onChange={(e) => handleField('instagram', e.target.value)}
                    placeholder="@bywazu.attire"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Link Profil Instagram</label>
                  <input
                    type="url"
                    value={form.instagramUrl || ''}
                    onChange={(e) => handleField('instagramUrl', e.target.value)}
                    placeholder="https://www.instagram.com/bywazu.attire"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 space-y-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Alamat Studio 1 (Utama)</label>
                  <input
                    type="text"
                    value={form.studio1 || ''}
                    onChange={(e) => handleField('studio1', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Alamat Studio 2 (Opsional)</label>
                  <input
                    type="text"
                    value={form.studio2 || ''}
                    onChange={(e) => handleField('studio2', e.target.value)}
                    placeholder="Kosongkan jika hanya 1 lokasi studio"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Jam Operasional Fitting</label>
                  <input
                    type="text"
                    value={form.openingHours || ''}
                    onChange={(e) => handleField('openingHours', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ATURAN SEWA & KEBIJAKAN */}
          {activeTab === 'rental' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  Aturan Sewa &amp; Fasilitas Layanan
                </h3>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Atur nominal DP standar, durasi sewa, serta aktif/nonaktifkan fasilitas layanan studio.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">DP Keep Default (Rp)</label>
                  <input
                    type="number"
                    value={form.downPaymentDefault || 0}
                    onChange={(e) => handleField('downPaymentDefault', Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Durasi Sewa Standar (Hari)</label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={form.rentalDurationDays || 3}
                    onChange={(e) => handleField('rentalDurationDays', Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Biaya Tambah Hari (Rp / hari)</label>
                  <input
                    type="number"
                    value={form.extraDayPrice || 0}
                    onChange={(e) => handleField('extraDayPrice', Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A1C30] block">
                  Fasilitas &amp; Kebijakan Aktif
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {policyItems.map((item) => {
                    const checked = Boolean(form.policies?.[item.key]);
                    return (
                      <div
                        key={item.key}
                        onClick={() => handlePolicyToggle(item.key)}
                        className="p-4 rounded-2xl border border-stone-200/80 bg-stone-50 flex items-start justify-between gap-3 cursor-pointer hover:border-[#7A1C30]/40 transition-colors"
                      >
                        <div className="space-y-0.5">
                          <p className="font-semibold text-stone-800 text-xs">{item.title}</p>
                          <p className="text-[11px] text-stone-500 leading-relaxed">{item.desc}</p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={checked}
                          className={`w-10 h-6 rounded-full transition-colors flex-shrink-0 p-0.5 cursor-pointer ${
                            checked ? 'bg-[#7A1C30]' : 'bg-stone-300'
                          }`}
                        >
                          <span
                            className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                              checked ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PANDUAN & SYARAT SEWA */}
          {activeTab === 'terms' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  Syarat &amp; Ketentuan Sewa (Halaman Panduan)
                </h3>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Pemilik bisa langsung mengubah, menambah, atau menghapus poin aturan yang ditampilkan kepada pelanggan.
                </p>
              </div>

              <div className="space-y-2.5">
                {(form.terms || []).map((term, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="w-6 h-9 flex items-center justify-center text-[11px] font-bold text-[#7A1C30] flex-shrink-0">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={term}
                      onChange={(e) => handleTermChange(idx, e.target.value)}
                      className="flex-1 px-3.5 py-2 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTerm(idx)}
                      title="Hapus poin ini"
                      className="p-2.5 rounded-xl border border-stone-200 text-stone-400 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New Term */}
              <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newTerm}
                  onChange={(e) => setNewTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTerm();
                    }
                  }}
                  placeholder="Tulis poin aturan baru lalu klik Tambah..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                />
                <button
                  type="button"
                  onClick={handleAddTerm}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-50 text-[#7A1C30] hover:bg-[#7A1C30] hover:text-white font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Poin</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: REKENING PEMBAYARAN */}
          {activeTab === 'payment' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  Informasi Rekening Pembayaran
                </h3>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Rekening resmi studio untuk pembayaran DP dan pelunasan sewa yang tercantum pada invoice.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Nama Bank / E-Wallet</label>
                  <input
                    type="text"
                    value={form.bankName || ''}
                    onChange={(e) => handleField('bankName', e.target.value)}
                    placeholder="Contoh: Bank BCA / Mandiri / QRIS"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Nomor Rekening</label>
                  <input
                    type="text"
                    value={form.bankAccount || ''}
                    onChange={(e) => handleField('bankAccount', e.target.value)}
                    placeholder="1234-5678-90"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1.5">Atas Nama</label>
                  <input
                    type="text"
                    value={form.bankHolder || ''}
                    onChange={(e) => handleField('bankHolder', e.target.value)}
                    placeholder="Bywazu Attire Studio"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#7A1C30] outline-hidden"
                  />
                </div>
              </div>

              {/* Preview Card */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
                    Pratinjau Info Transfer di Invoice
                  </span>
                  <p className="font-serif font-bold text-base text-stone-900 mt-0.5">
                    {form.bankName || '-'} &bull; <span className="font-mono">{form.bankAccount || '-'}</span>
                  </p>
                  <p className="text-[11px] text-stone-500">a.n. {form.bankHolder || '-'}</p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Bottom Save Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 sm:px-6 rounded-2xl border border-stone-200/80 shadow-2xs">
          <p className="text-[11px] text-stone-500">
            {hasChanges
              ? 'Ada perubahan yang belum disimpan. Klik Simpan Perubahan untuk menerapkan ke website.'
              : 'Semua pengaturan sudah tersimpan dan aktif di website.'}
          </p>
          <button
            type="submit"
            className="w-full sm:w-auto btn-glass-primary px-6 py-2.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </form>
    </div>
  );
}
