import { motion } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { ZONE_COLORS, ZONE_LABELS, ZONE_ORDER, type ZoneId } from '@/data/projects';
import type { Lang } from '@/hooks/useLanguage';

export type CategoryFilter = 'all' | 'featured' | ZoneId;

interface ZoneLegendProps {
  lang: Lang;
  active: CategoryFilter;
  onChange: (filter: CategoryFilter) => void;
  total: number;
  featuredCount: number;
  zoneCounts: Record<ZoneId, number>;
}

function Star() {
  return (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5l2.9 6.2 6.8.9-5 4.7 1.3 6.7L12 17.8 5.9 21l1.3-6.7-5-4.7 6.8-.9L12 2.5z" />
    </svg>
  );
}

export default function ZoneLegend({
  lang,
  active,
  onChange,
  total,
  featuredCount,
  zoneCounts,
}: ZoneLegendProps) {
  const [isOpen, setIsOpen] = useState(true);
  const autoClosed = useRef(false);

  useEffect(() => {
    if (autoClosed.current) return;
    const timer = setTimeout(() => {
      autoClosed.current = true;
      setIsOpen(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const select = (filter: CategoryFilter) => {
    onChange(filter === active && filter !== 'all' ? 'all' : filter);
    setIsOpen(true);
  };

  // Keep the panel visible while a filter is applied, otherwise it hides again.
  const pinned = active !== 'all';

  return (
    <div
      className="fixed right-0 z-20 hidden md:flex items-center"
      style={{ top: '50%', transform: 'translateY(-50%)', height: 'auto', minHeight: 48 }}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => {
        if (!pinned) setIsOpen(false);
      }}
    >
      <motion.div
        animate={{ width: isOpen || pinned ? 210 : 0, opacity: isOpen || pinned ? 1 : 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-l-[14px] shadow-xl"
        style={{
          backgroundColor: 'rgba(20, 23, 34, 0.88)',
          backdropFilter: 'blur(30px) saturate(180%)',
          WebkitBackdropFilter: 'blur(30px) saturate(180%)',
          borderTop: '1px solid rgba(255,255,255,0.12)',
          borderBottom: '1px solid rgba(255,255,255,0.12)',
          borderLeft: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <div className="flex flex-col gap-1 px-2.5 py-3 whitespace-nowrap">
          <div className="px-1.5 pb-1.5 text-[10px] font-sans font-semibold uppercase tracking-wider text-white/40 border-b border-white/10">
            {lang === 'es' ? 'Filtrar' : 'Filter'}
          </div>

          <button
            type="button"
            className="os-filter"
            data-active={active === 'all'}
            aria-pressed={active === 'all'}
            onClick={() => select('all')}
          >
            <span className="os-filter__label">{lang === 'es' ? 'Todos' : 'All'}</span>
            <span className="os-filter__count">{total}</span>
          </button>

          <button
            type="button"
            className="os-filter"
            data-active={active === 'featured'}
            aria-pressed={active === 'featured'}
            onClick={() => select('featured')}
          >
            <span className="os-filter__star">
              <Star />
            </span>
            <span className="os-filter__label">{lang === 'es' ? 'Destacados' : 'Featured'}</span>
            <span className="os-filter__count">{featuredCount}</span>
          </button>

          <div className="my-1 border-t border-white/10" />

          {ZONE_ORDER.map((zone) => (
            <button
              key={zone}
              type="button"
              className="os-filter"
              data-active={active === zone}
              aria-pressed={active === zone}
              onClick={() => select(zone)}
            >
              <span className="os-filter__dot" style={{ backgroundColor: ZONE_COLORS[zone] }} />
              <span className="os-filter__label">{ZONE_LABELS[zone][lang]}</span>
              <span className="os-filter__count">{zoneCounts[zone]}</span>
            </button>
          ))}
        </div>
      </motion.div>

      <div
        className="flex-shrink-0 flex flex-col items-center justify-center gap-1 transition-all duration-200 ease-out shadow-lg"
        style={{
          width: 8,
          height: isOpen || pinned ? 160 : 64,
          backgroundColor: pinned ? 'var(--os-featured)' : isOpen ? 'var(--os-blue)' : 'rgba(255,255,255,0.2)',
          backdropFilter: 'blur(20px)',
          borderRadius: '4px 0 0 4px',
          opacity: isOpen || pinned ? 1 : 0.75,
          cursor: 'pointer',
        }}
        onClick={() => setIsOpen((h) => !h)}
        role="button"
        tabIndex={0}
        aria-label={lang === 'es' ? 'Mostrar u ocultar filtros' : 'Show or hide filters'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen((h) => !h);
          }
        }}
      >
        <div className="w-1 h-1 rounded-full bg-white/70" />
        <div className="w-1 h-1 rounded-full bg-white/70" />
        <div className="w-1 h-1 rounded-full bg-white/70" />
      </div>
    </div>
  );
}
