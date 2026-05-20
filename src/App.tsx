import { useState, useCallback, useRef } from 'react';
import type { OpenFile, ViewMode, Toast, FileStats } from '@/types';
import { getFileStats, readFileContent, downloadFile } from '@/lib/fileUtils';
import { AppBar } from '@/components/AppBar';
import { Sidebar } from '@/components/Sidebar';
import { EditorWorkspace } from '@/components/EditorWorkspace';
import { ToastContainer } from '@/components/ToastContainer';
import { DownloadModal } from '@/components/DownloadModal';
import { cn } from '@/lib/utils';

export default function App() {
  const [files, setFiles] = useState<OpenFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeFile = files.find(f => f.id === activeFileId) || null;

  const addToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const handleFileUpload = useCallback(async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    
    setIsLoading(true);
    
    try {
      for (const file of Array.from(fileList)) {
        const openFile = await readFileContent(file);
        setFiles(prev => {
          const updated = prev.map(f => ({ ...f, isActive: false }));
          return [...updated, { ...openFile, isActive: true }];
        });
        setActiveFileId(openFile.id);
        addToast(`Loaded "${file.name}"`, 'success');
      }
    } catch (error) {
      addToast('Error loading file', 'error');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const items = e.dataTransfer.items;
    const files: File[] = [];
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }
    
    if (files.length > 0) {
      const dataTransfer = new DataTransfer();
      files.forEach(f => dataTransfer.items.add(f));
      await handleFileUpload(dataTransfer.files);
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleCloseFile = useCallback((id: string) => {
    setFiles(prev => {
      const filtered = prev.filter(f => f.id !== id);
      if (filtered.length === 0) {
        setActiveFileId(null);
        return [];
      }
      
      // If closing active file, activate another
      const wasActive = prev.find(f => f.id === id)?.isActive;
      if (wasActive) {
        const lastFile = filtered[filtered.length - 1];
        lastFile.isActive = true;
        setActiveFileId(lastFile.id);
      }
      
      return filtered;
    });
  }, []);

  const handleActivateFile = useCallback((id: string) => {
    setActiveFileId(id);
    setFiles(prev => prev.map(f => ({
      ...f,
      isActive: f.id === id
    })));
  }, []);

  const handleContentChange = useCallback((id: string, newContent: string) => {
    setFiles(prev => prev.map(f => 
      f.id === id ? { ...f, content: newContent, isDirty: true } : f
    ));
  }, []);

  const handleDownload = useCallback((filename: string) => {
    if (!activeFile) return;
    
    let mimeType = 'text/plain';
    if (activeFile.type === 'markdown') mimeType = 'text/markdown';
    
    downloadFile(activeFile.content, filename, mimeType);
    setShowDownloadModal(false);
    addToast(`Downloaded "${filename}"`, 'success');
  }, [activeFile, addToast]);

  const handleCopyContent = useCallback(() => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content)
      .then(() => addToast('Content copied to clipboard', 'success'))
      .catch(() => addToast('Failed to copy content', 'error'));
  }, [activeFile, addToast]);

  const fileStats: FileStats | null = activeFile ? getFileStats(activeFile.content) : null;

  return (
    <div 
      className="h-screen w-screen flex flex-col overflow-hidden bg-[var(--canvas)]"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      {/* Ambient Background */}
      <div className="absolute inset-0 ambient-bg pointer-events-none" />
      
      {/* App Bar */}
      <AppBar
        activeFile={activeFile}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onUploadClick={() => fileInputRef.current?.click()}
        onDownloadClick={() => setShowDownloadModal(true)}
        onCopyClick={handleCopyContent}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
        onContentChange={handleContentChange}
      />
      
      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar */}
        <div className={cn(
          "flex-shrink-0 transition-all duration-300 ease-in-out",
          sidebarOpen ? "w-[280px] opacity-100" : "w-0 opacity-0 overflow-hidden"
        )}>
          <Sidebar
            files={files}
            activeFile={activeFile}
            onActivateFile={handleActivateFile}
            onCloseFile={handleCloseFile}
            onUploadClick={() => fileInputRef.current?.click()}
            fileStats={fileStats}
          />
        </div>
        
        {/* Editor Area */}
        <div className="flex-1 overflow-hidden">
          <EditorWorkspace
            activeFile={activeFile}
            viewMode={viewMode}
            isLoading={isLoading}
            onContentChange={handleContentChange}
          />
        </div>
      </div>
      
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        multiple
        accept=".md,.markdown,.txt,.pdf,.docx,.doc,.js,.jsx,.ts,.tsx,.py,.java,.cpp,.c,.cs,.go,.rs,.rb,.php,.swift,.kt,.html,.css,.scss,.sass,.json,.xml,.yaml,.yml,.sql,.sh,.bash,.zsh,.ps1,.r,.lua,.perl,.haskell,.dart,.groovy,.vim,.dockerfile,.makefile,.erl,.ex,.clj,.fs,.fsx,.jl,.scala,.m,.h"
        onChange={(e) => handleFileUpload(e.target.files)}
      />
      
      {/* Drag and Drop Overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-50 flex items-center justify-center animate-fade-in"
          style={{ backgroundColor: 'rgba(26, 22, 18, 0.20)' }}
        >
          <div className="animate-pulse-accent border-[3px] border-dashed border-[var(--accent)] rounded-2xl p-16 flex flex-col items-center gap-4"
            style={{ backgroundColor: 'rgba(255, 251, 245, 0.95)' }}
          >
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span className="font-serif text-xl font-semibold text-[var(--text-primary)]">Drop file here</span>
          </div>
        </div>
      )}
      
      {/* Download Modal */}
      {showDownloadModal && activeFile && (
        <DownloadModal
          defaultFilename={activeFile.originalName}
          onDownload={handleDownload}
          onClose={() => setShowDownloadModal(false)}
        />
      )}
      
      {/* Toast Container */}
      <ToastContainer toasts={toasts} />
    </div>
  );
}
