import React, { useMemo, useState } from 'react';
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
  X,
  Search,
  ChevronDown,
  ChevronRight,
  Store,
  UserCog,
  LogOut,
  Globe
} from 'lucide-react';
import { STUDIO_CONFIG } from '../../data/financialData';

const MENU_GROUPS = [
  {
    id: 'utama',
    category: 'Utama',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'notifications', label: 'Notifikasi', icon: Bell, hasUnpaidBadge: true },
    ]
  },
  {
    id: 'operasional',
    category: 'Operasional Sewa',
    items: [
      { id: 'rental-calendar', label: 'Kalender Booking', icon: CalendarCheck },
      { id: 'bookings', label: 'Data Booking', icon: ClipboardList },
      { id: 'appointment-admin', label: 'Jadwal Janji Temu', icon: CalendarDays },
      { id: 'customers', label: 'Pelanggan (CRM)', icon: Users },
    ]
  },
  {
    id: 'inventaris',
    category: 'Inventaris & Atelier',
    items: [
      { id: 'catalog-admin', label: 'Katalog Kebaya', icon: Shirt },
      { id: 'inventory', label: 'Status Inventaris', icon: Boxes },
      { id: 'maintenance', label: 'Maintenance & Laundry', icon: RefreshCw },
    ]
  },
  {
    id: 'keuangan',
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
    id: 'sistem',
    category: 'Sistem',
    items: [
      { id: 'logs', label: 'Activity Log', icon: History },
      { id: 'settings', label: 'Pengaturan', icon: Settings },
    ]
  }
];

