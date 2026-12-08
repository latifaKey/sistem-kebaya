import React, { useState } from 'react';
import {
  LayoutDashboard,
  Bell,
  Shirt,
  CalendarDays,
  Boxes,
  RefreshCw,
  CalendarCheck,
  ClipboardList,
  Users,
  Receipt,
  FileText,
  CreditCard,
  TrendingDown,
  LineChart,
  FileSpreadsheet,
  History,
  Settings,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X
} from 'lucide-react';
import { STUDIO_CONFIG } from '../../data/financialData';

export function AdminLayout({ activePage, setActivePage, onExitToClient, unpaidCount, studioConfig = STUDIO_CONFIG, children }) {
  // Sidebar open/close state (Default open on desktop)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  // Mobile drawer open/close state
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Curated Luxury Color Themes for Full Admin Area (persisted in localStorage)
  const [sidebarTheme, setSidebarTheme] = useState(() => {
    try {
      return localStorage.getItem('bywazu_admin_theme') || 'dusty-rose';
    } catch {
      return 'dusty-rose';
    }
  });

  const handleSelectTheme = (themeId) => {
    setSidebarTheme(themeId);
    try {
      localStorage.setItem('bywazu_admin_theme', themeId);
    } catch {
      // ignore storage errors
    }
  };

  const themes = {
    'dusty-rose': {
      id: 'dusty-rose',
      label: 'Dusty Rose Silk',
      asideBg: 'bg-[#EDE1E4] border-[#DEC5CC]',
      headerBg: 'bg-[#E5D5D9] border-[#D8C2C7]',
      textColor: 'text-[#2D1B22]',
      inactiveText: 'text-[#5C414A] hover:text-[#7A1C30] hover:bg-white/60',
      activeBtn: 'bg-[#7A1C30] text-white shadow-xs',
      categoryColor: 'text-[#876570]',
      dividerColor: 'bg-[#D9C4C9]',
      badgeActive: 'bg-white/20 text-white',
      badgeInactive: 'bg-white/90 text-[#7A1C30] border border-[#D9C4C9]',
      bottomBg: 'bg-[#E3D2D6] border-[#D5BFC5]',
      dotBg: 'bg-[#EDE1E4]'
    },
    'espresso': {
      id: 'espresso',
      label: 'Velvet Espresso',
      asideBg: 'bg-[#221B1E] border-[#382B30]',
      headerBg: 'bg-[#1C1618] border-[#382B30]',
      textColor: 'text-[#F5ECF0]',
      inactiveText: 'text-[#B8A4AB] hover:text-white hover:bg-white/10',
      activeBtn: 'bg-[#8F233B] text-white shadow-xs',
      categoryColor: 'text-[#947E85]',
      dividerColor: 'bg-[#382B30]',
      badgeActive: 'bg-white/20 text-white',
      badgeInactive: 'bg-[#8F233B] text-white',
      bottomBg: 'bg-[#1A1416] border-[#382B30]',
      dotBg: 'bg-[#221B1E]'
    },
    'cashmere': {
      id: 'cashmere',
      label: 'Warm Cashmere',
      asideBg: 'bg-[#EFE7E0] border-[#DECFC4]',
      headerBg: 'bg-[#E6DCD3] border-[#D6C7BB]',
      textColor: 'text-[#2C231C]',
      inactiveText: 'text-[#5C4E43] hover:text-[#7A1C30] hover:bg-white/60',
      activeBtn: 'bg-[#7A1C30] text-white shadow-xs',
      categoryColor: 'text-[#8C7A6E]',
      dividerColor: 'bg-[#DAC9BC]',
      badgeActive: 'bg-white/20 text-white',
      badgeInactive: 'bg-white/90 text-[#7A1C30] border border-[#DAC9BC]',
      bottomBg: 'bg-[#E4D9CE] border-[#D4C3B5]',
      dotBg: 'bg-[#EFE7E0]'
    }
  };

  const currentTheme = themes[sidebarTheme] || themes['dusty-rose'];

  // Grouped Navigation matching the exact user-approved design from Image 1
  const menuGroups = [
    {
      category: 'Utama',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'notifications', label: 'Notifikasi', icon: Bell, badge: unpaidCount },
      ]
    },
    {
      category: 'Operasional Sewa',
      items: [
        { id: 'rental-calendar', label: 'Kalender Booking', icon: CalendarCheck },
        { id: 'bookings', label: 'Data Booking', icon: ClipboardList },
        { id: 'appointment-admin', label: 'Jadwal Janji Temu', icon: CalendarDays },
        { id: 'customers', label: 'Pelanggan (CRM)', icon: Users },
      ]
    },
    {
      category: 'Inventaris & Atelier',
      items: [
        { id: 'catalog-admin', label: 'Katalog Kebaya', icon: Shirt },
        { id: 'inventory', label: 'Status Inventaris', icon: Boxes },
        { id: 'maintenance', label: 'Maintenance & Laundry', icon: RefreshCw },
      ]
    },
    {
      category: 'Keuangan & Laporan',
      items: [
        { id: 'transactions', label: 'Transaksi', icon: Receipt },
        { id: 'invoices', label: 'Invoice Generator', icon: FileText },
        { id: 'payments', label: 'Pembayaran', icon: CreditCard },
        { id: 'expenses', label: 'Pengeluaran', icon: TrendingDown },
        { id: 'bep-analysis', label: 'Analisis BEP & ROI', icon: LineChart },
        { id: 'reports', label: 'Laporan', icon: FileSpreadsheet },
      ]
    },
    {
      category: 'Sistem',
      items: [
        { id: 'logs', label: 'Activity Log', icon: History },
        { id: 'settings', label: 'Pengaturan', icon: Settings },
      ]
    }
  ];

  const allItems = menuGroups.flatMap(g => g.items);
  const currentItem = allItems.find(m => m.id === activePage) || allItems[0];

  const renderSidebarInner = (isExpanded, isMobile = false) => (
    <>
      {/* Studio Brand Header — Fixed at Top (Does Not Scroll Away) */}
      <div
        className={`flex-shrink-0 border-b ${currentTheme.headerBg} select-none ${
          isExpanded ? 'p-4' : 'py-3.5 px-2'
        }`}
      >
        {isExpanded ? (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 overflow-hidden min-w-0">
              <img
                src="/images/logo_bywazu.png"
                alt="Bywazu Logo"
                className="w-10 h-10 rounded-full object-cover ring-1 ring-stone-200/80 shadow-2xs flex-shrink-0 bg-[#F4F0EB]"
              />
              <div className="min-w-0 flex-1">
                <span className={`font-serif text-lg font-bold tracking-wider ${currentTheme.textColor} truncate block leading-tight`}>
                  {studioConfig.name}
                </span>
                <p className="text-[9px] tracking-widest uppercase text-[#7A1C30] font-bold truncate mt-0.5">
                  Studio Management &bull; {studioConfig.city?.split(',')[0] || 'Mojokerto'}
                </p>
              </div>
            </div>

            {!isMobile ? (
              <button
                onClick={() => setIsSidebarOpen(false)}
                title="Tutup sidebar"
                aria-label="Tutup sidebar"
                className={`p-2 rounded-full flex-shrink-0 transition-colors cursor-pointer ${
                  sidebarTheme === 'espresso'
                    ? 'text-[#B8A4AB] hover:text-white hover:bg-white/10'
                    : 'text-[#5C414A] hover:text-[#7A1C30] hover:bg-black/5'
                }`}
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-1.5 rounded-full text-stone-600 hover:text-stone-900 hover:bg-black/5 cursor-pointer"
                title="Tutup Menu"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center py-0.5">
            <button
              onClick={() => !isMobile && setIsSidebarOpen(true)}
              title="Buka sidebar"
              aria-label="Buka sidebar"
              className="group relative w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
            >
              <img
                src="/images/logo_bywazu.png"
                alt="Bywazu Logo"
                className="w-10 h-10 rounded-full object-cover ring-1 ring-stone-200/80 shadow-2xs bg-[#F4F0EB] transition-opacity duration-200 group-hover:opacity-0"
              />
              <span
                className={`absolute inset-0 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                  sidebarTheme === 'espresso'
                    ? 'bg-white/10 text-white'
                    : 'bg-black/5 text-[#7A1C30]'
                }`}
              >
                <PanelLeftOpen className="w-4 h-4" />
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Navigation Links Grouped by Business Function — Scrollable Middle Area */}
      <nav className={`flex-1 min-h-0 overflow-y-auto p-2.5 ${isExpanded ? 'space-y-3' : 'space-y-2'}`}>
          {menuGroups.map((group) => (
            <div key={group.category} className="space-y-0.5">
              
              {/* Category Header */}
              {isExpanded ? (
                <div className="px-3 pt-1.5 pb-1 flex items-center gap-2 select-none">
                  <span className={`text-[9px] font-bold tracking-[0.2em] uppercase ${currentTheme.categoryColor}`}>
                    {group.category}
                  </span>
                  <div className={`h-px flex-1 ${currentTheme.dividerColor}`} />
                </div>
              ) : (
                <div className="py-1 px-0.5 flex flex-col items-center select-none">
                  <span className={`text-[8px] font-bold ${currentTheme.categoryColor} uppercase truncate px-0.5 text-center block tracking-tight`}>
                    {group.category.slice(0, 4)}
                  </span>
                  <div className={`w-5 h-px ${currentTheme.dividerColor} mt-0.5`} />
                </div>
              )}

              {/* Group Items */}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActivePage(item.id);
                      if (isMobile) setIsMobileDrawerOpen(false);
                    }}
                    title={!isExpanded ? item.label : undefined}
                    className={`w-full flex items-center ${
                      isExpanded ? 'justify-between px-3.5 py-2.5' : 'justify-center p-2.5'
                    } rounded-xl text-xs font-medium transition-all relative cursor-pointer group ${
                      isActive
                        ? currentTheme.activeBtn
                        : currentTheme.inactiveText
                    }`}
                  >
                    <div className={`flex items-center ${isExpanded ? 'gap-2.5 min-w-0' : 'justify-center'}`}>
                      <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'opacity-70 group-hover:opacity-100'}`} />
                      {isExpanded && <span className="truncate">{item.label}</span>}
                    </div>

                    {/* Notification Badges (Expanded) */}
                    {isExpanded && item.badge > 0 && (
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full flex-shrink-0 ${
                        isActive ? currentTheme.badgeActive : currentTheme.badgeInactive
                      }`}>
                        {item.badge}
                      </span>
                    )}

                    {/* Collapsed dot badge (Icon Rail) */}
                    {!isExpanded && item.badge > 0 && (
                      <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#7A1C30] ring-2 ring-white" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
      </nav>

      {/* User Profile & Return to Public Website (Fixed Bottom) */}
      <div className={`flex-shrink-0 p-3.5 border-t ${currentTheme.bottomBg} ${isExpanded ? '' : 'flex flex-col items-center'}`}>
        {isExpanded ? (
          <>
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className={`text-xs font-bold ${currentTheme.textColor}`}>Admin / Owner</p>
                <p className="text-[10px] opacity-75 font-medium">Studio Mojokerto</p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" title="Sistem Aktif & Terhubung" />
                <span className="text-[10px] font-semibold text-emerald-600">Online</span>
              </div>
            </div>

            {/* Palette Color Switcher: 3 curated luxury options */}
            <div className="flex items-center justify-between py-2 border-t border-black/10 my-1.5">
              <span className="text-[10px] font-semibold opacity-70">Warna Tema:</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleSelectTheme('dusty-rose')}
                  title="Dusty Rose Silk (Lembut & Anggun)"
                  className={`w-4 h-4 rounded-full bg-[#EDE1E4] border-2 transition-transform cursor-pointer ${
                    sidebarTheme === 'dusty-rose' ? 'border-[#7A1C30] scale-125 shadow-xs' : 'border-stone-400/60'
                  }`}
                />
                <button
                  onClick={() => handleSelectTheme('espresso')}
                  title="Velvet Espresso (Dark Mode Mewah)"
                  className={`w-4 h-4 rounded-full bg-[#221B1E] border-2 transition-transform cursor-pointer ${
                    sidebarTheme === 'espresso' ? 'border-[#F09BB0] scale-125 shadow-xs' : 'border-stone-400/60'
                  }`}
                />
                <button
                  onClick={() => handleSelectTheme('cashmere')}
                  title="Warm Cashmere (Hangat Natural)"
                  className={`w-4 h-4 rounded-full bg-[#EFE7E0] border-2 transition-transform cursor-pointer ${
                    sidebarTheme === 'cashmere' ? 'border-[#7A1C30] scale-125 shadow-xs' : 'border-stone-400/60'
                  }`}
                />
              </div>
            </div>

            <button
              onClick={() => {
                onExitToClient();
                if (isMobile) setIsMobileDrawerOpen(false);
              }}
              className="w-full mt-1 py-2 px-3 rounded-xl bg-white/90 hover:bg-white text-stone-700 hover:text-[#7A1C30] border border-stone-200/80 text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-2xs cursor-pointer group"
            >
              <ExternalLink className="w-3.5 h-3.5 text-stone-500 group-hover:text-[#7A1C30]" />
              <span>Lihat Website Publik</span>
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 py-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white shadow-xs mb-1" title="Sistem Aktif & Terhubung" />
            <button
              onClick={() => {
                onExitToClient();
                if (isMobile) setIsMobileDrawerOpen(false);
              }}
              title="Lihat Website Publik"
              className="p-2 rounded-xl bg-white/90 hover:bg-white text-stone-700 hover:text-[#7A1C30] transition-colors cursor-pointer shadow-2xs"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div
      data-admin-theme={sidebarTheme}
      className="admin-themed-root min-h-screen flex transition-colors duration-300"
    >
      
      {/* Mobile Drawer Overlay Backdrop */}
      {isMobileDrawerOpen && (
        <div 
          onClick={() => setIsMobileDrawerOpen(false)}
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-40 lg:hidden animate-fadeIn"
        />
      )}

      {/* Mobile Off-Canvas Drawer */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-72 ${currentTheme.asideBg} ${currentTheme.textColor} flex lg:hidden flex-col shadow-2xl border-r overflow-hidden transition-transform duration-300 ease-in-out ${
          isMobileDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarInner(true, true)}
      </aside>

      {/* Desktop Sticky Collapsible Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? 'w-64' : 'w-16'
        } ${currentTheme.asideBg} ${currentTheme.textColor} hidden lg:flex flex-col flex-shrink-0 shadow-sm border-r sticky top-0 h-screen overflow-hidden transition-all duration-300 z-30`}
      >
        {renderSidebarInner(isSidebarOpen, false)}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto transition-all duration-300">
        
        {/* Mobile-Only Minimal Top Bar (Hidden on Desktop for a Clean Workspace) */}
        <header className="h-14 bg-white/95 backdrop-blur-md border-b border-stone-200/70 px-4 flex lg:hidden items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsMobileDrawerOpen(true)}
              className="p-2 -ml-2 rounded-xl text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              title="Buka Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-serif font-bold text-stone-900 text-sm truncate">
              {currentItem.label}
            </span>
          </div>
          <button
            onClick={onExitToClient}
            className="text-xs font-medium text-[#7A1C30] flex items-center gap-1 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Web Publik</span>
          </button>
        </header>

        {/* Page Content */}
        <div className="flex-1">
          {children}
        </div>

      </main>

    </div>
  );
}
