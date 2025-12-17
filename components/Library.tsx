import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Loader2, Zap } from 'lucide-react';
import { parsePdf, parseEpub, parseTextFile } from '../utils/fileHelpers';

interface LibraryProps {
  onStartReading: (text: string) => void;
}

const Library: React.FC<LibraryProps> = ({ onStartReading }) => {
  const [content, setContent] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Selection popup state
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setFileName(file.name);
    setSelection(null);
    setContent(null);

    try {
      let text = '';
      if (file.type === 'application/pdf') {
        text = await parsePdf(file);
      } else if (file.type === 'application/epub+zip' || file.name.endsWith('.epub')) {
        text = await parseEpub(file);
      } else if (file.type === 'text/plain') {
        text = await parseTextFile(file);
      } else {
        throw new Error("Unsupported file type. Please use PDF, EPUB, or TXT.");
      }

      if (!text.trim()) {
        throw new Error("Could not extract text from this file.");
      }
      
      setContent(text);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load file.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) {
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      // Calculate relative position to the viewport to show the popup near the text
      setSelection({
        text: sel.toString().trim(),
        x: rect.left + (rect.width / 2),
        y: rect.top - 10
      });
    } else {
      setSelection(null);
    }
  };

  // Clear selection if clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
        // If clicking the popup itself, don't close
        if ((e.target as HTMLElement).closest('#selection-popup')) return;
        
        // If clicking text, handleSelection will trigger via onMouseUp, 
        // but we might want to clear if simple click without drag.
        // We'll rely on onMouseUp logic mostly.
    };
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto h-full flex flex-col">
      
      {!content && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 border-2 border-dashed border-zinc-800 rounded-2xl bg-surface/50 min-h-[400px]">
            {isLoading ? (
                <div className="flex flex-col items-center gap-4">
                     <Loader2 size={40} className="animate-spin text-primary" />
                     <p className="text-zinc-400">Extracting content...</p>
                </div>
            ) : (
                <>
                    <div className="bg-zinc-800 p-4 rounded-full mb-6">
                        <Upload size={32} className="text-zinc-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Open Document</h3>
                    <p className="text-zinc-500 mb-8 text-center max-w-xs">
                        Support for PDF, EPUB, and TXT files.
                        Content is extracted for distraction-free reading.
                    </p>
                    <label className="cursor-pointer bg-white text-black px-6 py-3 rounded-xl font-medium hover:bg-zinc-200 transition-colors shadow-lg shadow-white/10">
                        Choose File
                        <input 
                            type="file" 
                            accept=".pdf,.epub,.txt" 
                            className="hidden" 
                            onChange={handleFileUpload}
                        />
                    </label>
                    {error && (
                        <p className="mt-6 text-red-500 bg-red-500/10 px-4 py-2 rounded-lg text-sm">{error}</p>
                    )}
                </>
            )}
        </div>
      )}

      {content && (
        <div className="flex flex-col h-full animate-fade-in">
             <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/20 rounded-lg">
                        <FileText size={20} className="text-primary" />
                    </div>
                    <div>
                        <h2 className="font-medium text-lg truncate max-w-[200px] sm:max-w-md">{fileName}</h2>
                        <p className="text-xs text-muted">Select text to speed read</p>
                    </div>
                </div>
                <label className="cursor-pointer text-xs text-zinc-400 hover:text-white transition-colors border border-zinc-800 px-3 py-1.5 rounded-lg hover:bg-zinc-800">
                    Change File
                    <input 
                        type="file" 
                        accept=".pdf,.epub,.txt" 
                        className="hidden" 
                        onChange={handleFileUpload}
                    />
                </label>
            </div>

            <div 
                ref={contentRef}
                onMouseUp={handleSelection}
                className="prose prose-invert max-w-none text-lg leading-relaxed text-zinc-300 selection:bg-primary/40 selection:text-white pb-20 whitespace-pre-line"
            >
                {content}
            </div>
        </div>
      )}

      {/* Floating Action Popup for Selection */}
      {selection && (
          <div 
            id="selection-popup"
            className="fixed z-50 flex flex-col items-center animate-bounce-in"
            style={{ 
                left: selection.x, 
                top: selection.y,
                transform: 'translate(-50%, -100%)' 
            }}
          >
              <button 
                onClick={() => onStartReading(selection.text)}
                className="bg-primary text-white text-sm font-bold px-4 py-2 rounded-full shadow-xl flex items-center gap-2 hover:scale-105 transition-transform hover:bg-red-500 mb-2 whitespace-nowrap"
              >
                  <Zap size={16} fill="currentColor" />
                  Speed Read
              </button>
              <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-primary"></div>
          </div>
      )}
    </div>
  );
};

export default Library;