import React from 'react';
import { NavLink } from 'react-router-dom'; // We'll need to install react-router-dom
import { LayoutDashboard, Users, GraduationCap, BarChart2, Star, Filter, Settings, BookOpen } from 'lucide-react';
import { cn } from '../../utils/cn';

const Sidebar = () => {
    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: GraduationCap, label: 'Students', path: '/students' },
        { icon: Users, label: 'Staff', path: '/staff' },
        { icon: BarChart2, label: 'Analytics', path: '/analytics' },
        { icon: Star, label: 'Rankings', path: '/rankings' },
    ];

    return (
        <aside className="w-64 h-screen sticky top-0 left-0 flex flex-col glass-card m-4 my-4 ml-4 border-r-0 rounded-2xl overflow-hidden">
            <div className="p-6 flex items-center gap-3 border-b border-white/20">
                <div className="p-2 bg-primary-600 rounded-lg shadow-lg shadow-primary-500/30">
                    <BookOpen className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-primary-700 to-primary-500 bg-clip-text text-transparent">
                    EduSmart
                </h1>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                                isActive
                                    ? "bg-primary-50 text-primary-700 shadow-sm font-medium"
                                    : "text-slate-600 hover:bg-white/50 hover:text-slate-900"
                            )
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon
                                    className={cn(
                                        "w-5 h-5 transition-colors",
                                        isActive ? "text-primary-600" : "text-slate-400 group-hover:text-slate-600"
                                    )}
                                />
                                <span>{item.label}</span>
                                {isActive && (
                                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-white/20">
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-lg">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                        <span className="text-sm font-bold">A</span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">Admin User</p>
                        <p className="text-xs text-slate-300 truncate">admin@univ.edu</p>
                    </div>
                    <Settings className="w-4 h-4 text-slate-400 cursor-pointer hover:text-white transition-colors" />
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
