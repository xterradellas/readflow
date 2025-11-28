import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Menu, X, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Language } from '../types';

interface NavbarProps {
  activePath: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activePath }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const MobileLink = ({ to, label, isActive }: { to: string, label: string, isActive: boolean }) => (
    <Link 
      to={to} 
      onClick={() => setIsMenuOpen(false)}
      className={`block py-4 text-lg font-medium border-b border-slate-100 last:border-0 ${isActive ? 'text-violet-900 font-bold' : 'text-slate-600'}`}
    >
      {label}
    </Link>
  );

  const isActive = (path: string) => activePath === path;

  return (
    <nav className="w-full bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
      <div className="py-4 px-6 md:px-12 flex items-center justify-between">
        {/* Left: Logo */}
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2 group" onClick={() => setIsMenuOpen(false)}>
            <div className="text-violet-600 group-hover:text-violet-700 transition-colors">
              <BookOpen size={26} strokeWidth={2.5} />
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900 font-heading">
              Readflow
            </span>
          </Link>
        </div>

        {/* Center: Desktop Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link 
            to="/" 
            className={`hover:text-violet-900 transition-colors ${isActive('/') ? 'text-violet-900 font-bold' : ''}`}
          >
            {t('nav.home')}
          </Link>
          <Link 
            to="/library" 
            className={`hover:text-violet-900 transition-colors ${isActive('/library') ? 'text-violet-900 font-bold' : ''}`}
          >
            {t('nav.library')}
          </Link>
          <Link 
            to="/search" 
            className={`hover:text-violet-900 transition-colors ${isActive('/search') ? 'text-violet-900 font-bold' : ''}`}
          >
            {t('nav.search')}
          </Link>
          <Link 
            to="/stats" 
            className={`hover:text-violet-900 transition-colors ${isActive('/stats') ? 'text-violet-900 font-bold' : ''}`}
          >
            {t('nav.stats')}
          </Link>
        </div>

        {/* Right: User Profile & Mobile Toggle */}
        <div className="flex items-center gap-4">
          
          {/* Language Picker */}
          <div className="hidden md:flex items-center relative group">
            <Globe size={18} className="text-slate-400 absolute left-2 pointer-events-none" />
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="appearance-none pl-8 pr-4 py-1.5 rounded-full border border-slate-200 text-sm font-medium text-slate-600 bg-white hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-400 cursor-pointer"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="ca">Català</option>
              <option value="eu">Euskara</option>
              <option value="gl">Galego</option>
            </select>
          </div>

          <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-sm cursor-pointer hover:bg-violet-200 transition-colors border border-violet-200">
              JD
          </div>
          
          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-slate-600 hover:text-slate-900 focus:outline-none p-1"
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-6 py-2 absolute left-0 w-full shadow-lg min-h-screen z-50">
          <div className="flex flex-col">
            <MobileLink to="/" label={t('nav.home')} isActive={isActive('/')} />
            <MobileLink to="/library" label={t('nav.library')} isActive={isActive('/library')} />
            <MobileLink to="/search" label={t('nav.search')} isActive={isActive('/search')} />
            <MobileLink to="/stats" label={t('nav.stats')} isActive={isActive('/stats')} />
            
            <div className="mt-4 pt-4 border-t border-slate-100">
               <label className="block text-sm font-bold text-slate-500 mb-2">Language</label>
               <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="w-full p-3 rounded-lg border border-slate-200 text-slate-700 bg-slate-50"
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="ca">Català</option>
                  <option value="eu">Euskara</option>
                  <option value="gl">Galego</option>
                </select>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};