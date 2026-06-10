import React from 'react';
import { BookOpen, Moon, Sun } from 'lucide-react';

const Navbar = ({ toggleDarkMode, isDarkMode }) => {
  return (
    <nav className="h-16 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <BookOpen size={24} />
          </div>
          <span className="font-bold text-xl text-gray-900 dark:text-white tracking-tight">
            Ask My Notes
          </span>
        </div>
        
        <div className="flex items-center space-x-4">
          <button 
            onClick={toggleDarkMode}
            className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus:outline-none"
            aria-label="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
