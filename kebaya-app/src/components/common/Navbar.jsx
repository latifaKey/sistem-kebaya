import React, { useState } from 'react';
import { ShieldCheck, Menu, X } from 'lucide-react';
import { STUDIO_CONFIG } from '../../data/financialData';

export function Navbar({
  activeTab,
  activeSection,
  onNavigateHomeSection,
  onOpenCatalogPage,
  currentMode,
  setCurrentMode,
  studioConfig = STUDIO_CONFIG
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'keunggulan', label: 'Keunggulan', kind: 'section', sectionId: 'keunggulan-section' },
    { id: 'cara-sewa', label: 'Cara Sewa', kind: 'section', sectionId: 'cara-sewa-section' },
    { id: 'catalog', label: 'Koleksi', kind: 'page' }
  ];

  const handleNavClick = (item) => {
    if (item.kind === 'page') {
      onOpenCatalogPage();
    } else {
      onNavigateHomeSection(item.sectionId, item.id);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2">

          {/* Brand Logo & Name (Left) */}
          <div
            onClick={() => {
              if (currentMode !== 'client') setCurrentMode('client');
              onNavigateHomeSection(null, 'hero');
            }}
            className="cursor-pointer group flex items-center gap-2.5 sm:gap-3.5 select-none min-w-0"
          >
            <div className="relative flex-shrink-0">
              <img
                src="/images/logo_bywazu.png"
                alt="FlashKeyBaya"
                className="w-9 h-9 sm:w-12 sm:h-12 rounded-full object-cover ring-1 ring-stone-200/80 shadow-xs group-hover:scale-105 transition-transform bg-[#F4F0EB]"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-serif text-xl sm:text-[26px] font-semibold tracking-wider text-stone-900 group-hover:text-[#7A1C30] transition-colors leading-none truncate">
                {studioConfig.name}
              </span>
              <span className="hidden sm:block text-[9px] tracking-[0.22em] uppercase text-stone-400 font-sans font-medium mt-1 truncate">
                {studioConfig.tagline}
              </span>
            </div>
          </div>

          {/* Center Navigation - Clean Minimal Typography Links */}
          {currentMode === 'client' && (
            <nav className="hidden lg:flex items-center gap-9">
              {navItems.map((item) => {
                const isActive =
                  item.kind === 'page'
                    ? activeTab === 'catalog'
                    : activeTab === 'home' && activeSection === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className={`relative py-2 text-sm tracking-wide transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[#7A1C30] font-semibold'
                        : 'text-stone-700 hover:text-[#7A1C30] font-medium'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#7A1C30]" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right Area - Studio Admin Switch */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={() => setCurrentMode('admin')}
              className="btn-glass px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-semibold text-stone-700 hover:text-[#7A1C30] flex items-center gap-1.5 border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all cursor-pointer group whitespace-nowrap"
              title="Beralih ke Dashboard Web Admin Studio"
            >
              <ShieldCheck className="w-4 h-4 text-[#7A1C30] group-hover:scale-110 transition-transform flex-shrink-0" />
              <span><span className="hidden sm:inline">Studio </span>Admin</span>
            </button>

            {/* Mobile Hamburger Toggle */}
            {currentMode === 'client' && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-full text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && currentMode === 'client' && (
        <div className="lg:hidden border-t border-stone-200 bg-white/95 backdrop-blur-xl px-4 py-3 space-y-1 animate-fadeIn">
          <button
            type="button"
            onClick={() => {
              onNavigateHomeSection(null, 'hero');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'home' && activeSection === 'hero'
                ? 'bg-[#FAF0F3] text-[#7A1C30] font-semibold border border-[#E5C3CE]'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            Beranda
          </button>

          {navItems.map((item) => {
            const isActive =
              item.kind === 'page'
                ? activeTab === 'catalog'
                : activeTab === 'home' && activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#FAF0F3] text-[#7A1C30] font-semibold border border-[#E5C3CE]'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={() => {
                setCurrentMode('admin');
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-[#7A1C30]/30 text-[#7A1C30] bg-rose-50/80 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#7A1C30]" />
              <span>Buka Dashboard Studio Admin</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
