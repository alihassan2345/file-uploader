import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Sun, 
  Moon, 
  User, 
  LogIn 
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ onSearchChange }) => {
  const { darkMode, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchValue(value);
    onSearchChange(value);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-morphism border-none shadow-none bg-white/50 dark:bg-slate-950/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform">
              <span className="text-white font-black text-2xl">L</span>
            </div>
            <span className="text-xl font-bold tracking-tight hidden sm:block">LibHub</span>
          </Link>

          <div className="flex-1 max-w-md mx-8 hidden md:block">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={18} />
              <input
                type="text"
                value={searchValue}
                onChange={handleSearch}
                placeholder="Search files, books, notes..."
                className="w-full bg-slate-100 dark:bg-slate-900/50 border border-transparent focus:border-primary-500/50 focus:bg-white dark:focus:bg-slate-900 rounded-2xl py-2.5 pl-11 pr-4 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Theme"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            {user ? (
              <Link
                to="/admin"
                className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-primary-500/30 hover:bg-primary-700 active:scale-95 transition-all"
              >
                <User size={18} />
                <span className="hidden sm:inline">Admin Panel</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-5 py-2.5 rounded-xl font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all"
              >
                <LogIn size={18} />
                <span className="hidden sm:inline">Admin Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
