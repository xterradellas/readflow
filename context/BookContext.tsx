import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserBook, BookStatus, Review } from '../types';
import { MOCK_BOOKS } from '../data/mockData';

interface BookContextType {
  books: UserBook[];
  addBook: (book: Partial<UserBook>, status: BookStatus) => void;
  updateStatus: (bookId: string, status: BookStatus) => void;
  updateProgress: (bookId: string, currentPage: number) => void;
  addReview: (bookId: string, review: Review) => void;
  getBook: (id: string) => UserBook | undefined;
}

const BookContext = createContext<BookContextType | undefined>(undefined);

export const BookProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize with MOCK_DATA for demo purposes, but in a real app this would be empty or fetched from API
  const [books, setBooks] = useState<UserBook[]>(MOCK_BOOKS);

  const addBook = (newBook: Partial<UserBook>, status: BookStatus) => {
    // Check if already exists
    if (books.find(b => b.id === newBook.id)) return;

    const bookToAdd: UserBook = {
      id: newBook.id || Math.random().toString(36).substr(2, 9),
      title: newBook.title || 'Unknown Title',
      author: newBook.author || 'Unknown Author',
      coverUrl: newBook.coverUrl || '',
      totalPages: newBook.totalPages || 300, // Default if missing
      currentPage: 0,
      progressPercentage: 0,
      status: status,
      format: newBook.format || 'Physical',
      dateAdded: new Date().toISOString(),
      description: newBook.description,
      isbn: newBook.isbn,
      publicationYear: newBook.publicationYear,
      genre: 'Non-Fiction' // Default for new adds in MVP
    };

    if (status === 'READING') {
      bookToAdd.startDate = new Date().toISOString();
    }

    setBooks(prev => [bookToAdd, ...prev]);
  };

  const updateStatus = (bookId: string, status: BookStatus) => {
    setBooks(prev => prev.map(book => {
      if (book.id !== bookId) return book;
      
      const updates: Partial<UserBook> = { status };
      
      if (status === 'READING' && !book.startDate) {
        updates.startDate = new Date().toISOString();
      }
      if (status === 'FINISHED') {
        updates.finishDate = new Date().toISOString();
        updates.currentPage = book.totalPages;
        updates.progressPercentage = 100;
      }

      return { ...book, ...updates };
    }));
  };

  const updateProgress = (bookId: string, currentPage: number) => {
    setBooks(prev => prev.map(book => {
      if (book.id !== bookId) return book;
      
      const progressPercentage = Math.round((currentPage / book.totalPages) * 100);
      
      // Auto-finish if pages match
      let status = book.status;
      let finishDate = book.finishDate;
      
      if (currentPage >= book.totalPages && status !== 'FINISHED') {
        status = 'FINISHED';
        finishDate = new Date().toISOString();
      }

      return { 
        ...book, 
        currentPage, 
        progressPercentage,
        status,
        finishDate
      };
    }));
  };

  const addReview = (bookId: string, review: Review) => {
    setBooks(prev => prev.map(book => {
      if (book.id !== bookId) return book;
      return { ...book, review, status: 'FINISHED', currentPage: book.totalPages, progressPercentage: 100 };
    }));
  };

  const getBook = (id: string) => books.find(b => b.id === id);

  return (
    <BookContext.Provider value={{ books, addBook, updateStatus, updateProgress, addReview, getBook }}>
      {children}
    </BookContext.Provider>
  );
};

export const useBooks = () => {
  const context = useContext(BookContext);
  if (context === undefined) {
    throw new Error('useBooks must be used within a BookProvider');
  }
  return context;
};