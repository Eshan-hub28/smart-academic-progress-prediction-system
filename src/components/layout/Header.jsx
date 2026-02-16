
import React from 'react';
import { useLocation } from 'react-router-dom';
import { Moon, Sun, Search, Bell } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const Header = () => {
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();

    // Get current page title based on path
    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/') return 'Dashboard';
        return path.substring(1).charAt(0).toUpperCase() + path.slice(2);
    };

    return (
        <header className="sticky top-0 z-30 flex items-center justify-between px-8 py-4 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border-b border-white/20 dark:border-slate-800 transition-colors duration-300">
            <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent capitalize">
                    {location.pathname === '/' ? 'Dashboard' : location.pathname.split('/')[1]}
                </h2>
            </div>

            <div className="flex items-center gap-6">
                {/* Search Bar */}
                <div className="relative hidden md:block group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="pl-10 pr-4 py-2 w-64 bg-slate-100 dark:bg-slate-800 border border-transparent focus:bg-white dark:focus:bg-slate-800 focus:border-primary-500 rounded-full text-sm outline-none transition-all duration-300 shadow-sm focus:shadow-md"
                    />
                </div>

                <div className="flex items-center gap-4">
                    <button className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900"></span>
                    </button>

                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors rotate-0 hover:rotate-12 duration-300 ease-in-out"
                    >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>

                    <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-violet-500 flex items-center justify-center text-white font-semibold text-sm shadow-md ring-2 ring-white dark:ring-slate-800">
                            A
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
