import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

// Custom styled status dropdown rendered via portal (never clipped by table overflow)
export function StatusDropdown({
  value,
  options,
  onChange,
  fullWidth = false,
  compact = false,
  ariaLabel = 'Ubah status'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 190, openUp: false });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const selected = options.find((opt) => opt.value === value) || options[0];

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const estimatedHeight = options.length * 36 + 16;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const width = Math.max(rect.width, 196);
    const maxLeft = window.innerWidth - width - 12;
    const left = Math.max(12, Math.min(rect.left + rect.width / 2 - width / 2, maxLeft));

    setMenuPos({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left,
      width,
      openUp
    });
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    if (!isOpen) {
      updatePosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutside = (e) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target) &&
        menuRef.current &&
        !menuRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const handleScrollOrResize = () => setIsOpen(false);

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen]);

  // Detect active dark theme from root container so portal matches Velvet Espresso cleanly
  const isDarkTheme =
    typeof document !== 'undefined' &&
    Boolean(document.querySelector('.admin-themed-root[data-admin-theme="espresso"]'));

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={`${fullWidth ? 'w-full flex justify-between' : 'inline-flex justify-center'} items-center gap-1.5 ${
          compact ? 'px-2.5 py-1 text-[10.5px]' : 'px-3.5 py-2 text-[11.5px]'
        } rounded-xl font-bold border transition-all cursor-pointer select-none ${selected.pill}`}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${selected.dot}`} />
          <span className="truncate">{compact && selected.shortLabel ? selected.shortLabel : selected.label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 flex-shrink-0 opacity-75 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{
              position: 'fixed',
              top: menuPos.top,
              left: menuPos.left,
              width: menuPos.width,
              transform: menuPos.openUp ? 'translateY(-100%)' : undefined,
              zIndex: 9999
            }}
            className={`rounded-2xl border p-1.5 shadow-xl animate-fadeIn ${
              isDarkTheme
                ? 'bg-[#241D20] border-[#3E3036] text-[#F5ECF0]'
                : 'bg-white border-stone-200/90 text-stone-800'
            }`}
          >
            <div className="space-y-0.5">
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-[11.5px] font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? isDarkTheme
                          ? 'bg-[#362930] text-[#F5ECF0]'
                          : opt.activeRow || 'bg-stone-100 text-stone-800'
                        : isDarkTheme
                        ? 'text-[#D6C7CD] hover:bg-[#2F2529]'
                        : 'text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${opt.dot}`} />
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 flex-shrink-0 opacity-85" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
