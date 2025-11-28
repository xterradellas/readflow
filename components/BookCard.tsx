import React from 'react';
import { Link } from 'react-router-dom';
import { UserBook } from '../types';

interface BookCardProps {
  book: UserBook;
}

export const BookCard: React.FC<BookCardProps> = ({ book }) => {
  return (
    <Link to={`/book/${book.id}`} className="block h-full">
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 flex gap-4 hover:shadow-lg hover:border-violet-100 transition-all duration-300 items-start h-full group">
        {/* Book Cover */}
        <div className="w-20 h-28 flex-shrink-0 bg-slate-200 rounded-md overflow-hidden shadow-sm relative">
          <img 
            src={book.coverUrl} 
            alt={book.title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        {/* Details */}
        <div className="flex-grow flex flex-col justify-between h-28 py-1 min-w-0">
          <div>
            <h3 className="font-bold text-slate-900 leading-tight mb-1 line-clamp-2 font-heading group-hover:text-violet-700 transition-colors">{book.title}</h3>
            <p className="text-sm text-slate-500 truncate">{book.author}</p>
          </div>

          {/* Progress (Only if started) */}
          {book.status === 'READING' || book.status === 'FINISHED' || book.progressPercentage > 0 ? (
            <div className="w-full">
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
                    <div 
                        className="h-full bg-violet-500 rounded-full transition-all duration-500"
                        style={{ width: `${book.progressPercentage}%` }}
                    />
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium uppercase tracking-wide">
                    <span>{book.currentPage} / {book.totalPages}</span>
                    <span>{book.progressPercentage}%</span>
                </div>
            </div>
          ) : (
            <div className="mt-auto">
               <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide border ${
                 book.status === 'WANT_TO_READ' ? 'bg-slate-50 text-slate-500 border-slate-200' :
                 book.status === 'PAUSED' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                 'bg-slate-50 text-slate-400 border-slate-100'
               }`}>
                 {book.status.replace(/_/g, ' ')}
               </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};