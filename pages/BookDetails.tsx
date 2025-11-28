import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar, Star, Hash, BookType, PenTool, CheckCircle, X, ChevronDown, Percent, Lock, Globe, Plus } from 'lucide-react';
import { useBooks } from '../context/BookContext';
import { useLanguage } from '../context/LanguageContext';
import { BookStatus, UserBook } from '../types';

type ProgressMode = 'PAGES' | 'PERCENTAGE';
type Visibility = 'PUBLIC' | 'PRIVATE';

export const BookDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { getBook, updateStatus, updateProgress, addReview, addBook } = useBooks();
  const { t } = useLanguage();
  
  // Try to find book in library
  const libraryBook = getBook(id || '');
  
  // If not in library, check if passed via router state (Preview Mode)
  const previewBookData = location.state?.book;
  
  // Construct a display book object (either from library or preview)
  const book: UserBook | undefined = libraryBook || (previewBookData ? {
    ...previewBookData,
    status: 'WANT_TO_READ', // Default for preview
    currentPage: 0,
    progressPercentage: 0,
    dateAdded: new Date().toISOString(),
    format: 'Physical',
    genre: 'Non-Fiction'
  } as UserBook : undefined);

  const isPreview = !libraryBook && !!previewBookData;

  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  
  // Progress State
  const [progressMode, setProgressMode] = useState<ProgressMode>('PAGES');
  const [localPage, setLocalPage] = useState(0);
  const [localPercent, setLocalPercent] = useState(0);
  
  // Review State
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('PUBLIC');

  // Initialize progress state when modal opens or book changes
  useEffect(() => {
    if (book) {
      setLocalPage(book.currentPage || 0);
      setLocalPercent(book.progressPercentage || 0);
      if (book.review) {
        setRating(book.review.rating);
        setReviewText(book.review.text);
        setVisibility(book.review.visibility);
      }
    }
  }, [book, isProgressModalOpen, isReviewModalOpen]);


  if (!book) {
     return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-6 text-center">
        <h2 className="text-3xl font-bold text-slate-900 mb-4 font-heading">Book not found</h2>
        <p className="text-slate-500 mb-8 max-w-md">The book you are looking for is not in your library and we couldn't retrieve its details.</p>
        <Link to="/" className="bg-violet-600 text-white px-6 py-3 rounded-full font-bold hover:bg-violet-700 transition-colors flex items-center gap-2">
          <ArrowLeft size={20} /> {t('details.back')}
        </Link>
      </div>
    );
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateStatus(book.id, e.target.value as BookStatus);
  };

  const handleAddToLibrary = () => {
    addBook(book, 'WANT_TO_READ');
    // After adding, force navigate to self to refresh context or just let react re-render
    // Since we use getBook(), it should pick up the new book immediately if context updates
    navigate('/library');
  };

  const handlePageChange = (val: number) => {
    // Clamp value
    let p = Math.max(0, val);
    if (book.totalPages > 0) p = Math.min(p, book.totalPages);
    
    setLocalPage(p);
    // Auto calc percent
    if (book.totalPages > 0) {
      setLocalPercent(Math.round((p / book.totalPages) * 100));
    } else {
      setLocalPercent(0);
    }
  };

  const handlePercentChange = (val: number) => {
    // Clamp value
    let pct = Math.max(0, Math.min(100, val));
    
    setLocalPercent(pct);
    // Auto calc pages
    if (book.totalPages > 0) {
      setLocalPage(Math.round((pct / 100) * book.totalPages));
    }
  };

  const saveProgress = () => {
    // We always save the page number to the context/backend
    updateProgress(book.id, localPage);
    setIsProgressModalOpen(false);
  };

  const saveReview = () => {
    addReview(book.id, {
      rating,
      text: reviewText,
      date: new Date().toISOString(),
      visibility
    });
    setIsReviewModalOpen(false);
  };

  return (
    <div className="w-full bg-white animate-fade-in relative pb-20">
      
      {/* Header / Breadcrumb */}
      <div className="bg-gradient-to-b from-violet-50/30 to-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <Link to={isPreview ? "/search" : "/library"} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors mb-8 font-medium">
            <ArrowLeft size={16} /> {isPreview ? t('search.empty_state') : t('details.back')}
          </Link>
          
          <div className="flex flex-col md:flex-row gap-8 md:gap-12">
             {/* Cover Image */}
            <div className="w-full md:w-56 flex-shrink-0 mx-auto md:mx-0 max-w-[200px]">
               <div className="rounded-lg shadow-2xl overflow-hidden border border-slate-200 aspect-[2/3] bg-slate-200 relative group">
                 {book.coverUrl ? (
                    <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                 ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-300">
                        <BookOpen size={48} />
                    </div>
                 )}
                 {book.status === 'FINISHED' && !isPreview && (
                   <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center backdrop-blur-[1px]">
                     <div className="bg-white/90 rounded-full p-3">
                       <CheckCircle className="text-green-600" size={32} />
                     </div>
                   </div>
                 )}
               </div>
            </div>

            {/* Main Info & Actions */}
            <div className="flex-1 text-center md:text-left">
              {/* Shelf Selector (Hidden in Preview Mode) */}
              {!isPreview ? (
                <div className="mb-4 inline-block relative">
                   <select 
                     value={book.status} 
                     onChange={handleStatusChange}
                     className="appearance-none bg-violet-100 text-violet-900 pl-4 pr-10 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide cursor-pointer hover:bg-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-400 border-none transition-colors"
                   >
                     <option value="WANT_TO_READ">{t('library.tabs.want_to_read')}</option>
                     <option value="READING">{t('library.tabs.reading')}</option>
                     <option value="FINISHED">{t('library.tabs.finished')}</option>
                     <option value="PAUSED">{t('library.tabs.paused')}</option>
                     <option value="DROPPED">{t('library.tabs.dropped')}</option>
                   </select>
                   <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-violet-800 pointer-events-none" />
                </div>
              ) : (
                <div className="mb-4 inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-bold uppercase tracking-wide border border-slate-200">
                   Preview
                </div>
              )}
              
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2 leading-tight font-heading">
                {book.title}
              </h1>
              <p className="text-xl text-slate-500 mb-6 font-medium">
                {t('details.by')} <Link to={`/search?q=${encodeURIComponent(book.author)}`} className="text-slate-800 hover:text-violet-600 underline decoration-slate-300 hover:decoration-violet-300 underline-offset-4 transition-all">{book.author}</Link>
              </p>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 max-w-2xl mx-auto md:mx-0">
                  <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm flex flex-col items-center md:items-start">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{t('details.format')}</span>
                    <div className="flex items-center gap-1.5 text-slate-700 font-semibold text-sm">
                       <BookType size={16} className="text-violet-500" />
                       {book.format}
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm flex flex-col items-center md:items-start">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{t('details.pages')}</span>
                    <div className="flex items-center gap-1.5 text-slate-700 font-semibold text-sm">
                       <Hash size={16} className="text-violet-500" />
                       {book.totalPages}
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm flex flex-col items-center md:items-start">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{t('details.year')}</span>
                    <div className="flex items-center gap-1.5 text-slate-700 font-semibold text-sm">
                       <Calendar size={16} className="text-violet-500" />
                       {book.publicationYear || 'N/A'}
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm flex flex-col items-center md:items-start">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{t('details.rating')}</span>
                    <div className="flex items-center gap-1.5 text-slate-700 font-semibold text-sm">
                       <Star size={16} className="text-yellow-400 fill-yellow-400" />
                       {book.review?.rating ? `${book.review.rating}/10` : '-'}
                    </div>
                  </div>
              </div>

               {/* Primary Actions */}
               <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                 {isPreview ? (
                    <button 
                      onClick={handleAddToLibrary}
                      className="bg-slate-900 hover:bg-violet-600 text-white px-8 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg hover:-translate-y-0.5"
                    >
                      <Plus size={18} /> {t('search.add_to_library')}
                    </button>
                 ) : (
                   <>
                     {book.status === 'READING' && (
                        <button 
                          onClick={() => { 
                            setIsProgressModalOpen(true); 
                            setLocalPage(book.currentPage);
                            setLocalPercent(book.progressPercentage);
                          }}
                          className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-200 hover:-translate-y-0.5"
                        >
                          <BookOpen size={18} /> {t('details.update_progress')}
                        </button>
                     )}
                     
                     {book.status !== 'FINISHED' ? (
                       <button 
                         onClick={() => setIsReviewModalOpen(true)}
                         className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                       >
                         <CheckCircle size={18} /> {t('details.finish_review')}
                       </button>
                     ) : (
                        <button 
                          onClick={() => setIsReviewModalOpen(true)}
                          className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                        >
                          <PenTool size={18} /> {t('details.edit_review')}
                        </button>
                     )}
                   </>
                 )}
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Body */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          
          {/* Main Content: Description & Review */}
          <div className="md:col-span-2 space-y-10">
            {/* Reading Progress Detail (Not in preview) */}
            {book.status === 'READING' && !isPreview && (
              <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex justify-between items-end mb-4">
                    <h3 className="text-lg font-bold text-slate-900 font-heading">{t('details.current_progress')}</h3>
                    <p className="text-xs text-slate-400">
                      {t('details.started_on')} {book.startDate ? new Date(book.startDate).toLocaleDateString() : 'Unknown date'}
                    </p>
                </div>
                
                <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden mb-2">
                  <div 
                    className="h-full bg-violet-500 rounded-full transition-all duration-700 ease-out" 
                    style={{ width: `${book.progressPercentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-slate-500">{t('details.pages')} {book.currentPage} / {book.totalPages}</span>
                  <span className="text-slate-900 font-bold">{book.progressPercentage}% {t('details.complete')}</span>
                </div>
              </section>
            )}

            {/* My Review */}
            {book.review && !isPreview && (
                <section className="bg-gradient-to-br from-violet-50/50 to-white p-8 rounded-2xl border border-violet-100 relative overflow-hidden">
                    <div className="flex items-center gap-2 mb-4">
                        <Star className="fill-yellow-400 text-yellow-400" />
                        <span className="font-bold text-xl text-slate-900">{book.review.rating}/10</span>
                        
                        {/* Visibility Tag */}
                        {book.review.visibility === 'PRIVATE' && (
                          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-xs font-bold border border-slate-200 ml-2">
                            <Lock size={10} /> {t('details.private_tag')}
                          </div>
                        )}

                        <span className="text-slate-400 text-sm ml-auto">
                            {new Date(book.review.date).toLocaleDateString()}
                        </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 font-heading">{t('details.my_review')}</h3>
                    <p className="text-slate-700 leading-relaxed italic font-heading text-lg">
                        "{book.review.text}"
                    </p>
                </section>
            )}

            <section>
              <h3 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2 font-heading">
                {t('details.synopsis')}
              </h3>
              <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed text-lg">
                <p>{book.description || "No description available for this book."}</p>
              </div>
            </section>
          </div>

          {/* Sidebar: Metadata */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm sticky top-24">
               <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
                 {t('details.book_details')}
               </h3>
               <ul className="space-y-4 text-sm">
                 <li className="flex justify-between">
                   <span className="text-slate-400">ISBN</span>
                   <span className="font-mono text-slate-700">{book.isbn || 'N/A'}</span>
                 </li>
                 <li className="flex justify-between">
                   <span className="text-slate-400">Publisher</span>
                   <span className="text-slate-700 font-medium text-right">{book.publisher || 'Unknown'}</span>
                 </li>
                 <li className="flex justify-between">
                   <span className="text-slate-400">Language</span>
                   <span className="text-slate-700 font-medium">{book.language || 'English'}</span>
                 </li>
                 {!isPreview && (
                   <li className="flex justify-between">
                     <span className="text-slate-400">{t('details.added')}</span>
                     <span className="text-slate-700 font-medium">{new Date(book.dateAdded).toLocaleDateString()}</span>
                   </li>
                 )}
               </ul>
            </div>
          </div>
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* Progress Modal */}
      {isProgressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900 font-heading">{t('details.update_progress')}</h3>
              <button onClick={() => setIsProgressModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-8">
              
              {/* Toggle Mode */}
              <div className="flex bg-slate-100 p-1 rounded-xl mb-8">
                <button 
                  onClick={() => setProgressMode('PAGES')}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                    progressMode === 'PAGES' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {t('details.mode_page')}
                </button>
                <button 
                  onClick={() => setProgressMode('PERCENTAGE')}
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                    progressMode === 'PERCENTAGE' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {t('details.mode_percent')}
                </button>
              </div>

              {/* Input Area */}
              <div className="flex items-center justify-center gap-4 mb-8">
                {progressMode === 'PAGES' ? (
                  <>
                    <div className="relative">
                      <input 
                        type="number" 
                        value={localPage}
                        onChange={(e) => handlePageChange(Number(e.target.value))}
                        className="text-4xl font-bold text-center w-32 border-b-2 border-slate-200 focus:border-violet-400 outline-none py-2 text-slate-900 font-heading bg-transparent"
                        min="0"
                        max={book.totalPages}
                      />
                      <span className="text-xs text-slate-400 absolute -bottom-5 left-1/2 -translate-x-1/2 font-medium uppercase tracking-wide">Pages</span>
                    </div>
                    <span className="text-slate-300 text-3xl font-light">/</span>
                    <div className="relative">
                       <span className="text-4xl font-bold text-slate-400 font-heading">{book.totalPages}</span>
                       <span className="text-xs text-slate-300 absolute -bottom-5 left-1/2 -translate-x-1/2 font-medium uppercase tracking-wide">Total</span>
                    </div>
                  </>
                ) : (
                  <div className="relative flex items-center">
                    <input 
                      type="number" 
                      value={localPercent}
                      onChange={(e) => handlePercentChange(Number(e.target.value))}
                      className="text-5xl font-bold text-center w-36 border-b-2 border-slate-200 focus:border-violet-400 outline-none py-2 text-slate-900 font-heading bg-transparent"
                      min="0"
                      max="100"
                    />
                    <Percent size={24} className="text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                )}
              </div>
              
              {/* Helper text showing conversion */}
              <div className="text-center mb-6 text-sm text-slate-500 bg-slate-50 py-2 rounded-lg">
                {progressMode === 'PAGES' 
                  ? `${localPercent}% complete` 
                  : `~${localPage} / ${book.totalPages} pages`
                }
              </div>

              <button 
                onClick={saveProgress}
                className="w-full bg-violet-600 text-white py-3 rounded-xl font-bold hover:bg-violet-700 transition-colors shadow-lg"
              >
                {t('details.update')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900 font-heading">{t('details.finish_review')}</h3>
              <button onClick={() => setIsReviewModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              {/* Rating */}
              <div className="mb-6 text-center">
                <label className="block text-sm font-bold text-slate-700 mb-3">{t('details.rating')} (0-10)</label>
                <div className="flex justify-center gap-1 mb-2">
                  {[...Array(10)].map((_, i) => (
                    <button 
                      key={i}
                      onClick={() => setRating(i + 1)}
                      className={`w-8 h-8 rounded-full text-sm font-bold flex items-center justify-center transition-all ${
                        rating > i ? 'bg-yellow-400 text-slate-900' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <div className="text-xs text-slate-400 font-medium">Selected: {rating}/10</div>
              </div>

              {/* Visibility Selector */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-slate-700 mb-2">{t('details.visibility')}</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setVisibility('PUBLIC')}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border font-bold transition-all ${
                      visibility === 'PUBLIC' 
                        ? 'border-violet-500 bg-violet-50 text-violet-700' 
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Globe size={18} />
                    {t('details.public')}
                  </button>
                  <button
                    onClick={() => setVisibility('PRIVATE')}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border font-bold transition-all ${
                      visibility === 'PRIVATE' 
                        ? 'border-slate-800 bg-slate-100 text-slate-900' 
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Lock size={18} />
                    {t('details.private')}
                  </button>
                </div>
              </div>

              {/* Review Text */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-slate-700 mb-2">{t('details.your_review')}</label>
                <textarea 
                  className="w-full p-4 rounded-xl border border-slate-200 focus:border-violet-400 focus:ring-0 outline-none h-32 text-slate-700 resize-none bg-slate-50"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder={visibility === 'PRIVATE' ? "Write your private notes here..." : "Write your review here..."}
                ></textarea>
              </div>

              <button 
                onClick={saveReview}
                className="w-full bg-violet-600 text-white py-3 rounded-xl font-bold hover:bg-violet-700 transition-colors shadow-lg"
              >
                {t('details.save_review')}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};