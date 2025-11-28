import React, { useState } from 'react';
import { BookCard } from '../components/BookCard';
import { BookStatus } from '../types';
import { useBooks } from '../context/BookContext';
import { useLanguage } from '../context/LanguageContext';
import { LayoutGrid, Bookmark, BookOpen, PartyPopper, Hourglass, Frown } from 'lucide-react';

type TabStatus = 'ALL' | BookStatus;

export const LibraryPage: React.FC = () => {
  const { books } = useBooks();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabStatus>('ALL');

  // Configuration for each tab's visual style
  const tabConfig: Record<TabStatus, { 
    icon: React.ElementType, 
    activeClass: string, 
    inactiveClass: string,
    iconColor: string
  }> = {
    ALL: {
      icon: LayoutGrid,
      activeClass: 'bg-slate-800 text-white shadow-slate-200',
      inactiveClass: 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50',
      iconColor: 'text-slate-500'
    },
    WANT_TO_READ: {
      icon: Bookmark,
      activeClass: 'bg-rose-500 text-white shadow-rose-200',
      inactiveClass: 'bg-rose-50 text-rose-700 border-rose-100 hover:border-rose-200 hover:bg-rose-100',
      iconColor: 'text-rose-500'
    },
    READING: {
      icon: BookOpen,
      activeClass: 'bg-sky-500 text-white shadow-sky-200',
      inactiveClass: 'bg-sky-50 text-sky-700 border-sky-100 hover:border-sky-200 hover:bg-sky-100',
      iconColor: 'text-sky-500'
    },
    FINISHED: {
      icon: PartyPopper,
      activeClass: 'bg-emerald-500 text-white shadow-emerald-200',
      inactiveClass: 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:border-emerald-200 hover:bg-emerald-100',
      iconColor: 'text-emerald-500'
    },
    PAUSED: {
      icon: Hourglass,
      activeClass: 'bg-violet-500 text-white shadow-violet-200',
      inactiveClass: 'bg-violet-50 text-violet-700 border-violet-100 hover:border-violet-200 hover:bg-violet-100',
      iconColor: 'text-violet-500'
    },
    DROPPED: {
      icon: Frown,
      activeClass: 'bg-orange-500 text-white shadow-orange-200',
      inactiveClass: 'bg-orange-50 text-orange-700 border-orange-100 hover:border-orange-200 hover:bg-orange-100',
      iconColor: 'text-orange-500'
    },
  };

  const tabs: { id: TabStatus; label: string }[] = [
    { id: 'ALL', label: t('library.tabs.all') },
    { id: 'WANT_TO_READ', label: t('library.tabs.want_to_read') },
    { id: 'READING', label: t('library.tabs.reading') },
    { id: 'FINISHED', label: t('library.tabs.finished') },
    { id: 'PAUSED', label: t('library.tabs.paused') },
    { id: 'DROPPED', label: t('library.tabs.dropped') },
  ];

  const filteredBooks = activeTab === 'ALL' 
    ? books 
    : books.filter(book => book.status === activeTab);

  return (
    <div className="w-full animate-fade-in">
      {/* Header */}
      <section className="bg-gradient-to-b from-violet-50/50 to-transparent py-12 px-6 border-b border-slate-100">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-3 font-heading">
            {t('library.title')}
          </h1>
          <p className="text-slate-500 text-lg font-light">
            {t('library.subtitle')}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-6xl mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="flex overflow-x-auto pb-6 pt-2 mb-6 gap-3 no-scrollbar snap-x">
          {tabs.map((tab) => {
            const config = tabConfig[tab.id];
            const Icon = config.icon;
            const count = tab.id === 'ALL' ? books.length : books.filter(b => b.status === tab.id).length;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`snap-start flex-shrink-0 px-5 py-3 rounded-2xl text-sm font-bold whitespace-nowrap transition-all duration-300 flex items-center gap-3 border ${
                  isActive
                    ? `${config.activeClass} shadow-lg scale-105 border-transparent`
                    : `${config.inactiveClass} hover:shadow-sm`
                }`}
              >
                <Icon size={18} className={isActive ? 'text-white' : config.iconColor} />
                <span>{tab.label}</span>
                <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] min-w-[20px] text-center ${
                  isActive 
                    ? 'bg-white/20 text-white' 
                    : 'bg-white/60 text-slate-600 mix-blend-multiply'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
          {filteredBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>

        {filteredBooks.length === 0 && (
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-slate-200 mx-auto max-w-2xl">
             <div className="inline-block p-6 rounded-full bg-slate-50 text-slate-300 mb-6">
               <LayoutGrid size={48} strokeWidth={1.5} />
             </div>
             <h3 className="text-lg font-bold text-slate-900 mb-2 font-heading">No books here yet</h3>
             <p className="text-slate-500 font-medium mb-6 max-w-xs mx-auto">{t('library.empty')}</p>
          </div>
        )}
      </section>
    </div>
  );
};