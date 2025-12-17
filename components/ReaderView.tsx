import React, { useMemo } from 'react';
import { WordPart } from '../types';

interface ReaderViewProps {
  word: string;
  className?: string;
}

const ReaderView: React.FC<ReaderViewProps> = ({ word, className = '' }) => {
  // Logic to split the word for the "Optimal Recognition Point"
  const wordParts: WordPart = useMemo(() => {
    if (!word) return { prefix: '', center: '', suffix: '' };
    
    // Simple heuristic for center character:
    // Length 1: Index 0
    // Length 2-5: Second character often best (Index 1) or middle
    // Let's use Math.ceil(length / 2) - 1 for a balanced approach
    
    const len = word.length;
    let centerIndex = Math.ceil(len / 2) - 1;
    
    // Adjustment for longer words to keep focus slightly left of center which is natural
    if (len > 9) {
      centerIndex = 3; 
    } else if (len === 1) {
      centerIndex = 0;
    }

    return {
      prefix: word.substring(0, centerIndex),
      center: word[centerIndex],
      suffix: word.substring(centerIndex + 1),
    };
  }, [word]);

  return (
    <div className={`flex items-baseline justify-center w-full select-none ${className}`}>
      {/* 
        The layout strategy here is crucial:
        We use a flex container. 
        - The Prefix is aligned to the right (pushed against the center).
        - The Center is fixed width or simply the pivot.
        - The Suffix is aligned to the left.
        This ensures the RED LETTER is always at the exact same pixel on screen.
      */}
      <div className="flex-1 text-right text-text opacity-80 whitespace-nowrap">
        {wordParts.prefix}
      </div>
      
      <div className="text-primary font-bold mx-0.5 transform scale-110">
        {wordParts.center}
      </div>
      
      <div className="flex-1 text-left text-text opacity-80 whitespace-nowrap">
        {wordParts.suffix}
      </div>
    </div>
  );
};

export default ReaderView;