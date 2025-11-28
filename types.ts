export type BookStatus = 'WANT_TO_READ' | 'READING' | 'FINISHED' | 'PAUSED' | 'DROPPED';
export type BookFormat = 'Physical' | 'Ebook' | 'Audiobook';
export type Language = 'en' | 'es' | 'ca' | 'eu' | 'gl';

export interface Review {
  rating: number; // 0-10
  text: string;
  date: string;
  visibility: 'PUBLIC' | 'PRIVATE';
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  totalPages: number;
  format?: BookFormat;
  description?: string;
  isbn?: string;
  publicationYear?: number;
  publisher?: string;
  language?: string;
}

export interface UserBook extends Book {
  status: BookStatus;
  currentPage: number;
  progressPercentage: number;
  review?: Review;
  startDate?: string;
  finishDate?: string;
  dateAdded: string;
  genre?: string; // Simplification for stats
}

export interface ReadingStat {
  month: string;
  count: number;
}

export interface GenreData {
  name: string;
  value: number;
  color: string;
}

export enum TimeRange {
  THIS_YEAR = 'This Year',
  LAST_YEAR = 'Last Year',
  ALL_TIME = 'All Time'
}