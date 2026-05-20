import { useState, useCallback, useEffect } from 'react';
import { type OpenFile, type ViewMode } from '@/types';
import { cn } from '@/lib/utils';
import { FilePlus, Loader2 } from 'lucide-react';
import Editor from '@monaco-editor/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface EditorWorkspaceProps {
  activeFile: OpenFile | null;
  viewMode: ViewMode;
  isLoading: boolean;
  onContentChange: (id: string, content: string) => void;
}

export function EditorWorkspace({
  activeFile,
  viewMode,
  isLoading,
  onContentChange,
}: EditorWorkspaceProps) {
  const [splitRatio, setSplitRatio] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const handleEditorChange = useCallback((value: string | undefined) => {
    if (activeFile && value !== undefined) {
      onContentChange(activeFile.id, value);
    }
  }, [activeFile, onContentChange]);

  const handleSplitMouseDown = useCallback(() => {
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const container = document.getElementById('split-container');
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const percentage = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitRatio(Math.max(20, Math.min(80, percentage)));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Empty State
  if (!activeFile) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="surface-card-elevated p-12 max-w-md w-full mx-4 text-center animate-fade-in-up">
          <div className="w-16 h-16 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center mx-auto mb-5">
            <FilePlus size={32} className="text-[var(--accent)]" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[var(--text-primary)] mb-2">
            Open a File
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
            Upload Markdown, PDF, DOCX, Code, or Text files to view and edit. 
            Drag and drop files anywhere or use the upload button.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {['Markdown', 'PDF', 'DOCX', 'TXT', 'Code'].map(format => (
              <span 
                key={format}
                className="px-3 py-1 rounded-full text-xs font-medium bg-[var(--surface-secondary)] text-[var(--text-muted)] border border-[var(--border-color)]"
              >
                {format}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Loading State
  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <Loader2 size={28} className="text-[var(--accent)] animate-spin-slow mx-auto mb-3" />
          <p className="text-sm text-[var(--text-secondary)]">Parsing file...</p>
        </div>
      </div>
    );
  }

  // Determine content display based on file type
  const isMarkdown = activeFile.type === 'markdown';
  const isPdf = activeFile.type === 'pdf';
  const isDocx = activeFile.type === 'docx';

  return (
    <div className="h-full w-full relative animate-fade-in">
      {/* Edit Only Mode */}
      {viewMode === 'edit' && (
        <div className="h-full">
          <MonacoEditor
            content={activeFile.content}
            language={isMarkdown ? 'markdown' : activeFile.language || 'plaintext'}
            onChange={handleEditorChange}
          />
        </div>
      )}

      {/* Split Mode */}
      {viewMode === 'split' && (
        <div id="split-container" className="h-full flex">
          <div 
            className="h-full overflow-hidden"
            style={{ width: `${splitRatio}%` }}
          >
            <MonacoEditor
              content={activeFile.content}
              language={isMarkdown ? 'markdown' : activeFile.language || 'plaintext'}
              onChange={handleEditorChange}
            />
          </div>
          
          {/* Resizer */}
          <div
            className={cn(
              "w-1 flex-shrink-0 cursor-col-resize hover:bg-[var(--accent)] transition-colors relative z-10",
              isDragging ? "bg-[var(--accent)]" : "bg-[var(--border-color)]"
            )}
            onMouseDown={handleSplitMouseDown}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-8 rounded-full bg-white border border-[var(--border-color)] shadow-sm flex items-center justify-center">
              <div className="w-0.5 h-3 bg-[var(--text-muted)] rounded-full" />
            </div>
          </div>
          
          <div 
            className="h-full overflow-auto bg-[var(--surface-primary)]"
            style={{ width: `${100 - splitRatio}%` }}
          >
            {isMarkdown ? (
              <MarkdownPreview content={activeFile.content} />
            ) : isPdf ? (
              <PdfPreview content={activeFile.content} />
            ) : isDocx ? (
              <DocxPreview content={activeFile.content} />
            ) : (
              <TextPreview content={activeFile.content} />
            )}
          </div>
        </div>
      )}

      {/* Preview Only Mode */}
      {viewMode === 'preview' && (
        <div className="h-full overflow-auto bg-[var(--surface-primary)]">
          {isMarkdown ? (
            <MarkdownPreview content={activeFile.content} />
          ) : isPdf ? (
            <PdfPreview content={activeFile.content} />
          ) : isDocx ? (
            <DocxPreview content={activeFile.content} />
          ) : (
            <TextPreview content={activeFile.content} />
          )}
        </div>
      )}
    </div>
  );
}

// Monaco Editor Wrapper
function MonacoEditor({
  content,
  language,
  onChange,
}: {
  content: string;
  language: string;
  onChange: (value: string) => void;
}) {
  return (
    <Editor
      height="100%"
      defaultLanguage={language}
      value={content}
      onChange={(value) => onChange(value || '')}
      theme="adica-light"
      options={{
        minimap: { enabled: true, scale: 1 },
        fontSize: 14,
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        lineNumbers: 'on',
        roundedSelection: false,
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        automaticLayout: true,
        padding: { top: 16 },
        tabSize: 2,
        insertSpaces: true,
        renderWhitespace: 'selection',
        smoothScrolling: true,
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
      }}
      beforeMount={(monaco) => {
        monaco.editor.defineTheme('adica-light', {
          base: 'vs',
          inherit: true,
          rules: [
            { token: 'comment', foreground: 'A89880', fontStyle: 'italic' },
            { token: 'keyword', foreground: 'B86D29' },
            { token: 'string', foreground: '5A8A5A' },
            { token: 'number', foreground: '5A7D9A' },
            { token: 'type', foreground: 'C9A23F' },
            { token: 'function', foreground: 'D4853B' },
            { token: 'operator', foreground: '6B5D4D' },
            { token: 'variable', foreground: '1A1612' },
          ],
          colors: {
            'editor.background': '#FFFBF5',
            'editor.foreground': '#1A1612',
            'editor.lineHighlightBackground': '#F8F1E5',
            'editorLineNumber.foreground': '#A89880',
            'editorLineNumber.activeForeground': '#D4853B',
            'editor.selectionBackground': 'rgba(212, 133, 59, 0.15)',
            'editor.inactiveSelectionBackground': 'rgba(212, 133, 59, 0.08)',
            'editorCursor.foreground': '#D4853B',
            'editorWhitespace.foreground': '#EDE5D8',
            'editorIndentGuide.background': '#EDE5D8',
            'editorIndentGuide.activeBackground': '#D4853B',
            'editor.findMatchBackground': 'rgba(212, 133, 59, 0.20)',
            'editor.findMatchHighlightBackground': 'rgba(212, 133, 59, 0.12)',
          },
        });
      }}
    />
  );
}

// Markdown Preview
function MarkdownPreview({ content }: { content: string }) {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="markdown-preview">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}

// PDF Preview (Text-based)
function PdfPreview({ content }: { content: string }) {
  const pages = content.split(/\n--- Page \d+ ---\n/).filter(Boolean);
  
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-[var(--border-color)]">
        <div className="w-3 h-3 rounded-full bg-[var(--error)]" />
        <span className="text-xs font-semibold tracking-[0.06em] uppercase text-[var(--text-muted)]">
          PDF Document — Text Extracted
        </span>
      </div>
      
      {pages.length > 0 ? (
        pages.map((page, index) => (
          <div 
            key={index}
            className="surface-card p-8 animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-[var(--border-subtle)]">
              <span className="text-[10px] font-semibold tracking-[0.06em] uppercase text-[var(--text-muted)]">
                Page {index + 1}
              </span>
            </div>
            <pre className="font-mono text-sm text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed">
              {page}
            </pre>
          </div>
        ))
      ) : (
        <pre className="font-mono text-sm text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed">
          {content}
        </pre>
      )}
    </div>
  );
}

// DOCX Preview
function DocxPreview({ content }: { content: string }) {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-[var(--border-color)]">
        <div className="w-3 h-3 rounded-full bg-[var(--info)]" />
        <span className="text-xs font-semibold tracking-[0.06em] uppercase text-[var(--text-muted)]">
          Word Document — Text Extracted
        </span>
      </div>
      <div className="prose prose-sm max-w-none">
        <pre className="font-mono text-sm text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed bg-transparent border-0 p-0">
          {content}
        </pre>
      </div>
    </div>
  );
}

// Text Preview for plain text and code
function TextPreview({ content }: { content: string }) {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-[var(--border-color)]">
        <div className="w-3 h-3 rounded-full bg-[var(--success)]" />
        <span className="text-xs font-semibold tracking-[0.06em] uppercase text-[var(--text-muted)]">
          Plain Text
        </span>
      </div>
      <pre className="font-mono text-sm text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed">
        {content}
      </pre>
    </div>
  );
}
