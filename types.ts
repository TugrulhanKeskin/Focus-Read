export enum AppState {
  IDLE = 'IDLE',
  READING = 'READING',
  PAUSED = 'PAUSED',
}

export interface WordPart {
  prefix: string;
  center: string;
  suffix: string;
}

export interface ReadingStats {
  wpm: number;
  totalWords: number;
  progress: number;
}