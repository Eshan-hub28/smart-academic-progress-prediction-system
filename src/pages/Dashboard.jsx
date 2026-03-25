import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { Users, GraduationCap, TrendingUp, TrendingDown, BookOpen, Activity, Award } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { cn } from '../utils/cn';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const MetricCard = ({ title, value, subtext, icon: Icon, trend, color, delay }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6 group hover:shadow-2xl transition-all duration-300"
        >
            <div className={cn("absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500", color)}>
                <Icon className="w-24 h-24" />
            </div>

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <div className={cn("p-3 rounded-xl bg-slate-50 dark:bg-slate-800 shadow-sm", color)}>
                        <Icon className={cn("w-6 h-6", color.replace('bg-', 'text-'))} />
                    </div>
                    {trend && (
                        <div className={cn("px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1",
                            trend > 0 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400" : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400"
                        )}>
                            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {Math.abs(trend)}%
                        </div>
                    )}
                </div>

                <h3 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">{value}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium opacity-80">{title}</p>
                {subtext && <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">{subtext}</p>}
            </div>
        </motion.div>
    );
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-slate-800 p-4 border border-slate-100 dark:border-slate-700 shadow-xl rounded-xl">
                <p className="font-semibold text-slate-800 dark:text-slate-200 mb-2">{label}</p>
                {payload.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span>{entry.name}: <span className="font-bold text-slate-800 dark:text-slate-200">{entry.value}</span></span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

const Dashboard = () => {
    const { students, staff, departments, loading, seedDatabase } = useData();
    const { theme } = useTheme();
    const { user } = useAuth();
    const [generating, setGenerating] = useState(false);

    const handleGenerateReport = async () => {
        if (!user) return;
        setGenerating(true);
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/ml/generate-report`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            const data = await res.json();
            
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ML_Analytics_Report_${new Date().getTime()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error generating report:", error);
            alert("Failed to generate report.");
        } finally {
            setGenerating(false);
        }
    };

    const stats = useMemo(() => {
        if (loading) return null;

        const totalStudents = students.length;
        const totalStaff = staff.length;
        const validCGPAStudents = students.filter(s => parseFloat(s.cgpa) > 0);
        const avgCGPA = validCGPAStudents.length
            ? (validCGPAStudents.reduce((acc, curr) => acc + parseFloat(curr.cgpa), 0) / validCGPAStudents.length).toFixed(2)
            : "0.00";

        let totalSubjects = 0;
        let totalPassedSubjects = 0;

        if (students.length > 0) {
            students.forEach(s => {
                if (s.semesters && Array.isArray(s.semesters)) {
                    s.semesters.forEach(sem => {
                        if (sem.subjects && Array.isArray(sem.subjects)) {
                            sem.subjects.forEach(sub => {
                                totalSubjects++;
                                if (sub.result === 'Pass') totalPassedSubjects++;
                            });
                        }
                    });
                }
            });
        }

        const passPercentage = totalSubjects ? ((totalPassedSubjects / totalSubjects) * 100).toFixed(1) : "0.0";
        const failPercentage = totalSubjects ? (100 - parseFloat(passPercentage)).toFixed(1) : "0.0";

        return {
            totalStudents,
            totalStaff,
            avgCGPA,
            passPercentage,
            failPercentage
        };
    }, [students, staff, loading]);

    const departmentData = useMemo(() => {
        if (loading) return [];
        return departments.map(dept => {
            const deptStudents = students.filter(s => s.department === dept);
            const validCGPA = deptStudents.filter(s => parseFloat(s.cgpa) > 0);
            const avg = validCGPA.length ? (validCGPA.reduce((a, b) => a + parseFloat(b.cgpa), 0) / validCGPA.length).toFixed(2) : 0;
            return { name: dept, cgpa: avg, students: deptStudents.length };
        });
    }, [departments, students, loading]);

    const genderData = useMemo(() => {
        if (loading) return [];
        const males = students.filter(s => s.gender === 'Male').length;
        const females = students.filter(s => s.gender === 'Female').length;
        return [
            { name: 'Male', value: males },
            { name: 'Female', value: females }
        ];
    }, [students, loading]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full min-h-[500px]">
                <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-primary-600 font-bold text-xs">
                        LOADING
                    </div>
                </div>
            </div>
        );
    }

    const chartTextColor = theme === 'dark' ? '#94a3b8' : '#64748b';
    const chartGridColor = theme === 'dark' ? '#334155' : '#e2e8f0';

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                        Academic Overview
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Real-time insights and performance metrics</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 shadow-sm hover:shadow-md transition-all">
                        Spring 2024
                    </button>
                    <button 
                        onClick={handleGenerateReport} 
                        disabled={generating}
                        className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-medium shadow-lg shadow-primary-500/30 transition-all disabled:opacity-50 flex items-center gap-2">
                        {generating ? (
                            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</>
                        ) : 'Generate ML Report'}
                    </button>
                    {students.length === 0 && (
                        <button
                            onClick={seedDatabase}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium shadow-lg shadow-emerald-500/30 transition-all"
                        >
                            Seed Database
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                    title="Total Students"
                    value={stats.totalStudents}
                    subtext="+12 joined this semester"
                    icon={GraduationCap}
                    trend={12}
                    color="text-blue-500"
                    delay={0.1}
                />
                <MetricCard
                    title="Faculty Members"
                    value={stats.totalStaff}
                    subtext="Across 6 departments"
                    icon={Users}
                    color="text-violet-500"
                    delay={0.2}
                />
                <MetricCard
                    title="Average CGPA"
                    value={stats.avgCGPA}
                    subtext="Overall performance"
                    icon={Award}
                    trend={2.4}
                    color="text-amber-500"
                    delay={0.3}
                />
                <MetricCard
                    title="Pass Percentage"
                    value={`${stats.passPercentage}%`}
                    subtext={`${stats.failPercentage}% failure rate`}
                    icon={Activity}
                    trend={-0.8}
                    color="text-emerald-500"
                    delay={0.4}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white">Department Performance</h3>
                        <div className="flex gap-2">
                            <span className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2 py-1 rounded-full">
                                Avg CGPA
                            </span>
                        </div>
                    </div>
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={departmentData}>
                                <defs>
                                    <linearGradient id="colorCgpa" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridColor} />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: chartTextColor, fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: chartTextColor, fontSize: 12 }}
                                    domain={[0, 10]}
                                />
                                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#6366f1', strokeWidth: 2, strokeDasharray: '5 5' }} />
                                <Area
                                    type="monotone"
                                    dataKey="cgpa"
                                    stroke="#6366f1"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorCgpa)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.6 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800"
                >
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Gender Distribution</h3>
                    <div className="h-[350px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={genderData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={110}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {genderData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend
                                    verticalAlign="bottom"
                                    height={36}
                                    formatter={(value) => <span style={{ color: chartTextColor }}>{value}</span>}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                            <span className="text-3xl font-bold text-slate-800 dark:text-white">{stats.totalStudents}</span>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Total</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.7 }}
                    className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-8 shadow-2xl relative overflow-hidden"
                >
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="text-white">
                            <h3 className="text-2xl font-bold mb-2">Need detailed analytics?</h3>
                            <p className="text-indigo-100 max-w-xl">
                                Explore comprehensive reports on student performance, staff efficiency, and department rankings.
                            </p>
                        </div>
                        <Link to="/analytics" className="px-6 py-3 bg-white text-indigo-600 font-bold rounded-xl shadow-lg hover:bg-indigo-50 transition-colors whitespace-nowrap">
                            View ML Analytics
                        </Link>
                    </div>
                    <div className="absolute top-0 right-0 -mt-10 -mr-10 opacity-20">
                        <Activity className="w-64 h-64 text-white" />
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
