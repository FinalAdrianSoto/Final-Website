import { motion, AnimatePresence } from 'motion/react';
import { Search, Moon, Sun, Menu } from 'lucide-react';
import * as React from 'react';
import { useState } from 'react';

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  onClick: () => void;
}

interface NavbarProps {
  isDark: boolean;
  isSerif: boolean;
  toggleTheme: () => void;
  toggleSerif: () => void;
  onMenuClick: () => void;
  onSearch: (query: string) => void;
  onNavigate: (section: string) => void;
  searchItems?: SearchItem[];
}

export default function Navbar({ isDark, isSerif, toggleTheme, toggleSerif, onMenuClick, onSearch, onNavigate, searchItems = [] }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  const matchingItems = searchItems.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 6);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 h-20 flex items-center justify-between px-6 md:px-12 transition-colors duration-500 pointer-events-auto ${
        isDark ? 'bg-black/80' : 'bg-white/80'
      } backdrop-blur-md border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}
    >
      {/* Left: Menu */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className={`p-2 rounded-full transition-colors ${
            isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-black/5 text-black'
          }`}
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Center: Tabs & Logo */}
      <div className="hidden md:flex items-center gap-4 lg:gap-8 xl:gap-12">
        <div className="flex gap-4 lg:gap-6 xl:gap-8">
          <NavLink label="Photography" onClick={() => onNavigate('photography')} isDark={isDark} isSerif={isSerif} />
          <NavLink label="Architecture" onClick={() => onNavigate('architecture')} isDark={isDark} isSerif={isSerif} />
        </div>

        <div className="flex flex-col items-center cursor-pointer group" onClick={() => onNavigate('home')}>
          <div className="relative">
            <img
              src="https://drive.google.com/thumbnail?id=1fkrLHxiWiTbLgWJei0HRX3wr-AIBak6L&sz=s400"
              alt="AS Logo"
              className={`h-10 w-auto transition-all duration-500 ${isDark ? 'invert brightness-200 mix-blend-screen' : 'mix-blend-multiply'}`}
              referrerPolicy="no-referrer"
            />
          </div>
          <span className={`text-[8px] tracking-[0.3em] uppercase mt-1 transition-colors ${isDark ? 'text-white/60' : 'text-black/60'} ${isSerif ? 'font-serif italic' : 'font-display'}`}>
            digital studio
          </span>
        </div>

        <div className="flex gap-4 lg:gap-6 xl:gap-8 md:mr-16 lg:mr-20 xl:mr-0">
          <NavLink label="Contact" onClick={() => onNavigate('contact')} isDark={isDark} isSerif={isSerif} />
        </div>
      </div>

      {/* Mobile Logo */}
      <div className="md:hidden flex flex-col items-center" onClick={() => onNavigate('home')}>
        <img
          src="https://drive.google.com/thumbnail?id=1fkrLHxiWiTbLgWJei0HRX3wr-AIBak6L&sz=s400"
          alt="AS Logo"
          className={`h-8 w-auto transition-all duration-500 ${isDark ? 'invert brightness-200 mix-blend-screen' : 'mix-blend-multiply'}`}
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Right: Theme & Search */}
      <div className="flex items-center gap-2 md:gap-4">
        <button
          onClick={toggleSerif}
          className={`px-3 py-1 rounded-full text-[10px] tracking-widest uppercase transition-colors border ${
            isSerif 
              ? `${isDark ? 'bg-[#e6007e] border-[#e6007e]' : 'bg-pink-accent border-pink-accent'} text-white` 
              : isDark ? 'text-white border-white/20 hover:border-[#e6007e]/50' : 'text-black border-black/20 hover:border-pink-accent/50'
          }`}
        >
          {isSerif ? 'Serif' : 'Sans'}
        </button>

        <button
          onClick={toggleTheme}
          className={`p-2 rounded-full transition-colors ${
            isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-black/5 text-black'
          }`}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div 
          className="relative hidden lg:block"
          onFocus={() => setIsSearchFocused(true)}
          onBlur={(e) => {
            // Delay closing to allow clicking on results
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setTimeout(() => setIsSearchFocused(false), 200);
            }
          }}
        >
          <form onSubmit={handleSearch}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className={`pl-10 pr-4 py-2 rounded-full text-sm outline-none transition-all w-32 focus:w-48 ${
                isDark
                  ? `bg-white/10 text-white placeholder:text-white/40 border-white/20 focus:border-[${isDark ? '#e6007e' : '#e63988'}]`
                  : `bg-black/5 text-black placeholder:text-black/40 border-black/10 focus:border-[${isDark ? '#e6007e' : '#e63988'}]`
              } border`}
            />
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/40' : 'text-black/40'}`} size={16} />
          </form>
          
          <AnimatePresence>
            {isSearchFocused && searchQuery && matchingItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`absolute top-full right-0 mt-2 w-64 p-2 rounded-xl border ${isDark ? 'bg-black/90 border-white/10 text-white' : 'bg-white/95 border-black/10 text-black'} shadow-2xl backdrop-blur-xl pointer-events-auto`}
              >
                {matchingItems.map(item => (
                  <div
                    key={item.id}
                    onClick={() => {
                      item.onClick();
                      setSearchQuery('');
                      setIsSearchFocused(false);
                    }}
                    className={`p-3 cursor-pointer rounded-lg transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-black/5'} flex flex-col gap-1`}
                  >
                    <span className="text-sm font-medium">{item.title}</span>
                    <span className={`text-xs ${isDark ? 'text-white/50' : 'text-black/50'} uppercase tracking-widest ${isSerif ? 'font-serif italic' : 'font-sans'}`}>{item.subtitle}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.nav>
  );
}

function NavLink({ label, onClick, isDark, isSerif }: { label: string; onClick: () => void; isDark: boolean; isSerif: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`text-sm ${isSerif ? 'font-serif italic' : 'font-display'} tracking-widest uppercase transition-colors relative group ${
        isDark ? 'text-gray-400 hover:text-[#e6007e]' : 'text-gray-500 hover:text-pink-accent'
      }`}
    >
      {label}
      <span className={`absolute -bottom-1 left-0 w-0 h-[1px] ${isDark ? 'bg-[#e6007e]' : 'bg-pink-accent'} transition-all group-hover:w-full`} />
    </button>
  );
}
