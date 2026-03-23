import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { Save, Lock, User, AtSign, Settings as SettingsIcon, Bell, Shield, Key } from 'lucide-react';

const Settings = () => {
    const { user } = useAuth();
    const { theme, toggleTheme } = useTheme();
    
    const [name, setName] = useState('Current User');
    const [email, setEmail] = useState(user?.email || '');
    const [notifications, setNotifications] = useState(true);
    const [saving, setSaving] = useState(false);

    const handleSave = (e) => {
        e.preventDefault();
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            alert("Settings successfully saved!");
        }, 800);
    };

    return (
        <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                    Account Settings
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your preferences and security</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left side quick links/status */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800">
                        <div className="flex flex-col items-center justify-center space-y-4">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg text-white text-3xl font-bold">
                                {email?.charAt(0).toUpperCase()}
                            </div>
                            <div className="text-center">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white">{email}</h3>
                                <p className="text-sm font-medium px-2 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-full inline-block mt-2 capitalize">
                                    {user?.role || 'Staff'} Access
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xl border border-slate-200 dark:border-slate-800 space-y-2">
                        <button className="w-full flex items-center gap-3 px-4 py-3 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 font-medium rounded-xl transition-colors">
                            <User className="w-5 h-5" /> Profile Settings
                        </button>
                        <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 font-medium rounded-xl transition-colors">
                            <Shield className="w-5 h-5" /> Security
                        </button>
                        <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 font-medium rounded-xl transition-colors">
                            <Bell className="w-5 h-5" /> Notifications
                        </button>
                    </div>
                </div>

                {/* Right side form */}
                <div className="lg:col-span-2 space-y-6">
                    <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 shadow-xl border border-slate-200 dark:border-slate-800">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                            <SettingsIcon className="w-5 h-5 text-indigo-500" /> General Preferences
                        </h3>
                        
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Display Name</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <User className="w-4 h-4 text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 dark:text-white transition-all shadow-sm"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <AtSign className="w-4 h-4 text-slate-400" />
                                        </div>
                                        <input
                                            type="email"
                                            value={email}
                                            disabled
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400 cursor-not-allowed opacity-70"
                                        />
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Email cannot be changed directly.</p>
                                </div>
                            </div>

                            <hr className="border-slate-100 dark:border-slate-800" />

                            <div className="space-y-4 flex flex-col items-start">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Appearance</h4>
                                <button 
                                    type="button"
                                    onClick={toggleTheme}
                                    className="flex items-center gap-3 px-5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                >
                                    Toggle Interface Theme
                                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-900 rounded text-xs text-slate-500">
                                        Currently: {theme}
                                    </span>
                                </button>
                            </div>

                            <hr className="border-slate-100 dark:border-slate-800" />
                            
                            <div className="space-y-4">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Security</h4>
                                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                            <Key className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-800 dark:text-white">Change Password</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">Update your credentials</p>
                                        </div>
                                    </div>
                                    <button type="button" className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                        Update
                                    </button>
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all"
                                >
                                    {saving ? (
                                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                                    ) : (
                                        <><Save className="w-4 h-4" /> Save Preferences</>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Settings;
