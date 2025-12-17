import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Book, Zap } from 'lucide-react';
import { AppState } from './types';
import ReaderView from './components/ReaderView';
import Controls from './components/Controls';
import TextInput from './components/TextInput';
import Library from './components/Library';

type Tab = 'home' | 'library';

const App: React.FC = () => {
  // --- State ---
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [words, setWords] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [wpm, setWpm] = useState<number>(350); // Default speed
  
  // --- Refs for timing ---
  const timerRef = useRef<number | null>(null);

  // --- Logic ---

  // Prepare words from text
  const prepareReading = (rawText: string) => {
    // Split by whitespace but keep punctuation attached to words for natural flow
    const cleanWords = rawText
      .trim()
      .split(/\s+/)
      .filter(w => w.length > 0);
    
    setWords(cleanWords);
    setCurrentIndex(0);
    setAppState(AppState.READING);
  };

  // Timer Effect
  useEffect(() => {
    if (appState === AppState.READING) {
      const intervalMs = 60000 / wpm;
      
      timerRef.current = window.setInterval(() => {
        setCurrentIndex((prev) => {
          if (prev >= words.length - 1) {
            setAppState(AppState.IDLE); // Finished
            return 0; // Reset to start or stay at end? Let's reset for now or stay.
          }
          return prev + 1;
        });
      }, intervalMs);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [appState, wpm, words.length]);

  // Handlers
  const togglePlay = () => {
    if (appState === AppState.READING) {
      setAppState(AppState.PAUSED);
    } else if (appState === AppState.PAUSED) {
        // If we finished, restart
        if (currentIndex >= words.length - 1) {
            setCurrentIndex(0);
        }
        setAppState(AppState.READING);
    } else {
        // IDLE state, assuming words are loaded
        if (words.length > 0) setAppState(AppState.READING);
    }
  };

  const handleReset = () => {
    setAppState(AppState.PAUSED);
    setCurrentIndex(0);
  };

  const handleBack = () => {
    setAppState(AppState.IDLE);
    setCurrentIndex(0);
    setWords([]);
  };

  // --- Render ---

  // Progress calculation
  const progress = words.length > 0 ? Math.round(((currentIndex + 1) / words.length) * 100) : 0;
  // Estimated time remaining
  const wordsLeft = words.length - currentIndex;
  const minutesLeft = Math.floor(wordsLeft / wpm);
  const secondsLeft = Math.floor((wordsLeft % wpm) / (wpm / 60));

  const isReaderActive = words.length > 0;

  return (
    <div className="min-h-screen bg-background text-text flex flex-col font-sans selection:bg-primary selection:text-white">
      
      {/* Header */}
      <header className="p-6 flex items-center justify-between sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-zinc-900/50">
        <div className="flex items-center gap-4">
          {isReaderActive && (
            <button 
              onClick={handleBack}
              className="p-2 -ml-2 rounded-full hover:bg-zinc-800 text-muted hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <h1 className="text-xl font-bold tracking-tight">Focus<span className="text-primary">Read</span></h1>
        </div>
        
        {isReaderActive ? (
            <div className="text-xs font-mono text-muted">
                {minutesLeft}:{secondsLeft.toString().padStart(2, '0')} rem
            </div>
        ) : (
            /* Navigation Tabs */
            <nav className="flex items-center bg-surface rounded-lg p-1 border border-zinc-800">
                <button 
                    onClick={() => setActiveTab('home')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'home' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-white'}`}
                >
                    Quick Input
                </button>
                <button 
                    onClick={() => setActiveTab('library')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'library' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-white'}`}
                >
                    Library
                </button>
            </nav>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-start p-4 w-full max-w-4xl mx-auto relative mt-4">
        
        {!isReaderActive ? (
            /* Tab Content */
            <div className="w-full animate-fade-in">
                {activeTab === 'home' ? (
                     <TextInput onStartReading={prepareReading} />
                ) : (
                     <Library onStartReading={prepareReading} />
                )}
            </div>
        ) : (
          /* Speed Reader View */
          <div className="w-full flex flex-col items-center gap-12 sm:gap-20 mt-12 sm:mt-24">
            
            {/* The Visual Reader Display */}
            <div className="w-full relative py-12">
               {/* Guides for visual alignment (subtle) */}
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-4 bg-primary/20"></div>
               <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-4 bg-primary/20"></div>

              <ReaderView 
                word={words[currentIndex]} 
                className="text-5xl sm:text-7xl md:text-8xl font-medium tracking-tight h-32"
              />
            </div>

            {/* Context (Previous/Next words) - Optional for minimalist view, but good for context recovery when paused */}
            {appState === AppState.PAUSED && (
                <div className="text-zinc-600 text-sm max-w-md text-center line-clamp-3 px-4">
                    ... {words.slice(Math.max(0, currentIndex - 5), currentIndex).join(' ')} <span className="text-primary font-bold">{words[currentIndex]}</span> {words.slice(currentIndex + 1, currentIndex + 6).join(' ')} ...
                </div>
            )}

            {/* Controls Box */}
            <div className="w-full animate-slide-up">
               {/* Progress Bar */}
               <div className="w-full h-1 bg-zinc-800 rounded-full mb-8 overflow-hidden">
                    <div 
                        className="h-full bg-primary transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                    />
               </div>
               
              <Controls 
                appState={appState}
                wpm={wpm}
                onTogglePlay={togglePlay}
                onReset={handleReset}
                onWpmChange={setWpm}
              />
            </div>

          </div>
        )}
      </main>

      {/* Footer / Copyright */}
      {!isReaderActive && (
        <footer className="p-6 text-center text-xs text-zinc-700">
          <p>© 2024 FocusRead AI. Optimize your information intake.</p>
        </footer>
      )}
    </div>
  );
};

export default App;