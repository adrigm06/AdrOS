import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Lang } from '@/hooks/useLanguage';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { groupCommands, rankCommands, type CommandItem } from '@/lib/command';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  commands: CommandItem[];
  lang: Lang;
}

const RECENTS_KEY = 'adros-command-recents';

function readRecents(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENTS_KEY) ?? '[]') as unknown;
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export default function CommandPalette({ isOpen, onClose, commands, lang }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recents, setRecents] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const trapRef = useFocusTrap<HTMLDivElement>(isOpen, inputRef);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    setRecents(readRecents());
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const ranked = useMemo(() => rankCommands(commands, query), [commands, query]);

  const groups = useMemo(() => {
    if (query.trim()) return groupCommands(ranked);

    const recentItems = recents
      .map((id) => commands.find((command) => command.id === id))
      .filter((command): command is CommandItem => Boolean(command));
    const recentIds = new Set(recentItems.map((command) => command.id));
    const rest = commands.filter((command) => !recentIds.has(command.id));
    const grouped = groupCommands(rest);
    if (recentItems.length > 0) {
      return [{ group: lang === 'es' ? 'Recientes' : 'Recent', items: recentItems }, ...grouped];
    }
    return grouped;
  }, [commands, lang, query, ranked, recents]);

  const flat = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const active = flat[Math.min(activeIndex, Math.max(0, flat.length - 1))];

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!active) return;
    const node = listRef.current?.querySelector<HTMLElement>(`[data-command-id="${CSS.escape(active.id)}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (command: CommandItem) => {
    const nextRecents = [command.id, ...recents.filter((id) => id !== command.id)].slice(0, 6);
    setRecents(nextRecents);
    try {
      localStorage.setItem(RECENTS_KEY, JSON.stringify(nextRecents));
    } catch {
      /* storage can be unavailable */
    }
    onClose();
    command.run();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (flat.length === 0 ? 0 : (index + 1) % flat.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (flat.length === 0 ? 0 : (index - 1 + flat.length) % flat.length));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (active) run(active);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'Tab') {
      event.preventDefault();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="os-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={trapRef}
            className="os-command"
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'es' ? 'Paleta de comandos' : 'Command palette'}
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="os-command__input-row">
              <span className="os-command__prompt">›</span>
              <input
                ref={inputRef}
                className="os-command__input"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder={lang === 'es' ? 'Buscar proyectos, acciones…' : 'Search projects, actions…'}
                role="combobox"
                aria-expanded="true"
                aria-controls="adros-command-list"
                aria-activedescendant={active ? `adros-command-${active.id}` : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              <span className="os-kbd">ESC</span>
            </div>

            <div ref={listRef} id="adros-command-list" className="os-command__list" role="listbox">
              {groups.map((group) => (
                <div key={group.group}>
                  <div className="os-command__group">{group.group}</div>
                  {group.items.map((command) => {
                    const isActive = active?.id === command.id;
                    return (
                      <button
                        key={command.id}
                        id={`adros-command-${command.id}`}
                        data-command-id={command.id}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        data-active={isActive}
                        className="os-command__item"
                        onMouseEnter={() => setActiveIndex(flat.findIndex((item) => item.id === command.id))}
                        onClick={() => run(command)}
                      >
                        <span className="os-command__label">
                          {command.label}
                          {command.hint && <span className="os-command__hint-inline">{command.hint}</span>}
                        </span>
                        {command.shortcut && <span className="os-command__hint">{command.shortcut}</span>}
                      </button>
                    );
                  })}
                </div>
              ))}

              {flat.length === 0 && (
                <div className="os-command__empty">
                  <p className="os-command__empty-title">{lang === 'es' ? 'Sin resultados' : 'No results'}</p>
                  <p className="os-command__empty-body">
                    {lang === 'es'
                      ? 'Prueba con un proyecto, una tecnología o «tema».'
                      : 'Try a project, a technology or “theme”.'}
                  </p>
                </div>
              )}
            </div>

            <div className="os-command__footer">
              <span>
                <span className="os-kbd">↑↓</span> {lang === 'es' ? 'navegar' : 'navigate'}
              </span>
              <span>
                <span className="os-kbd">↵</span> {lang === 'es' ? 'abrir' : 'open'}
              </span>
              <span className="os-command__footer-end">
                <span className="os-kbd">esc</span> {lang === 'es' ? 'cerrar' : 'close'}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
