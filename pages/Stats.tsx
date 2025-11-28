import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { ArrowUp, Calendar } from 'lucide-react';
import { ProgressBar } from '../components/ProgressBar';
import { useBooks } from '../context/BookContext';
import { useLanguage } from '../context/LanguageContext';
import { UserBook } from '../types';

export const StatsPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'this_year' | 'last_year' | 'all_time'>('this_year');
  const { books } = useBooks();
  const { t } = useLanguage();

  // --- Calculations ---

  const finishedBooks = useMemo(() => books.filter(b => b.status === 'FINISHED'), [books]);

  // 1. Monthly Breakdown (Mock logic for months since dates are ISO strings)
  const monthData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = months.map(m => ({ name: m, count: 0 }));
    
    finishedBooks.forEach(b => {
      if (b.finishDate) {
        const date = new Date(b.finishDate);
        if (timeRange === 'this_year' && date.getFullYear() !== new Date().getFullYear()) return;
        
        data[date.getMonth()].count += 1;
      }
    });

    // Fallback for visual demo
    if (finishedBooks.length <= 2) {
       return [
          { name: 'Jan', count: 2 }, { name: 'Feb', count: 1 }, { name: 'Mar', count: 4 },
          { name: 'Apr', count: 0 }, { name: 'May', count: 1 }, { name: 'Jun', count: 2 },
          { name: 'Jul', count: 3 }, { name: 'Aug', count: 1 }, { name: 'Sep', count: 0 },
          { name: 'Oct', count: 2 }, { name: 'Nov', count: 1 }, { name: 'Dec', count: 0 }
       ];
    }
    return data;
  }, [finishedBooks, timeRange]);

  // 2. Genre Distribution
  const genreData = useMemo(() => {
    const counts: Record<string, number> = { 'Non-Fiction': 0, 'Sci-Fi': 0, 'Fantasy': 0, 'Mystery': 0 };
    
    books.forEach(b => {
       const g = b.genre || 'Non-Fiction';
       counts[g] = (counts[g] || 0) + 1;
    });

    const total = books.length || 1;
    return [
      { name: 'Non-Fiction', value: Math.round((counts['Non-Fiction'] || 0) / total * 100), color: '#8b5cf6' }, // violet-500
      { name: 'Sci-Fi', value: Math.round((counts['Sci-Fi'] || 0) / total * 100), color: '#1e1b4b' }, // indigo-950
      { name: 'Fantasy', value: Math.round((counts['Fantasy'] || 0) / total * 100), color: '#c4b5fd' }, // violet-300
      { name: 'Mystery', value: Math.round((counts['Mystery'] || 0) / total * 100), color: '#e0e7ff' } // indigo-100
    ].filter(d => d.value > 0);
  }, [books]);

  // 3. Format Breakdown
  const formatStats = useMemo(() => {
    const counts = { Physical: 0, Ebook: 0, Audiobook: 0 };
    finishedBooks.forEach(b => {
      if (b.format) counts[b.format]++;
    });
    const total = finishedBooks.length || 1;
    return {
      Physical: Math.round((counts.Physical / total) * 100),
      Ebook: Math.round((counts.Ebook / total) * 100),
      Audiobook: Math.round((counts.Audiobook / total) * 100),
    };
  }, [finishedBooks]);

  // 4. Book Length
  const lengthStats = useMemo(() => {
    let short = 0, medium = 0, long = 0;
    finishedBooks.forEach(b => {
      if (b.totalPages < 300) short++;
      else if (b.totalPages < 500) medium++;
      else long++;
    });
    const total = finishedBooks.length || 1;
    return {
      short: Math.round((short / total) * 100),
      medium: Math.round((medium / total) * 100),
      long: Math.round((long / total) * 100),
    };
  }, [finishedBooks]);


  return (
    <div className="w-full animate-fade-in">
      {/* Header Section */}
      <section className="bg-gradient-to-b from-violet-50/50 to-transparent py-12 px-6 border-b border-slate-100">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-end gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-3 font-heading">
              {t('stats.title')}
            </h1>
            <p className="text-slate-500 text-lg">
              {t('stats.subtitle')} {t(`stats.ranges.${timeRange}`)}.
            </p>
          </div>

          <div className="bg-white p-1 rounded-full border border-slate-200 flex text-sm font-medium text-slate-600 shadow-sm">
            {['this_year', 'last_year', 'all_time'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range as any)}
                className={`px-5 py-2 rounded-full transition-all ${
                  timeRange === range 
                    ? 'bg-violet-600 text-white shadow-md' 
                    : 'hover:bg-violet-50 hover:text-violet-900'
                }`}
              >
                {t(`stats.ranges.${range}`)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Books Finished per Month */}
          <div className="bg-white p-8 rounded-xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h2 className="text-xl font-bold text-slate-900 font-heading">{t('stats.monthly')}</h2>
                <p className="text-sm text-slate-500 mt-1">{finishedBooks.length} {t('stats.books_finished')}</p>
              </div>
              <div className="flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-100">
                <ArrowUp size={14} />
                12% vs last year
              </div>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthData}>
                  <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#94A3B8', fontSize: 12}}
                      dy={10}
                  />
                  <Tooltip 
                      cursor={{fill: '#F8FAFC'}} 
                      contentStyle={{
                          borderRadius: '12px', 
                          border: '1px solid #E2E8F0', 
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                          backgroundColor: '#fff'
                      }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 4, 4]}>
                    {monthData.map((entry, index) => (
                      <Cell 
                          key={`cell-${index}`} 
                          fill={entry.count >= 3 ? '#8b5cf6' : '#E2E8F0'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Genre Distribution */}
          <div className="bg-white p-8 rounded-xl border border-slate-100 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-8 font-heading">{t('stats.genre')}</h2>
            <div className="h-64 w-full relative flex items-center justify-center mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genreData}
                    innerRadius={75}
                    outerRadius={95}
                    paddingAngle={2}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                    cornerRadius={4}
                  >
                    {genreData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Center Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">{t('stats.top_genre')}</span>
                  <span className="text-2xl font-bold text-slate-900 font-heading">{genreData[0]?.name || 'N/A'}</span>
              </div>
            </div>
            
            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
              {genreData.map((genre) => (
                  <div key={genre.name} className="flex items-center gap-2 text-sm font-medium text-slate-600">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: genre.color }}></div>
                      <span>{genre.name} ({genre.value}%)</span>
                  </div>
              ))}
            </div>
          </div>

          {/* Format Breakdown */}
          <div className="bg-white p-8 rounded-xl border border-slate-100 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-8 font-heading">{t('stats.format')}</h2>
            <div className="space-y-8">
              <ProgressBar label="eBook" value={formatStats.Ebook} colorClass="bg-violet-900" />
              <ProgressBar label="Audiobook" value={formatStats.Audiobook} colorClass="bg-violet-400" />
              <ProgressBar label="Physical" value={formatStats.Physical} colorClass="bg-slate-300" />
            </div>
          </div>

          {/* Book Length & Reading Pace Split */}
          <div className="flex flex-col gap-8">
            {/* Book Length */}
            <div className="bg-white p-8 rounded-xl border border-slate-100 shadow-sm flex-1">
               <h2 className="text-xl font-bold text-slate-900 mb-6 font-heading">{t('stats.length')}</h2>
               <div className="flex justify-between items-end pt-4">
                   <div className="text-center w-1/3">
                       <span className="block text-3xl font-extrabold text-slate-900 font-heading">{lengthStats.short}%</span>
                       <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1 block">Short</span>
                   </div>
                   <div className="text-center w-1/3 border-l border-slate-100 border-r">
                       <span className="block text-3xl font-extrabold text-violet-600 font-heading">{lengthStats.medium}%</span>
                       <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1 block">Medium</span>
                   </div>
                   <div className="text-center w-1/3">
                       <span className="block text-3xl font-extrabold text-slate-900 font-heading">{lengthStats.long}%</span>
                       <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1 block">Long</span>
                   </div>
               </div>
            </div>

            {/* Reading Pace (Mock calculation for MVP) */}
            <div className="bg-white p-8 rounded-xl border border-slate-100 shadow-sm flex-1 flex flex-col justify-center items-center text-center">
                <div className="mb-2 flex items-center gap-2 text-slate-500 font-medium">
                  <Calendar size={18} />
                  <span>{t('stats.pace')}</span>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold text-slate-900 tracking-tight font-heading">38</span>
                    <span className="text-xl text-slate-400 font-medium">{t('stats.pages_day')}</span>
                </div>
                <div className="mt-4 flex items-center gap-1 text-green-600 text-sm font-bold bg-green-50 px-3 py-1 rounded-full">
                     <ArrowUp size={14} />
                     2% vs last month
                </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};