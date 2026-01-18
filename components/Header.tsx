
import React, { useState } from 'react';

interface HeaderProps {
  onSearch: (city: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onSearch }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      onSearch(searchValue.trim());
      setSearchValue('');
      setIsSearchOpen(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
        <div className="flex items-center gap-3 py-4">
          <div className="bg-blue-600 w-9 h-9 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-200">
            M
          </div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-800">
            Mausam<span className="text-blue-600">.</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          {isSearchOpen ? (
            <form onSubmit={handleSearch} className="relative animate-in slide-in-from-right-4 duration-300">
              <input
                autoFocus
                type="text"
                placeholder="Search city in Nepal..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="bg-slate-100 border-none rounded-full px-4 py-2 text-sm w-48 sm:w-64 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
              />
              <button 
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </form>
          ) : (
            <>
              <div className="hidden md:flex items-center gap-6 mr-6">
                <button 
                  onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
                  className="text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors"
                >
                  Forecast
                </button>
                <button 
                  onClick={() => scrollToSection('air-quality')}
                  className="text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors"
                >
                  Air Quality
                </button>
                <button 
                  onClick={() => scrollToSection('mountain-guide')}
                  className="text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors"
                >
                  Mountain Guide
                </button>
              </div>
              <button 
                onClick={() => setIsSearchOpen(true)}
                className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-all active:scale-95 border border-slate-100"
              >
                🔍
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;