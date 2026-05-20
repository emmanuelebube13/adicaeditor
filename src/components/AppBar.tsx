import { useState, useRef, useEffect } from 'react';
import { type OpenFile, type ViewMode } from '@/types';
import { cn } from '@/lib/utils';
import { 
  Menu, Download, Copy, Eye, Columns3, 
  List, Link2, Quote, Code, 
  ChevronDown, Bold, Italic, Strikethrough, 
  Heading2, ListOrdered, CheckSquare, Upload
} from 'lucide-react';

interface AppBarProps {
  activeFile: OpenFile | null;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onUploadClick: () => void;
  onDownloadClick: () => void;
  onCopyClick: () => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
  onContentChange: (id: string, content: string) => void;
}

interface ToolbarButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
}

function ToolbarButton({ icon, label, onClick, active, disabled }: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      className={cn(
        "w-8 h-8 flex items-center justify-center rounded-md transition-all duration-150",
        "hover:bg-[var(--accent-soft)]",
        active && "bg-[var(--accent-soft-hover)] text-[var(--accent)]",
        disabled && "opacity-40 cursor-not-allowed hover:bg-transparent"
      )}
    >
      {icon}
    </button>
  );
}

export function AppBar({
  activeFile,
  viewMode,
  onViewModeChange,
  onUploadClick,
  onDownloadClick,
  onCopyClick,
  onToggleSidebar,
  sidebarOpen,
  onContentChange,
}: AppBarProps) {
  const [headingMenuOpen, setHeadingMenuOpen] = useState(false);
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const headingRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (headingRef.current && !headingRef.current.contains(e.target as Node)) {
        setHeadingMenuOpen(false);
      }
      if (listRef.current && !listRef.current.contains(e.target as Node)) {
        setListMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isMarkdown = activeFile?.type === 'markdown';
  const isTextOrCode = activeFile?.type === 'txt' || activeFile?.type === 'code';
  const showFormatToolbar = isMarkdown || isTextOrCode;

  const insertMarkdown = (before: string, after: string = '') => {
    if (!activeFile) return;
    const textarea = document.querySelector('.monaco-editor textarea') as HTMLTextAreaElement;
    if (!textarea) {
      // Fallback: just append
      onContentChange(activeFile.id, activeFile.content + before + after);
      return;
    }
    
    const start = textarea.selectionStart || 0;
    const end = textarea.selectionEnd || 0;
    const content = activeFile.content;
    const selectedText = content.substring(start, end);
    const newContent = content.substring(0, start) + before + selectedText + after + content.substring(end);
    onContentChange(activeFile.id, newContent);
    
    setTimeout(() => {
      textarea.focus();
      const newPos = start + before.length + selectedText.length;
      textarea.setSelectionRange(newPos, newPos);
    }, 50);
  };

  const handleHeading = (level: number) => {
    const prefix = '#'.repeat(level) + ' ';
    insertMarkdown(prefix, '\n');
    setHeadingMenuOpen(false);
  };

  const handleList = (type: 'bullet' | 'ordered' | 'task') => {
    const prefixes: Record<string, string> = {
      bullet: '- ',
      ordered: '1. ',
      task: '- [ ] ',
    };
    insertMarkdown(prefixes[type]);
    setListMenuOpen(false);
  };

  return (
    <header className="surface-toolbar h-14 flex items-center px-4 gap-3 z-40 relative">
      {/* Left: Logo & Menu */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          onClick={onToggleSidebar}
          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-[var(--accent-soft)] transition-colors"
          title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
        >
          <Menu size={18} className="text-[var(--text-secondary)]" />
        </button>
        
        <div className="flex items-baseline gap-1.5">
          <span className="font-serif text-xl font-bold text-[var(--accent)] tracking-tight">Adica</span>
          <span className="text-sm text-[var(--text-muted)] font-medium">Editor</span>
        </div>
      </div>

      {/* Center: Formatting Toolbar */}
      {showFormatToolbar && activeFile && (
        <div className="flex-1 flex items-center justify-center gap-1">
          {/* Text Style Group */}
          <div className="flex items-center gap-0.5">
            <ToolbarButton 
              icon={<Bold size={15} />} 
              label="Bold" 
              onClick={() => insertMarkdown('**', '**')}
            />
            <ToolbarButton 
              icon={<Italic size={15} />} 
              label="Italic" 
              onClick={() => insertMarkdown('*', '*')}
            />
            <ToolbarButton 
              icon={<Strikethrough size={15} />} 
              label="Strikethrough" 
              onClick={() => insertMarkdown('~~', '~~')}
            />
          </div>

          <div className="w-px h-5 bg-[var(--divider)] mx-1" />

          {/* Headings Group */}
          <div className="relative" ref={headingRef}>
            <button
              onClick={() => setHeadingMenuOpen(!headingMenuOpen)}
              className="flex items-center gap-0.5 px-2 h-8 rounded-md hover:bg-[var(--accent-soft)] transition-colors"
              title="Headings"
            >
              <Heading2 size={15} />
              <ChevronDown size={12} />
            </button>
            {headingMenuOpen && (
              <div className="absolute top-full left-0 mt-1 surface-dropdown py-1 z-50 animate-scale-in">
                {[1, 2, 3, 4, 5, 6].map(level => (
                  <button
                    key={level}
                    onClick={() => handleHeading(level)}
                    className="w-full text-left px-3 py-1.5 text-sm hover:bg-[var(--accent-soft)] flex items-center gap-2 transition-colors"
                  >
                    <span className="text-[var(--text-muted)] text-xs">{'#'.repeat(level)}</span>
                    <span className="text-[var(--text-primary)]">Heading {level}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="w-px h-5 bg-[var(--divider)] mx-1" />

          {/* Insert Group */}
          <div className="flex items-center gap-0.5">
            <ToolbarButton 
              icon={<Quote size={15} />} 
              label="Quote" 
              onClick={() => insertMarkdown('> ', '\n')}
            />
            <ToolbarButton 
              icon={<Code size={15} />} 
              label="Code" 
              onClick={() => insertMarkdown('`', '`')}
            />
            <ToolbarButton 
              icon={<Link2 size={15} />} 
              label="Link" 
              onClick={() => insertMarkdown('[', '](url)')}
            />
          </div>

          <div className="w-px h-5 bg-[var(--divider)] mx-1" />

          {/* Lists Group */}
          <div className="relative" ref={listRef}>
            <button
              onClick={() => setListMenuOpen(!listMenuOpen)}
              className="flex items-center gap-0.5 px-2 h-8 rounded-md hover:bg-[var(--accent-soft)] transition-colors"
              title="Lists"
            >
              <List size={15} />
              <ChevronDown size={12} />
            </button>
            {listMenuOpen && (
              <div className="absolute top-full left-0 mt-1 surface-dropdown py-1 z-50 animate-scale-in">
                <button onClick={() => handleList('bullet')} className="w-full text-left px-3 py-1.5 text-sm hover:bg-[var(--accent-soft)] flex items-center gap-2 transition-colors">
                  <List size={14} /> <span>Bullet List</span>
                </button>
                <button onClick={() => handleList('ordered')} className="w-full text-left px-3 py-1.5 text-sm hover:bg-[var(--accent-soft)] flex items-center gap-2 transition-colors">
                  <ListOrdered size={14} /> <span>Numbered List</span>
                </button>
                <button onClick={() => handleList('task')} className="w-full text-left px-3 py-1.5 text-sm hover:bg-[var(--accent-soft)] flex items-center gap-2 transition-colors">
                  <CheckSquare size={14} /> <span>Task List</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty space filler when no format toolbar */}
      {!showFormatToolbar && <div className="flex-1" />}

      {/* Right: Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* View Mode Toggle */}
        {activeFile && (
          <div className="flex items-center bg-[var(--surface-secondary)] rounded-lg p-0.5">
            <button
              onClick={() => onViewModeChange('edit')}
              className={cn(
                "px-2.5 py-1.5 rounded-md text-xs font-medium transition-all",
                viewMode === 'edit' ? "bg-white shadow-sm text-[var(--accent)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              )}
              title="Edit only"
            >
              <Code size={14} className="inline mr-1" />
              Edit
            </button>
            <button
              onClick={() => onViewModeChange('split')}
              className={cn(
                "px-2.5 py-1.5 rounded-md text-xs font-medium transition-all",
                viewMode === 'split' ? "bg-white shadow-sm text-[var(--accent)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              )}
              title="Split view"
            >
              <Columns3 size={14} className="inline mr-1" />
              Split
            </button>
            {activeFile.type === 'markdown' && (
              <button
                onClick={() => onViewModeChange('preview')}
                className={cn(
                  "px-2.5 py-1.5 rounded-md text-xs font-medium transition-all",
                  viewMode === 'preview' ? "bg-white shadow-sm text-[var(--accent)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                )}
                title="Preview only"
              >
                <Eye size={14} className="inline mr-1" />
                Preview
              </button>
            )}
          </div>
        )}

        <div className="w-px h-5 bg-[var(--divider)]" />

        {/* Copy Button */}
        <button
          onClick={onCopyClick}
          disabled={!activeFile}
          className={cn(
            "w-8 h-8 flex items-center justify-center rounded-md transition-colors",
            activeFile ? "hover:bg-[var(--accent-soft)] text-[var(--text-secondary)]" : "opacity-40 cursor-not-allowed"
          )}
          title="Copy content"
        >
          <Copy size={16} />
        </button>

        {/* Upload Button */}
        <button
          onClick={onUploadClick}
          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-[var(--accent-soft)] text-[var(--text-secondary)] transition-colors"
          title="Upload file"
        >
          <Upload size={16} />
        </button>

        {/* Download Button */}
        <button
          onClick={onDownloadClick}
          disabled={!activeFile}
          className={cn(
            "btn-accent flex items-center gap-1.5 h-8 px-3 rounded-lg",
            !activeFile && "opacity-50 cursor-not-allowed"
          )}
        >
          <Download size={14} />
          <span className="text-xs">Download</span>
        </button>
      </div>
    </header>
  );
}
