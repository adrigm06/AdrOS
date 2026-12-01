import type { CollectionEntry } from 'astro:content';

type FileKind = 'pdf' | 'zip' | 'release' | 'other';

const KIND_BADGE: Record<FileKind, string> = {
  pdf: 'PDF',
  zip: 'ZIP',
  release: 'EXE',
  other: 'FILE',
};

const EXTERNAL_ICON = (
  <svg
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 2H2v8h8V7" />
    <path d="M10 2L5 7" />
    <path d="M7 2h3v3" />
  </svg>
);

const DOWNLOAD_ICON = (
  <svg
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 2v6" />
    <path d="M3 5.5L6 8.5l3-3" />
    <path d="M2 10.5h8" />
  </svg>
);

interface ProjectFilesProps {
  project: CollectionEntry<'projects'>;
}

export default function ProjectFiles({ project }: ProjectFilesProps) {
  const p = project.data;
  const files = p.files ?? [];

  if (files.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        {files.map((file) => {
          const isLocal = file.url.startsWith('/');
          const linkProps = isLocal
            ? { download: '' }
            : { target: '_blank', rel: 'noopener noreferrer' };

          return (
            <a
              key={`${file.kind}-${file.url}`}
              href={file.url}
              {...linkProps}
              className="flex items-center gap-3 px-3.5 py-3 text-sm font-sans rounded-[var(--radius-md)] transition-colors duration-100"
              style={{
                backgroundColor: 'var(--os-surface-2)',
                border: '1px solid var(--os-border)',
                color: 'var(--os-text)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = `${p.color}1a`;
                e.currentTarget.style.borderColor = p.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--os-surface-2)';
                e.currentTarget.style.borderColor = 'var(--os-border)';
              }}
            >
              <span
                className="font-mono text-[10px] font-semibold px-1.5 py-1 rounded-[4px] flex-shrink-0 tracking-wide"
                style={{ backgroundColor: `${p.color}26`, color: p.color }}
              >
                {KIND_BADGE[file.kind]}
              </span>
              <span className="flex-1 truncate">{file.label}</span>
              {file.size && (
                <span
                  className="font-mono text-[10px] flex-shrink-0"
                  style={{ color: 'var(--os-muted)' }}
                >
                  {file.size}
                </span>
              )}
              <span className="flex-shrink-0" style={{ color: 'var(--os-muted)' }}>
                {isLocal ? DOWNLOAD_ICON : EXTERNAL_ICON}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
