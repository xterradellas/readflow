import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Plus, Loader2, Check, BookOpen, X, Globe } from 'lucide-react';
import { searchBooks, BookSearchResult } from '../services/bookSearchService';
import { useBooks } from '../context/BookContext';
import { useLanguage } from '../context/LanguageContext';
import { BookStatus } from '../types';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const navigate = useNavigate();
  const { books, addBook } = useBooks();
  const { t } = useLanguage();
  
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSearch = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    setActiveDropdown(null);

    // Fetch from Aggregator Service
    const apiResults = await searchBooks(q);
    setResults(apiResults);
    setLoading(false);
  };

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: query });
    handleSearch(query);
  };

  const clearSearch = () => {
    setQuery('');
    const input = document.getElementById('search-input');
    if(input) input.focus();
  };

  const handleAddToLibrary = (e: React.MouseEvent, book: BookSearchResult, status: BookStatus) => {
    e.stopPropagation(); // Prevent card click
    addBook({
      id: book.id,
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl,
      description: book.description,
      totalPages: book.totalPages,
      format: 'Physical',
      isbn: book.isbn,
      publicationYear: book.publicationYear,
      publisher: book.publisher,
      language: book.language
    }, status);
    
    setActiveDropdown(null);
    navigate('/library');
  };

  const handleCardClick = (book: BookSearchResult) => {
    navigate(`/book/${book.id}`, { state: { book } });
  };

  // Check if book exists in library (checking by ID or Title match as fallback)
  const isBookInLibrary = (id: string, title: string) => {
    return books.some(b => b.id === id || b.title.toLowerCase() === title.toLowerCase());
  };

  return (
    <div className="w-full animate-fade-in pb-20">
      {/* Search Header */}
      <div className="bg-white border-b border-slate-100 sticky top-[73px] z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <form onSubmit={onSearchSubmit} className="relative group">
            {/* Icon */}
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-violet-500 transition-colors pointer-events-none">
              <Search size={22} />
            </div>
            
            {/* Input */}
            <input
              id="search-input"
              type="text"
              autoFocus
              placeholder={t('search.placeholder')}
              className="w-full py-4 pl-14 pr-12 rounded-xl bg-white border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-400/20 shadow-sm text-lg font-medium text-slate-900 placeholder-slate-400 transition-all outline-none"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            {/* Actions: Loading or Clear */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {loading ? (
                <Loader2 size={24} className="text-violet-500 animate-spin" />
              ) : query.length > 0 && (
                <button 
                  type="button" 
                  onClick={clearSearch}
                  className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-full hover:bg-slate-100"
                  aria-label="Clear search"
                >
                   <X size={18} />
                </button>
              )}
            </div>
          </form>
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
              Sources: Google Books, Open Library <Globe size={10} />
            </span>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-4xl mx-auto px-6 py-10">
        {!searched && (
           <div className="text-center py-20 opacity-50">
             <Search size={48} className="mx-auto mb-4 text-slate-300" />
             <p className="text-xl font-medium text-slate-400">{t('search.empty_state')}</p>
           </div>
        )}

        {searched && results.length === 0 && !loading && (
           <div className="text-center py-20">
             <p className="text-lg text-slate-500">{t('search.no_results')} "{query}".</p>
           </div>
        )}

        <div className="space-y-4">
          {results.map((book) => {
            const inLibrary = isBookInLibrary(book.id, book.title);
            const hasCover = book.coverUrl && book.coverUrl.length > 0;

            return (
              <div 
                key={book.id} 
                onClick={() => handleCardClick(book)}
                className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex gap-5 hover:border-violet-300 transition-colors group relative cursor-pointer"
              >
                {/* Cover */}
                <div className="w-24 h-36 bg-slate-100 rounded-lg flex-shrink-0 overflow-hidden flex items-center justify-center border border-slate-200 relative">
                  {hasCover ? (
                    <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpen className="text-slate-300" size={32} />
                  )}
                  {/* Source Badge (Debug/Info) */}
                  <div className="absolute bottom-0 right-0 bg-slate-900/10 text-[9px] px-1 text-slate-600 font-medium backdrop-blur-sm rounded-tl-md">
                    {book.source === 'GoogleBooks' ? 'GB' : 'OL'}
                  </div>
                </div>

                {/* Info */}
                <div className="flex-grow flex flex-col justify-between py-1 min-w-0">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 leading-tight truncate pr-2 font-heading" title={book.title}>{book.title}</h3>
                    <p className="text-slate-600 font-medium truncate mt-1">{book.author}</p>
                    <p className="text-sm text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                      {book.description || "No description available."}
                    </p>
                    <div className="flex gap-4 mt-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">
                      {book.publicationYear > 0 && <span>{book.publicationYear}</span>}
                      {book.totalPages > 0 && <span className="flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-slate-300"></span>{book.totalPages} pages</span>}
                    </div>
                  </div>
                  
                  {/* Action Button */}
                  <div className="flex items-center gap-3 mt-4 relative">
                    {inLibrary ? (
                       <button className="bg-green-50 text-green-700 px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 cursor-default border border-green-100">
                         <Check size={18} /> {t('search.in_library')}
                       </button>
                    ) : (
                       <div className="relative">
                         <button 
                           onClick={(e) => { e.stopPropagation(); setActiveDropdown(activeDropdown === book.id ? null : book.id); }}
                           className="bg-slate-900 hover:bg-violet-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-all shadow-md hover:shadow-lg transform active:scale-95"
                         >
                           <Plus size={18} /> {t('search.add_to_library')}
                         </button>
                         
                         {activeDropdown === book.id && (
                           <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-fade-in ring-1 ring-black/5">
                             <div className="p-1.5 space-y-0.5">
                               <button onClick={(e) => handleAddToLibrary(e, book, 'WANT_TO_READ')} className="block w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-800 rounded-lg transition-colors">{t('library.tabs.want_to_read')}</button>
                               <button onClick={(e) => handleAddToLibrary(e, book, 'READING')} className="block w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-800 rounded-lg transition-colors">{t('library.tabs.reading')}</button>
                               <button onClick={(e) => handleAddToLibrary(e, book, 'FINISHED')} className="block w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-800 rounded-lg transition-colors">{t('library.tabs.finished')}</button>
                             </div>
                           </div>
                         )}
                       </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};