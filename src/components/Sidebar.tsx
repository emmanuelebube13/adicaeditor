import { type OpenFile, type FileStats } from '@/types';
import { cn } from '@/lib/utils';
import { 
  FileText, FileCode, FileType2, ScrollText, X, Upload, 
  Type, Hash, WrapText
} from 'lucide-react';
import { formatFileSize } from '@/lib/fileUtils';

interface SidebarProps {
  files: OpenFile[];
  activeFile: OpenFile | null;
  onActivateFile: (id: string) => void;
  onCloseFile: (id: string) => void;
  onUploadClick: () => void;
  fileStats: FileStats | null;
}

function getFileIcon(type: string) {
  switch (type) {
    case 'markdown':
      return <FileText size={16} className="text-[var(--accent)]" />;
    case 'pdf':
      return <ScrollText size={16} className="text-[var(--error)]" />;
    case 'docx':
      return <FileType2 size={16} className="text-[var(--info)]" />;
    case 'code':
      return <FileCode size={16} className="text-[var(--success)]" />;
    default:
      return <FileText size={16} className="text-[var(--text-muted)]" />;
  }
}

export function Sidebar({
  files,
  activeFile,
  onActivateFile,
  onCloseFile,
  onUploadClick,
  fileStats,
}: SidebarProps) {
  return (
    <aside 
      className="h-full flex flex-col border-r border-[var(--border-color)]"
      style={{ backgroundColor: 'var(--surface-secondary)', width: '280px' }}
    >
      {/* File Info Section */}
      {activeFile && (
        <div className="p-4 border-b border-[var(--border-color)]">
          <div className="surface-card p-3 animate-fade-in">
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                {getFileIcon(activeFile.type)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 
                  className="font-medium text-sm text-[var(--text-primary)] truncate"
                  title={activeFile.name}
                >
                  {activeFile.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-[var(--text-muted)]">
                    {formatFileSize(activeFile.size)}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {activeFile.type.toUpperCase()}
                  </span>
                </div>
                {activeFile.isDirty && (
                  <span className="inline-flex items-center mt-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--accent-soft)] text-[var(--accent)]">
                    Modified
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Stats */}
      {fileStats && (
        <div className="px-4 py-3 border-b border-[var(--border-color)]">
          <h4 className="text-[10px] font-semibold tracking-[0.06em] uppercase text-[var(--text-muted)] mb-2">
            Document Stats
          </h4>
          <div className="grid grid-cols-3 gap-2">
            <div className="surface-card p-2 text-center animate-fade-in">
              <div className="flex items-center justify-center gap-1 mb-0.5">
                <Type size={12} className="text-[var(--text-muted)]" />
                <span className="text-[10px] text-[var(--text-muted)]">Words</span>
              </div>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {fileStats.wordCount.toLocaleString()}
              </span>
            </div>
            <div className="surface-card p-2 text-center animate-fade-in" style={{ animationDelay: '50ms' }}>
              <div className="flex items-center justify-center gap-1 mb-0.5">
                <Hash size={12} className="text-[var(--text-muted)]" />
                <span className="text-[10px] text-[var(--text-muted)]">Chars</span>
              </div>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {fileStats.charCount.toLocaleString()}
              </span>
            </div>
            <div className="surface-card p-2 text-center animate-fade-in" style={{ animationDelay: '100ms' }}>
              <div className="flex items-center justify-center gap-1 mb-0.5">
                <WrapText size={12} className="text-[var(--text-muted)]" />
                <span className="text-[10px] text-[var(--text-muted)]">Lines</span>
              </div>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {fileStats.lineCount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Open Files List */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-[10px] font-semibold tracking-[0.06em] uppercase text-[var(--text-muted)]">
              Open Files ({files.length})
            </h4>
          </div>
          
          {files.length === 0 ? (
            <div className="text-center py-8">
              <FileText size={32} className="mx-auto text-[var(--border-color)] mb-2" />
              <p className="text-xs text-[var(--text-muted)]">No files open</p>
              <button
                onClick={onUploadClick}
                className="mt-3 text-xs text-[var(--accent)] hover:underline"
              >
                Upload a file
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              {files.map((file, index) => (
                <div
                  key={file.id}
                  onClick={() => onActivateFile(file.id)}
                  className={cn(
                    "group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all duration-150 animate-slide-in-left",
                    file.isActive 
                      ? "bg-white border-l-2 border-[var(--accent)] shadow-sm" 
                      : "hover:bg-[rgba(212,133,59,0.06)] border-l-2 border-transparent"
                  )}
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  {getFileIcon(file.type)}
                  <div className="flex-1 min-w-0">
                    <span className={cn(
                      "text-xs truncate block",
                      file.isActive ? "text-[var(--text-primary)] font-medium" : "text-[var(--text-secondary)]"
                    )}>
                      {file.name}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)]">
                      {formatFileSize(file.size)}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseFile(file.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 w-5 h-5 flex items-center justify-center rounded hover:bg-[var(--accent-soft)] transition-all"
                    title="Close file"
                  >
                    <X size={12} className="text-[var(--text-muted)]" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upload Button at bottom */}
      <div className="p-4 border-t border-[var(--border-color)]">
        <button
          onClick={onUploadClick}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] transition-all text-xs font-medium"
        >
          <Upload size={14} />
          Upload New File
        </button>
      </div>
    </aside>
  );
}