export function AdminLayout({ activePage, setActivePage, onExitToClient, onLogoutAdmin, unpaidCount, studioConfig = STUDIO_CONFIG, children }) {
  // Sidebar open/close state (Default open on desktop)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  // Mobile drawer open/close state
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  // Menu search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Determine which group owns the current active page
  const activeGroupId = useMemo(() => {
    const found = MENU_GROUPS.find(g => g.items.some(item => item.id === activePage));
    return found ? found.id : MENU_GROUPS[0].id;
  }, [activePage]);

  // Multi-expand accordion state (multiple groups can stay open at once)
  const [openGroupIds, setOpenGroupIds] = useState(() => [activeGroupId]);
  const [trackedActiveGroup, setTrackedActiveGroup] = useState(activeGroupId);

  // Ensure the group containing activePage opens without closing other open groups
  if (trackedActiveGroup !== activeGroupId) {
    setTrackedActiveGroup(activeGroupId);
    if (!openGroupIds.includes(activeGroupId)) {
      setOpenGroupIds([...openGroupIds, activeGroupId]);
    }
  }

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
      asideBg: 'bg-[#F4EAED] border-[#E2CED4]',
      textColor: 'text-[#2D1B22]',
      mutedText: 'text-[#7A5E67]',
      brandAccent: 'text-[#7A1C30]',
      cardBg: 'bg-white/80 border-[#E2CED4]',
      cardIconBg: 'bg-[#7A1C30]/10 text-[#7A1C30]',
      searchBg: 'bg-white/85 border-[#E2CED4] text-[#2D1B22] placeholder:text-[#967C85] focus-within:border-[#7A1C30]/50 focus-within:bg-white',
      groupActiveText: 'text-[#7A1C30]',
      groupInactiveText: 'text-[#735660] hover:text-[#2D1B22]',
      groupDivider: 'border-[#E2CED4]/80',
      itemActiveBg: 'bg-[#7A1C30]/10 text-[#7A1C30]',
      itemActiveBar: 'bg-[#7A1C30]',
      itemActiveIcon: 'text-[#7A1C30]',
      itemInactive: 'text-[#3F2931] hover:text-[#7A1C30] hover:bg-white/65',
      itemInactiveIcon: 'text-[#735660] group-hover:text-[#7A1C30]',
      badgeActive: 'bg-[#7A1C30] text-white',
      badgeInactive: 'bg-white/90 text-[#7A1C30] border border-[#DEC7CE]',
      countText: 'text-[#876973]',
      footerBg: 'bg-[#EFE3E7]/80 border-[#E2CED4]',
      footerAction: 'text-[#3F2931] hover:text-[#7A1C30] hover:bg-white/70',
      footerActionIcon: 'text-[#735660] group-hover:text-[#7A1C30]',
      collapseBtn: 'text-[#6A4E57] hover:text-[#7A1C30] hover:bg-white/70',
      iconRailActive: 'bg-[#7A1C30]/12 text-[#7A1C30]',
    },
    'espresso': {
      id: 'espresso',
      label: 'Velvet Espresso',
      asideBg: 'bg-[#221B1E] border-[#382B30]',
      textColor: 'text-[#F5ECF0]',
      mutedText: 'text-[#A69299]',
      brandAccent: 'text-[#F2A2B5]',
      cardBg: 'bg-[#2B2226] border-[#3D2F35]',
      cardIconBg: 'bg-[#8F233B]/25 text-[#F2A2B5]',
      searchBg: 'bg-[#1B1517] border-[#3D2F35] text-[#F5ECF0] placeholder:text-[#846F77] focus-within:border-[#F2A2B5]/50',
      groupActiveText: 'text-[#F2A2B5]',
      groupInactiveText: 'text-[#9D8890] hover:text-[#F5ECF0]',
      groupDivider: 'border-[#382B30]',
      itemActiveBg: 'bg-[#8F233B]/25 text-[#FFE0E8]',
      itemActiveBar: 'bg-[#F2A2B5]',
      itemActiveIcon: 'text-[#F2A2B5]',
      itemInactive: 'text-[#D6C6CC] hover:text-white hover:bg-white/8',
      itemInactiveIcon: 'text-[#A28D95] group-hover:text-[#F2A2B5]',
      badgeActive: 'bg-[#F2A2B5] text-[#221B1E]',
      badgeInactive: 'bg-[#8F233B] text-white',
      countText: 'text-[#8F7A82]',
      footerBg: 'bg-[#1B1518] border-[#382B30]',
      footerAction: 'text-[#D6C6CC] hover:text-white hover:bg-white/8',
      footerActionIcon: 'text-[#A28D95] group-hover:text-[#F2A2B5]',
      collapseBtn: 'text-[#B8A4AB] hover:text-white hover:bg-white/10',
      iconRailActive: 'bg-[#8F233B]/30 text-[#F2A2B5]',
    },
    'cashmere': {
      id: 'cashmere',
      label: 'Warm Cashmere',
      asideBg: 'bg-[#F4EDE6] border-[#E0D1C4]',
      textColor: 'text-[#2C231C]',
      mutedText: 'text-[#7F6D60]',
      brandAccent: 'text-[#7A1C30]',
      cardBg: 'bg-white/80 border-[#E0D1C4]',
      cardIconBg: 'bg-[#7A1C30]/10 text-[#7A1C30]',
      searchBg: 'bg-white/85 border-[#E0D1C4] text-[#2C231C] placeholder:text-[#968376] focus-within:border-[#7A1C30]/50 focus-within:bg-white',
      groupActiveText: 'text-[#7A1C30]',
      groupInactiveText: 'text-[#766457] hover:text-[#2C231C]',
      groupDivider: 'border-[#E0D1C4]/80',
      itemActiveBg: 'bg-[#7A1C30]/10 text-[#7A1C30]',
      itemActiveBar: 'bg-[#7A1C30]',
      itemActiveIcon: 'text-[#7A1C30]',
      itemInactive: 'text-[#42352C] hover:text-[#7A1C30] hover:bg-white/65',
      itemInactiveIcon: 'text-[#766457] group-hover:text-[#7A1C30]',
      badgeActive: 'bg-[#7A1C30] text-white',
      badgeInactive: 'bg-white/90 text-[#7A1C30] border border-[#DAC9BC]',
      countText: 'text-[#8C7A6E]',
      footerBg: 'bg-[#EDE4DB]/80 border-[#E0D1C4]',
      footerAction: 'text-[#42352C] hover:text-[#7A1C30] hover:bg-white/70',
      footerActionIcon: 'text-[#766457] group-hover:text-[#7A1C30]',
      collapseBtn: 'text-[#6E5C50] hover:text-[#7A1C30] hover:bg-white/70',
      iconRailActive: 'bg-[#7A1C30]/12 text-[#7A1C30]',
    }
  };

  const currentTheme = themes[sidebarTheme] || themes['dusty-rose'];

  // Attach dynamic badge counts and apply search filter
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const menuGroups = useMemo(() => {
    return MENU_GROUPS.map(group => ({
      ...group,
      items: group.items.map(item => ({
        ...item,
        badge: item.hasUnpaidBadge ? unpaidCount : 0
      }))
    }));
  }, [unpaidCount]);

  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) return menuGroups;
    return menuGroups
      .map(group => {
        const groupMatches = group.category.toLowerCase().includes(normalizedQuery);
        const matchingItems = groupMatches
          ? group.items
          : group.items.filter(item => item.label.toLowerCase().includes(normalizedQuery));
        return { ...group, items: matchingItems };
      })
      .filter(group => group.items.length > 0);
  }, [menuGroups, normalizedQuery]);

  const allItems = menuGroups.flatMap(g => g.items);
  const currentItem = allItems.find(m => m.id === activePage) || allItems[0];

  const handleToggleGroup = (groupId) => {
    setOpenGroupIds(prev =>
      prev.includes(groupId) ? prev.filter(id => id !== groupId) : [...prev, groupId]
    );
  };

  const renderSidebarInner = (isExpanded, isMobile = false) => (
    <>
      {/* Top Brand Logo + Identity Card + Search Box (Fixed Top Area) */}
      <div className={`flex-shrink-0 select-none ${isExpanded ? 'px-3.5 pt-3.5 pb-2.5 space-y-3' : 'py-3.5 px-2'}`}>
        {isExpanded ? (
          <>
            {/* Brand Logo Header Row */}
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/images/logo_bywazu.png"
                  alt="FlashKeyBaya Logo"
                  className="w-9 h-9 rounded-full object-cover ring-1 ring-black/10 shadow-2xs flex-shrink-0 bg-[#F4F0EB]"
                />
                <div className="min-w-0">
                  <span className={`font-serif text-[17px] font-bold tracking-wide ${currentTheme.textColor} truncate block leading-none`}>
                    {studioConfig.name}
                  </span>
                  <span className={`text-[9.5px] font-semibold tracking-wider uppercase ${currentTheme.brandAccent} block mt-1 truncate`}>
                    Atelier Management System
                  </span>
                </div>
              </div>

              {!isMobile ? (
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  title="Perkecil sidebar"
                  aria-label="Perkecil sidebar"
                  className={`p-1.5 rounded-lg flex-shrink-0 transition-colors cursor-pointer ${currentTheme.collapseBtn}`}
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className={`p-1.5 rounded-lg cursor-pointer ${currentTheme.collapseBtn}`}
                  title="Tutup Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Workspace / Identity Card */}
            <div className={`rounded-xl border p-2.5 flex items-center gap-3 transition-colors ${currentTheme.cardBg}`}>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${currentTheme.cardIconBg}`}>
                <Store className="w-[18px] h-[18px]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-[13px] font-bold leading-tight truncate ${currentTheme.textColor}`}>
                  Studio {studioConfig.city?.split(',')[0] || 'Mojokerto'}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                  <p className={`text-[11px] font-medium truncate ${currentTheme.mutedText}`}>
                    Admin Studio &bull; Online
                  </p>
                </div>
              </div>
            </div>

            {/* Search Menu Input */}
            <div className={`relative flex items-center rounded-xl border transition-colors ${currentTheme.searchBg}`}>
              <Search className={`w-4 h-4 ml-3 flex-shrink-0 ${currentTheme.mutedText}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari menu..."
                aria-label="Cari menu"
                className="w-full bg-transparent px-2.5 py-2 text-[12.5px] font-medium outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className={`mr-2 p-0.5 rounded-md cursor-pointer ${currentTheme.mutedText} hover:opacity-80`}
                  title="Hapus pencarian"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center py-0.5">
            <button
              onClick={() => !isMobile && setIsSidebarOpen(true)}
              title="Lebarkan sidebar"
              aria-label="Lebarkan sidebar"
              className="group relative w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
            >
              <img
                src="/images/logo_bywazu.png"
                alt="FlashKeyBaya Logo"
                className="w-10 h-10 rounded-full object-cover ring-1 ring-black/10 shadow-2xs bg-[#F4F0EB] transition-opacity duration-200 group-hover:opacity-0"
              />
              <span
                className={`absolute inset-0 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${currentTheme.collapseBtn}`}
              >
                <PanelLeftOpen className="w-4 h-4" />
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Collapsible Accordion Navigation — Scrollable Middle Area */}
      <nav className={`flex-1 min-h-0 overflow-y-auto ${isExpanded ? 'px-3.5 pb-3' : 'px-2 py-2 space-y-1.5'}`}>
        {isExpanded ? (
          filteredGroups.length > 0 ? (
            <div className="divide-y divide-transparent">
              {filteredGroups.map((group, idx) => {
                const isGroupOpen = normalizedQuery ? true : openGroupIds.includes(group.id);
                const hasActiveItem = group.items.some(item => item.id === activePage);

                return (
                  <div
                    key={group.id}
                    className={`${idx > 0 ? `border-t ${currentTheme.groupDivider}` : ''} py-2`}
                  >
                    {/* Accordion Category Trigger */}
                    <button
                      type="button"
                      onClick={() => handleToggleGroup(group.id)}
                      aria-expanded={isGroupOpen}
                      className={`w-full flex items-center justify-between px-1.5 py-1.5 rounded-lg transition-colors cursor-pointer select-none ${
                        isGroupOpen || hasActiveItem
                          ? currentTheme.groupActiveText
                          : currentTheme.groupInactiveText
                      }`}
                    >
                      <span className="text-[11px] font-bold tracking-[0.06em] uppercase truncate">
                        {group.category}
                      </span>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`text-[11px] font-semibold tabular-nums ${currentTheme.countText}`}>
                          {group.items.length}
                        </span>
                        {isGroupOpen ? (
                          <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 opacity-70" />
                        )}
                      </div>
                    </button>

                    {/* Group Menu Items */}
                    {isGroupOpen && (
                      <div className="mt-1 space-y-0.5">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = activePage === item.id;

                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setActivePage(item.id);
                                if (isMobile) setIsMobileDrawerOpen(false);
                              }}
                              className={`w-full relative overflow-hidden flex items-center justify-between pl-3.5 pr-3 py-2.5 rounded-xl text-[13px] transition-all cursor-pointer group ${
                                isActive
                                  ? `${currentTheme.itemActiveBg} font-bold`
                                  : `${currentTheme.itemInactive} font-semibold`
                              }`}
                            >
                              {/* Left Vertical Accent Bar for Active Item */}
                              {isActive && (
                                <span
                                  aria-hidden="true"
                                  className={`absolute left-0 inset-y-0 w-[3.5px] ${currentTheme.itemActiveBar}`}
                                />
                              )}

                              <div className="flex items-center gap-3 min-w-0">
                                <Icon
                                  className={`w-[17px] h-[17px] flex-shrink-0 transition-colors ${
                                    isActive ? currentTheme.itemActiveIcon : currentTheme.itemInactiveIcon
                                  }`}
                                />
                                <span className="truncate">{item.label}</span>
                              </div>

                              {item.badge > 0 && (
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-bold rounded-full flex-shrink-0 tabular-nums ${
                                    isActive ? currentTheme.badgeActive : currentTheme.badgeInactive
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 px-3 text-center">
              <p className={`text-xs font-semibold ${currentTheme.mutedText}`}>
                Menu &ldquo;{searchQuery}&rdquo; tidak ditemukan
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className={`mt-2 text-[11px] font-bold underline cursor-pointer ${currentTheme.brandAccent}`}
              >
                Tampilkan semua menu
              </button>
            </div>
          )
        ) : (
          /* Collapsed Icon Rail Mode */
          menuGroups.map((group, idx) => (
            <div
              key={group.id}
              className={`space-y-1 ${idx > 0 ? `pt-2 border-t ${currentTheme.groupDivider}` : ''}`}
            >
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePage(item.id)}
                    title={`${group.category} — ${item.label}`}
                    className={`w-full relative overflow-hidden flex items-center justify-center p-2.5 rounded-xl transition-all cursor-pointer group ${
                      isActive ? currentTheme.iconRailActive : currentTheme.itemInactive
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 inset-y-1.5 w-[3px] rounded-r-full ${currentTheme.itemActiveBar}`}
                      />
                    )}
                    <Icon
                      className={`w-[18px] h-[18px] ${
                        isActive ? currentTheme.itemActiveIcon : currentTheme.itemInactiveIcon
                      }`}
                    />
                    {item.badge > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#7A1C30] ring-2 ring-white" />
                    )}
                  </button>
                );
              })}
            </div>
          ))
        )}
      </nav>

      {/* Fixed Bottom Footer (Clean Action Rows + Theme Switcher) */}
      <div className={`flex-shrink-0 border-t ${currentTheme.footerBg} ${isExpanded ? 'px-3.5 py-2.5 space-y-1' : 'p-2 flex flex-col items-center gap-1.5'}`}>
        {isExpanded ? (
          <>
            {/* Compact Theme Swatch Bar */}
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className={`text-[11px] font-semibold ${currentTheme.mutedText}`}>Tema Tampilan</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectTheme('dusty-rose')}
                  title="Dusty Rose Silk (Lembut & Anggun)"
                  className={`w-4 h-4 rounded-full bg-[#EDE1E4] border-2 transition-transform cursor-pointer ${
                    sidebarTheme === 'dusty-rose' ? 'border-[#7A1C30] scale-120 shadow-xs' : 'border-stone-400/60'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => handleSelectTheme('espresso')}
                  title="Velvet Espresso (Dark Mode Mewah)"
                  className={`w-4 h-4 rounded-full bg-[#221B1E] border-2 transition-transform cursor-pointer ${
                    sidebarTheme === 'espresso' ? 'border-[#F2A2B5] scale-120 shadow-xs' : 'border-stone-400/60'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => handleSelectTheme('cashmere')}
                  title="Warm Cashmere (Hangat Natural)"
                  className={`w-4 h-4 rounded-full bg-[#EFE7E0] border-2 transition-transform cursor-pointer ${
                    sidebarTheme === 'cashmere' ? 'border-[#7A1C30] scale-120 shadow-xs' : 'border-stone-400/60'
                  }`}
                />
              </div>
            </div>

            {/* Footer Action 1: Profil & Pengaturan */}
            <button
              type="button"
              onClick={() => {
                setActivePage('settings');
                if (isMobile) setIsMobileDrawerOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer group ${
                activePage === 'settings' ? currentTheme.itemActiveBg : currentTheme.footerAction
              }`}
            >
              <UserCog className={`w-[17px] h-[17px] flex-shrink-0 ${activePage === 'settings' ? currentTheme.itemActiveIcon : currentTheme.footerActionIcon}`} />
              <span className="truncate">Profil & Pengaturan</span>
            </button>

            {/* Footer Action 2: Lihat Website Publik */}
            <button
              type="button"
              onClick={() => {
                onExitToClient();
                if (isMobile) setIsMobileDrawerOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer group ${currentTheme.footerAction}`}
            >
              <Globe className={`w-[17px] h-[17px] flex-shrink-0 ${currentTheme.footerActionIcon}`} />
              <span className="truncate">Lihat Web Publik</span>
            </button>

            {/* Footer Action 3: Logout Admin */}
            {onLogoutAdmin && (
              <button
                type="button"
                onClick={() => {
                  onLogoutAdmin();
                  if (isMobile) setIsMobileDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer group ${currentTheme.footerAction}`}
              >
                <LogOut className={`w-[17px] h-[17px] flex-shrink-0 ${currentTheme.footerActionIcon}`} />
                <span className="truncate">Logout Admin</span>
              </button>
            )}
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setActivePage('settings')}
              title="Profil & Pengaturan"
              className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
                activePage === 'settings' ? currentTheme.iconRailActive : currentTheme.footerAction
              }`}
            >
              <UserCog className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onExitToClient}
              title="Lihat Web Publik"
              className={`p-2.5 rounded-xl transition-colors cursor-pointer ${currentTheme.footerAction}`}
            >
              <Globe className="w-[18px] h-[18px]" />
            </button>
            {onLogoutAdmin && (
              <button
                type="button"
                onClick={onLogoutAdmin}
                title="Logout Admin"
                className={`p-2.5 rounded-xl transition-colors cursor-pointer ${currentTheme.footerAction}`}
              >
                <LogOut className="w-[18px] h-[18px]" />
              </button>
            )}
          </>
        )}
      </div>
    </>
  );

  return (
    <div
      data-admin-theme={sidebarTheme}
      className="admin-themed-root min-h-screen lg:h-screen lg:overflow-hidden flex transition-colors duration-300"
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

      {/* Desktop Fixed-Height Sidebar (stays locked while main content scrolls) */}
      <aside 
        className={`${
          isSidebarOpen ? 'w-[272px]' : 'w-16'
        } ${currentTheme.asideBg} ${currentTheme.textColor} hidden lg:flex flex-col flex-shrink-0 shadow-xs border-r h-screen overflow-hidden transition-all duration-300 z-30`}
      >
        {renderSidebarInner(isSidebarOpen, false)}
      </aside>

      {/* Main Content Area (independent vertical scroll on desktop) */}
      <main className="flex-1 flex flex-col min-w-0 lg:h-screen lg:overflow-y-auto transition-all duration-300">
        
        {/* Mobile-Only Minimal Top Bar (Hidden on Desktop for a Clean Workspace) */}
        <header className="h-14 bg-white/95 backdrop-blur-md border-b border-stone-200/70 px-3.5 flex lg:hidden items-center justify-between gap-2 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setIsMobileDrawerOpen(true)}
              className="p-2 -ml-1.5 rounded-xl text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer flex-shrink-0"
              title="Buka Menu"
              aria-label="Buka Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-serif font-bold text-stone-900 text-base truncate">
              {currentItem.label}
            </span>
          </div>
          <button
            onClick={onExitToClient}
            className="text-xs font-semibold text-[#7A1C30] flex items-center gap-1 cursor-pointer flex-shrink-0 px-2.5 py-1.5 rounded-full bg-rose-50/80 border border-rose-200/70"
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
