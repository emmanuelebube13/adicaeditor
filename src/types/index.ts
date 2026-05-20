export type FileType = 'markdown' | 'pdf' | 'docx' | 'txt' | 'code' | 'unknown';

export type ViewMode = 'edit' | 'split' | 'preview';

export interface OpenFile {
  id: string;
  name: string;
  originalName: string;
  type: FileType;
  content: string;
  size: number;
  language?: string;
  isActive: boolean;
  isDirty: boolean;
  pdfData?: ArrayBuffer;
}

export interface EditorState {
  viewMode: ViewMode;
  sidebarOpen: boolean;
  activeFileId: string | null;
  files: OpenFile[];
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface FileStats {
  wordCount: number;
  charCount: number;
  lineCount: number;
}

export const CODE_LANGUAGES: Record<string, string> = {
  'js': 'javascript',
  'jsx': 'javascript',
  'ts': 'typescript',
  'tsx': 'typescript',
  'py': 'python',
  'java': 'java',
  'cpp': 'cpp',
  'c': 'c',
  'h': 'c',
  'cs': 'csharp',
  'go': 'go',
  'rs': 'rust',
  'rb': 'ruby',
  'php': 'php',
  'swift': 'swift',
  'kt': 'kotlin',
  'scala': 'scala',
  'r': 'r',
  'm': 'objective-c',
  'sh': 'shell',
  'bash': 'shell',
  'zsh': 'shell',
  'ps1': 'powershell',
  'sql': 'sql',
  'html': 'html',
  'htm': 'html',
  'css': 'css',
  'scss': 'scss',
  'sass': 'sass',
  'less': 'less',
  'xml': 'xml',
  'json': 'json',
  'yaml': 'yaml',
  'yml': 'yaml',
  'toml': 'toml',
  'ini': 'ini',
  'md': 'markdown',
  'dockerfile': 'dockerfile',
  'makefile': 'makefile',
  'lua': 'lua',
  'perl': 'perl',
  'haskell': 'haskell',
  'erl': 'erlang',
  'ex': 'elixir',
  'clj': 'clojure',
  'fs': 'fsharp',
  'fsx': 'fsharp',
  'dart': 'dart',
  'jl': 'julia',
  'groovy': 'groovy',
  'vim': 'vim',
  'ml': 'ocaml',
};
