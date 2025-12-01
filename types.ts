export enum ViewState {
  DASHBOARD = 'ATELIER',
  CHAT = 'SALON',
  FOCUS = 'FOCUS',
  JOURNAL = 'ARCHIVE'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  mood?: string;
  aiComment?: string;
}

export interface Task {
    id: string;
    text: string;
    completed: boolean;
    aiMotivation?: string;
}

export interface DailyQuote {
    quote: string;
    author: string;
    comment: string;
}

export interface CheckInState {
    date: string;
    amChecked: boolean;
    pmChecked: boolean;
    message?: string;
}