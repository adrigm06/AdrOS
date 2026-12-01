import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { CollectionEntry } from 'astro:content';
import type { Lang } from '@/hooks/useLanguage';

type Project = CollectionEntry<'projects'>;

export const PEEK_WIDTH = 320;
export const PEEK_HEIGHT = 286;

export interface PeekAnchor {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface ProjectPeekProps {
  project: Project;
  zoneColor: string;
  zoneLabel: string;
  lang: Lang;
  anchor: PeekAnchor | null;
}

function peekPosition(anchor: PeekAnchor) {
  const left = Math.max(
    8,
    Math.min(anchor.left + anchor.width / 2 - PEEK_WIDTH / 2, window.innerWidth - PEEK_WIDTH - 8),
  );
  const below = anchor.top + anchor.height + 8;
  const top =
    below + PEEK_HEIGHT > window.innerHeight - 8
      ? Math.max(8, anchor.top - PEEK_HEIGHT - 8)
      : below;
  return { left, top };
}

export default function ProjectPeek({ project, zoneColor, zoneLabel, lang, anchor }: ProjectPeekProps) {
  const p = project.data;
  const description = lang === 'es' ? p.description.es : p.description.en;

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {anchor && (
        <motion.div
          className="os-peek"
          style={peekPosition(anchor)}
          initial={{ opacity: 0, y: 6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.98 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden="true"
        >
          {p.hasImages ? (
            <div className="os-peek__cover">
              <img
                src={`/projects/${p.id}/screenshots/cover.webp`}
                alt=""
                loading="lazy"
                width={PEEK_WIDTH}
                height={154}
              />
            </div>
          ) : (
            <div
              className="os-peek__cover os-peek__cover--fallback"
              style={{ background: `linear-gradient(135deg, ${zoneColor}2e, var(--os-surface-2))` }}
            >
              <span className="os-peek__prompt">$ cat {p.id}.md</span>
              <span className="os-peek__fallback-title">{p.subtitle}</span>
              <span className="os-peek__fallback-body">{description.slice(0, 120)}</span>
            </div>
          )}

          <div className="os-peek__body">
            <div className="os-peek__eyebrow">
              <span className="os-peek__dot" style={{ backgroundColor: zoneColor }} />
              {zoneLabel}
              {p.featured && (
                <span className="os-peek__featured">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2.5l2.9 6.2 6.8.9-5 4.7 1.3 6.7L12 17.8 5.9 21l1.3-6.7-5-4.7 6.8-.9L12 2.5z" />
                  </svg>
                  {lang === 'es' ? 'Destacado' : 'Featured'}
                </span>
              )}
            </div>

            <div className="os-peek__title">
              {p.title}
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </div>

            <p className="os-peek__subtitle">{p.subtitle}</p>

            <div className="os-peek__stack">
              {p.stack.slice(0, 4).map((tech) => (
                <span key={tech} className="os-peek__tag">
                  {tech}
                </span>
              ))}
            </div>

            <div className="os-peek__footer">
              <span>↵ {lang === 'es' ? 'abrir' : 'open'}</span>
              <span>
                {p.status} · {p.date}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
