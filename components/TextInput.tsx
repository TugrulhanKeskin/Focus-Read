import React, { useState } from 'react';
import { Sparkles, BookOpen, X, ClipboardPaste } from 'lucide-react';
import { generateReadingContent } from '../services/geminiService';

interface TextInputProps {
  onStartReading: (text: string) => void;
}

const PRESET_TOPICS = [
  "History of Coffee",
  "Quantum Physics Basics",
  "The Stoic Philosophy",
  "How AI Works",
  "Deep Sea Exploration"
];

const TextInput: React.FC<TextInputProps> = ({ onStartReading }) => {
  const [text, setText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = () => {
    if (text.trim().length > 0) {
      onStartReading(text);
    }
  };

  const handleGenerate = async (topic: string) => {
    setIsGenerating(true);
    setError(null);
    try {
      const generated = await generateReadingContent(topic);
      setText(generated);
    } catch (err: any) {
      setError(err.message || "Failed to generate.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setText(clipboardText);
    } catch (err) {
      console.error("Failed to read clipboard");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col gap-2">
        <label className="text-lg font-medium text-text flex items-center gap-2">
          <BookOpen size={20} className="text-primary" />
          Source Content
        </label>
        <p className="text-sm text-muted">Paste text below or use AI to generate practice material.</p>
      </div>

      <div className="relative group">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your text here to begin speed reading..."
          className="w-full h-48 bg-surface border border-zinc-800 rounded-xl p-4 text-text placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent resize-none transition-all"
        />
        {text && (
            <button 
                onClick={() => setText('')}
                className="absolute top-4 right-4 text-zinc-500 hover:text-white bg-zinc-900/50 p-1 rounded-full"
            >
                <X size={16} />
            </button>
        )}
        {!text && (
             <button 
             onClick={handlePaste}
             className="absolute top-4 right-4 text-zinc-500 hover:text-primary flex items-center gap-1 text-xs bg-zinc-900/80 px-2 py-1 rounded-md border border-zinc-800 transition-colors"
         >
             <ClipboardPaste size={14} /> Paste
         </button>
        )}
      </div>

      {/* AI Generator Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Sparkles size={16} className="text-yellow-500" />
          <span>Generate practice text with AI</span>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {PRESET_TOPICS.map((topic) => (
            <button
              key={topic}
              onClick={() => handleGenerate(topic)}
              disabled={isGenerating}
              className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-400 hover:text-white hover:border-zinc-600 hover:bg-zinc-800 transition-all disabled:opacity-50"
            >
              {topic}
            </button>
          ))}
        </div>
        
        {isGenerating && (
          <div className="text-xs text-yellow-500 animate-pulse">
            Consulting the digital oracle...
          </div>
        )}
        {error && (
            <div className="text-xs text-red-500">
                {error}
            </div>
        )}
      </div>

      <button
        onClick={handleStart}
        disabled={text.trim().length === 0 || isGenerating}
        className="w-full py-4 bg-white text-black font-bold text-lg rounded-xl hover:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg active:scale-[0.99]"
      >
        Start Reading
      </button>
    </div>
  );
};

export default TextInput;