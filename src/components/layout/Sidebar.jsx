import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, GraduationCap, BarChart2, Star, Settings as SettingsIcon, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';

const Sidebar = () => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: GraduationCap, label: 'Students', path: '/students' },
        { icon: Users, label: 'Staff', path: '/staff' },
        { icon: BarChart2, label: 'Analytics', path: '/analytics' },
        { icon: Star, label: 'Rankings', path: '/rankings' },
    ];

    return (
        <aside
            className={cn(
                "sticky top-0 left-0 z-40 flex flex-col h-screen transition-all duration-300 border-r border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl",
                collapsed ? "w-20" : "w-64"
            )}
        >
            <div className="flex items-center justify-between p-6">
                <div className={cn("flex items-center gap-3 overflow-hidden", collapsed && "justify-center w-full")}>
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center shadow-lg shadow-primary-500/30 shrink-0">
                        <span className="text-white font-bold text-lg">E</span>
                    </div>
                    {!collapsed && (
                        <h1 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent whitespace-nowrap">
                            EduSmart
                        </h1>
                    )}
                </div>
                {!collapsed && (
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    >
                        <ChevronRight className={cn("w-4 h-4 transition-transform", collapsed && "rotate-180")} />
                    </button>
                )}
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            cn(
                                "relative flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group overflow-hidden",
                                "hover:bg-slate-50 dark:hover:bg-slate-800/50",
                                isActive && "bg-primary-50 dark:bg-primary-900/10 text-primary-600 dark:text-primary-400"
                            )
                        }
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary-500 rounded-r-full shadow-[0_0_12px_rgba(99,102,241,0.5)]" />
                                )}
                                <item.icon
                                    className={cn(
                                        "w-5 h-5 shrink-0 transition-colors duration-200",
                                        isActive
                                            ? "text-primary-600 dark:text-primary-400"
                                            : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                                    )}
                                />
                                {!collapsed && (
                                    <span className={cn(
                                        "font-medium transition-colors duration-200 truncate",
                                        isActive ? "text-primary-700 dark:text-primary-300" : "text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200"
                                    )}>
                                        {item.label}
                                    </span>
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
                <button 
                    onClick={() => navigate('/settings')}
                    className={cn(
                    "flex items-center gap-3 w-full px-3 py-3 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors",
                    collapsed && "justify-center"
                )}>
                    <SettingsIcon className="w-5 h-5" />
                    {!collapsed && <span className="font-medium">Settings</span>}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
