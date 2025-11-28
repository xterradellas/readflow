import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/Home';
import { StatsPage } from './pages/Stats';
import { BookDetailsPage } from './pages/BookDetails';
import { LibraryPage } from './pages/Library';
import { SearchPage } from './pages/Search';
import { BookProvider } from './context/BookContext';
import { LanguageProvider } from './context/LanguageContext';

const AppContent: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col text-slate-900 font-sans">
      <Navbar activePath={location.pathname} />
      <main className="flex-grow bg-slate-50/50">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/book/:id" element={<BookDetailsPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <BookProvider>
        <HashRouter>
          <AppContent />
        </HashRouter>
      </BookProvider>
    </LanguageProvider>
  );
}