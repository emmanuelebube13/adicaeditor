import { useState, useRef, useEffect } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DownloadModalProps {
  defaultFilename: string;
  onDownload: (filename: string) => void;
  onClose: () => void;
}

export function DownloadModal({ defaultFilename, onDownload, onClose }: DownloadModalProps) {
  const [filename, setFilename] = useState(defaultFilename);
  const inputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filename.trim()) {
      onDownload(filename.trim());
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[90] flex items-center justify-center animate-fade-in"
      style={{ backgroundColor: 'rgba(26, 22, 18, 0.20)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        ref={modalRef}
        className="surface-modal w-full max-w-md mx-4 animate-scale-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center">
              <Download size={18} className="text-[var(--accent)]" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                Download File
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Save your edited file
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[var(--surface-secondary)] transition-colors"
          >
            <X size={16} className="text-[var(--text-muted)]" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-[0.06em] mb-2">
              Filename
            </label>
            <div className="relative">
              <FileText size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-lg bg-[var(--canvas)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent transition-all"
                placeholder="Enter filename..."
              />
            </div>
          </div>

          {/* File info */}
          <div className="p-3 rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <FileText size={14} className="text-[var(--text-muted)]" />
              <span className="text-xs text-[var(--text-secondary)]">
                The file will be downloaded as a text file with your edits applied.
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!filename.trim()}
              className={cn(
                "btn-accent flex items-center gap-2 px-5 py-2 rounded-lg",
                !filename.trim() && "opacity-50 cursor-not-allowed"
              )}
            >
              <Download size={14} />
              <span>Download</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
