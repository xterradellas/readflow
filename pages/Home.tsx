import React, { useState } from 'react';
import { Search, Plus, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { useBooks } from '../context/BookContext';
import { useLanguage } from '../context/LanguageContext';

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { books } = useBooks();
  const { t } = useLanguage();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const currentBooks = books.filter(b => b.status === 'READING');

  return (
    <div className="w-full animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-50 via-fuchsia-50 to-white py-20 px-6 text-center border-b border-violet-100/50">
        
        {/* Background blobs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-40">
           <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-violet-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
           <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-fuchsia-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-6 font-heading tracking-tight leading-tight">
            {t('home.welcome')}, Jane!
          </h1>
          <p className="text-slate-600 mb-10 text-xl font-light max-w-2xl mx-auto leading-relaxed">
            {t('home.subtitle')}
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto relative group">
            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-violet-600 transition-colors pointer-events-none">
              <Search size={22} />
            </div>
            <input
              type="text"
              placeholder={t('home.search_placeholder')}
              className="w-full py-5 pl-16 pr-6 rounded-full bg-white border-2 border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] focus:outline-none focus:border-violet-300 focus:ring-4 focus:ring-violet-100 text-slate-900 placeholder-slate-400 transition-all text-lg font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
        </div>
      </section>

      {/* Currently Reading Section */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-center gap-3 mb-10">
           <BookOpen className="text-violet-600" size={28} />
           <h2 className="text-3xl font-bold text-slate-900 font-heading">{t('home.currently_reading')}</h2>
        </div>
        
        {currentBooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {currentBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 px-4 bg-white rounded-3xl border border-slate-100 shadow-sm text-center">
             {/* Book Illustration */}
             <div className="w-48 h-32 mb-8 relative flex items-center justify-center transform hover:scale-105 transition-transform duration-500">
                <svg width="200" height="150" viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-lg">
                  <path d="M40 40C40 40 90 50 100 120C110 50 160 40 160 40V130C160 130 110 140 100 140C90 140 40 130 40 130V40Z" fill="white" stroke="#E2E8F0" strokeWidth="2" strokeLinejoin="round"/>
                  <path d="M100 140V120" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round"/>
                  {/* Lines Left */}
                  <path d="M60 60H80" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M60 75H85" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M60 90H75" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round"/>
                  {/* Lines Right */}
                  <path d="M120 60H140" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M115 75H140" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M125 90H140" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round"/>
                  {/* Bookmark */}
                  <path d="M130 25V75L135 70L140 75V25H130Z" fill="#8B5CF6" filter="drop-shadow(0 2px 2px rgb(139 92 246 / 0.2))"/>
                </svg>
             </div>
             
             <p className="text-slate-500 mb-8 text-xl max-w-sm font-light">
               {t('home.no_books')}
             </p>
             <button 
               onClick={() => navigate('/search')} 
               className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-3.5 rounded-full font-bold transition-all shadow-lg shadow-violet-200 hover:shadow-violet-300 hover:-translate-y-1 flex items-center gap-2"
             >
               <Plus size={20} /> Start Your Journey
             </button>
          </div>
        )}
      </section>
    </div>
  );
};