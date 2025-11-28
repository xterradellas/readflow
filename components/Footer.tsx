import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 py-10 border-t border-slate-100 bg-slate-50">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <div className="flex flex-wrap justify-center gap-8 text-sm text-slate-500 mb-8 font-medium">
          <a href="#" className="hover:text-slate-800 transition-colors">About Us</a>
          <a href="#" className="hover:text-slate-800 transition-colors">Contact</a>
          <a href="#" className="hover:text-slate-800 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-slate-800 transition-colors">Terms of Service</a>
        </div>
        <div className="text-slate-400 text-sm">
          © 2024 Booksread. All rights reserved.
        </div>
      </div>
    </footer>
  );
};