import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { BarChart2, TrendingUp, TrendingDown, Users, BookOpen, Filter, Cpu, AlertTriangle, CheckCircle } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { cn } from '../utils/cn';

const Analytics = () => {
    const { students, staff, departments, loading } = useData();
    const { theme } = useTheme();
    const { user } = useAuth();
    const [selectedDept, setSelectedDept] = useState('All');
    const [mlData, setMlData] = useState(null);

    useEffect(() => {
        if (!user) return;
        const fetchMl = async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/ml/generate-report`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setMlData(data.meta);
                }
            } catch (err) {
                console.error("Failed to load ML statistics", err);
            }
        };
        fetchMl();
    }, [user]);

    const analyticsData = useMemo(() => {
        if (loading) return null;

        const filteredStudents = selectedDept === 'All' ? students : students.filter(s => s.department === selectedDept);
        const filteredStaff = selectedDept === 'All' ? staff : staff.filter(s => s.department === selectedDept);

        const staffPerformance = filteredStaff.map(s => {
            let totalMarks = 0;
            let count = 0;
            let passCount = 0;

            students.forEach(stu => {
                stu.semesters.forEach(sem => {
                    sem.subjects.forEach(sub => {
                        if (sub.staff_id === s.staff_id) {
                            totalMarks += sub.marks;
                            count++;
                            if (sub.result === 'Pass') passCount++;
                        }
                    });
                });
            });

            const avgMarks = count > 0 ? (totalMarks / count).toFixed(1) : 0;
            const passRate = count > 0 ? ((passCount / count) * 100).toFixed(1) : 0;

            return {
                name: s.name,
                dept: s.department,
                avgMarks: parseFloat(avgMarks),
                passRate: parseFloat(passRate),
                studentsTaught: count,
                avatar: s.name.charAt(0)
            };
        }).filter(s => s.studentsTaught > 0);

        const topStaffByPassRate = [...staffPerformance].sort((a, b) => b.passRate - a.passRate).slice(0, 5);
        const bottomStaffByPassRate = [...staffPerformance].sort((a, b) => a.passRate - b.passRate).slice(0, 5);

        const deptPerformance = departments.map(dept => {
            const deptStudents = students.filter(s => s.department === dept);
            const validCGPA = deptStudents.filter(s => parseFloat(s.cgpa) > 0);
            const avgCGPA = validCGPA.length ? (validCGPA.reduce((a, b) => a + parseFloat(b.cgpa), 0) / validCGPA.length).toFixed(2) : 0;
            return { name: dept, cgpa: avgCGPA };
        });

        const subjectStats = {};
        filteredStudents.forEach(stu => {
            stu.semesters.forEach(sem => {
                sem.subjects.forEach(sub => {
                    if (!subjectStats[sub.subject_name]) {
                        subjectStats[sub.subject_name] = { name: sub.subject_name, total: 0, pass: 0, marks: 0 };
                    }
                    subjectStats[sub.subject_name].total++;
                    subjectStats[sub.subject_name].marks += sub.marks;
                    if (sub.result === 'Pass') subjectStats[sub.subject_name].pass++;
                });
            });
        });

        const subjectPerformance = Object.values(subjectStats).map(s => ({
            name: s.name,
            passRate: ((s.pass / s.total) * 100).toFixed(1),
            avgMarks: (s.marks / s.total).toFixed(1).toString()
        }));

        const sortedSubjects = [...subjectPerformance].sort((a, b) => b.passRate - a.passRate);
        const bestSubjects = sortedSubjects.slice(0, 5);
        const worstSubjects = sortedSubjects.slice(Math.max(sortedSubjects.length - 5, 0)).reverse();

        return {
            staffPerformance,
            topStaffByPassRate,
            bottomStaffByPassRate,
            deptPerformance,
            bestSubjects,
            worstSubjects,
            subjectPerformance
        };
    }, [students, staff, departments, selectedDept, loading]);

    if (loading) return (
        <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
    );

    const chartTextColor = theme === 'dark' ? '#94a3b8' : '#64748b';
    const chartGridColor = theme === 'dark' ? '#334155' : '#e2e8f0';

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

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                        Academic Analytics
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Deep dive into performance metrics</p>
                </div>

                <div className="relative">
                    <select
                        value={selectedDept}
                        onChange={(e) => setSelectedDept(e.target.value)}
                        className="pl-4 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 cursor-pointer appearance-none text-slate-700 dark:text-slate-200 font-medium hover:border-slate-300 dark:hover:border-slate-600 transition-colors shadow-sm"
                    >
                        <option value="All">All Departments</option>
                        {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                    </select>
                    <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
            </div>

            {mlData && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-indigo-50 dark:bg-indigo-900/10 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-800/30"
                >
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-indigo-500/20 rounded-xl text-indigo-600 dark:text-indigo-400">
                            <Cpu className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">AI Performance Evaluator</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Model: {mlData.modelUsed}</p>
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 sm:justify-end items-center">
                        <div className="px-5 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-3">
                            <AlertTriangle className="w-5 h-5 text-amber-500" />
                            <div>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">At Risk</p>
                                <p className="text-xl font-black text-slate-800 dark:text-white">{mlData.atRiskCount} <span className="text-sm font-medium text-slate-500">students</span></p>
                            </div>
                        </div>
                        <div className="px-5 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-3">
                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                            <div>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">On Track / Excelling</p>
                                <p className="text-xl font-black text-slate-800 dark:text-white">{mlData.highAchieversCount + (mlData.totalEvaluated - mlData.atRiskCount - mlData.highAchieversCount)} <span className="text-sm font-medium text-slate-500">students</span></p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800"
                >
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-emerald-500" />
                        Top Performing Staff (Pass Rate)
                    </h3>
                    <div className="space-y-4">
                        {analyticsData?.topStaffByPassRate.map((s, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="flex items-center justify-between p-4 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 dark:border-emerald-900/30 hover:shadow-md transition-all"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-500/20">
                                        {i + 1}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 dark:text-white">{s.name}</p>
                                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                            <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                                {s.dept}
                                            </span>
                                            <span>{s.studentsTaught} Students</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="block text-xl font-black text-emerald-600 dark:text-emerald-400">{s.passRate}%</span>
                                    <span className="text-xs text-emerald-600/70 dark:text-emerald-400/70 font-medium">Pass Rate</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800"
                >
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <TrendingDown className="w-5 h-5 text-red-500" />
                        Needs Improvement (Staff)
                    </h3>
                    <div className="space-y-4">
                        {analyticsData?.bottomStaffByPassRate.map((s, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="flex items-center justify-between p-4 bg-red-50/50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30 hover:shadow-md transition-all"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center text-white font-bold shadow-lg shadow-red-500/20">
                                        {i + 1}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 dark:text-white">{s.name}</p>
                                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                            <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                                {s.dept}
                                            </span>
                                            <span>{s.studentsTaught} Students</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="block text-xl font-black text-red-600 dark:text-red-400">{s.passRate}%</span>
                                    <span className="text-xs text-red-600/70 dark:text-red-400/70 font-medium">Pass Rate</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800"
                >
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Subject Performance (Avg Marks)</h3>
                    <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={analyticsData?.bestSubjects}
                                layout="vertical"
                                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={chartGridColor} />
                                <XAxis type="number" domain={[0, 100]} hide />
                                <YAxis
                                    dataKey="name"
                                    type="category"
                                    width={140}
                                    tick={{ fontSize: 11, fill: chartTextColor }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: theme === 'dark' ? '#334155' : '#f1f5f9', opacity: 0.4 }} />
                                <Bar dataKey="avgMarks" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={24} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800"
                >
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Most Difficult Subjects</h3>
                    <div className="space-y-6">
                        {analyticsData?.worstSubjects.map((s, i) => (
                            <div key={i} className="group">
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{s.name}</span>
                                    <span className="text-sm font-bold text-red-500">{s.passRate}% Pass Rate</span>
                                </div>
                                <div className="relative w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${s.passRate}%` }}
                                        transition={{ duration: 1, delay: 0.5 + (i * 0.1) }}
                                        className="bg-gradient-to-r from-red-500 to-rose-600 h-full rounded-full"
                                    />
                                </div>
                                <div className="mt-1 flex justify-between text-xs text-slate-400 dark:text-slate-600">
                                    <span>Avg Marks: {s.avgMarks}</span>
                                    <span>Difficulty Rating: High</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Analytics;
