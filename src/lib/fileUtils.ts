import { type FileType, type OpenFile, CODE_LANGUAGES } from '@/types';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Set PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export function getFileType(filename: string): FileType {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  
  switch (ext) {
    case 'md':
    case 'markdown':
    case 'mdown':
    case 'mkd':
      return 'markdown';
    case 'pdf':
      return 'pdf';
    case 'docx':
    case 'doc':
      return 'docx';
    case 'txt':
    case 'text':
    case 'rtf':
      return 'txt';
    case 'js':
    case 'jsx':
    case 'ts':
    case 'tsx':
    case 'py':
    case 'java':
    case 'cpp':
    case 'c':
    case 'h':
    case 'cs':
    case 'go':
    case 'rs':
    case 'rb':
    case 'php':
    case 'swift':
    case 'kt':
    case 'scala':
    case 'r':
    case 'sh':
    case 'bash':
    case 'zsh':
    case 'ps1':
    case 'sql':
    case 'html':
    case 'htm':
    case 'css':
    case 'scss':
    case 'sass':
    case 'less':
    case 'xml':
    case 'json':
    case 'yaml':
    case 'yml':
    case 'toml':
    case 'ini':
    case 'dockerfile':
    case 'makefile':
    case 'lua':
    case 'perl':
    case 'haskell':
    case 'erl':
    case 'ex':
    case 'clj':
    case 'fs':
    case 'fsx':
    case 'dart':
    case 'jl':
    case 'groovy':
    case 'vim':
    case 'ml':
      return 'code';
    default:
      return 'unknown';
  }
}

export function getLanguageFromFilename(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  return CODE_LANGUAGES[ext] || 'plaintext';
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

export async function readFileContent(file: File): Promise<OpenFile> {
  const fileType = getFileType(file.name);
  const id = generateId();
  
  const baseFile: Partial<OpenFile> = {
    id,
    originalName: file.name,
    type: fileType,
    size: file.size,
    isActive: true,
    isDirty: false,
  };

  try {
    switch (fileType) {
      case 'pdf': {
        const arrayBuffer = await file.arrayBuffer();
        const text = await extractPdfText(arrayBuffer);
        return {
          ...baseFile,
          name: file.name,
          content: text,
          pdfData: arrayBuffer,
        } as OpenFile;
      }
      
      case 'docx': {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        return {
          ...baseFile,
          name: file.name,
          content: result.value,
        } as OpenFile;
      }
      
      case 'markdown':
      case 'txt':
      case 'code':
      default: {
        const text = await file.text();
        return {
          ...baseFile,
          name: file.name,
          content: text,
          language: fileType === 'code' ? getLanguageFromFilename(file.name) : undefined,
        } as OpenFile;
      }
    }
  } catch (error) {
    console.error('Error reading file:', error);
    // Fallback: try to read as text
    try {
      const text = await file.text();
      return {
        ...baseFile,
        name: file.name,
        content: text,
      } as OpenFile;
    } catch {
      return {
        ...baseFile,
        name: file.name,
        content: `[Error: Could not read file content]`,
      } as OpenFile;
    }
  }
}

async function extractPdfText(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      fullText += `\n--- Page ${i} ---\n${pageText}`;
    }
    
    return fullText.trim();
  } catch (error) {
    console.error('Error extracting PDF text:', error);
    return '[Error: Could not extract PDF text. The PDF may be image-based or corrupted.]';
  }
}

export function downloadFile(content: string, filename: string, mimeType: string = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getFileStats(content: string) {
  const lines = content.split('\n');
  const words = content.trim().split(/\s+/).filter(w => w.length > 0);
  
  return {
    wordCount: words.length,
    charCount: content.length,
    lineCount: lines.length,
  };
}

export function insertMarkdown(text: string, before: string, after: string = ''): string {
  const textarea = document.activeElement as HTMLTextAreaElement;
  if (!textarea) return text;
  
  const start = textarea.selectionStart || 0;
  const end = textarea.selectionEnd || 0;
  const selectedText = text.substring(start, end);
  
  const newText = text.substring(0, start) + before + selectedText + after + text.substring(end);
  
  // Restore cursor position after insert
  setTimeout(() => {
    textarea.focus();
    const newCursorPos = start + before.length + selectedText.length;
    textarea.setSelectionRange(newCursorPos, newCursorPos);
  }, 0);
  
  return newText;
}

export function wrapSelectedLines(text: string, prefix: string): string {
  const textarea = document.activeElement as HTMLTextAreaElement;
  if (!textarea) return text;
  
  const start = textarea.selectionStart || 0;
  const end = textarea.selectionEnd || 0;
  
  // Find line boundaries
  let lineStart = text.lastIndexOf('\n', start - 1) + 1;
  let lineEnd = text.indexOf('\n', end);
  if (lineEnd === -1) lineEnd = text.length;
  
  const selectedLines = text.substring(lineStart, lineEnd);
  const wrappedLines = selectedLines
    .split('\n')
    .map(line => {
      if (line.startsWith(prefix)) {
        return line.substring(prefix.length);
      }
      return prefix + line;
    })
    .join('\n');
  
  const newText = text.substring(0, lineStart) + wrappedLines + text.substring(lineEnd);
  
  setTimeout(() => {
    textarea.focus();
    textarea.setSelectionRange(lineStart, lineStart + wrappedLines.length);
  }, 0);
  
  return newText;
}
