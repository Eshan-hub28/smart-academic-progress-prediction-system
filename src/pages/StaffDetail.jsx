import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { motion } from 'framer-motion';
import { ChevronLeft, Briefcase, UserCheck, UserX, Star, Users, BookOpen, AlertTriangle, TrendingUp } from 'lucide-react';
import { cn } from '../utils/cn';

const StaffDetail = () => {
    const { id } = useParams();
    const { staff, students, loading } = useData();
    const [showAllStudents, setShowAllStudents] = useState(false);

    const staffMember = useMemo(() => {
        if (loading) return null;
        return staff.find(s => s.staff_id === id);
    }, [staff, id, loading]);

    const stats = useMemo(() => {
        if (!staffMember || loading) return null;

        let totalStudentsTaught = 0;
        let totalPass = 0;
        let totalMarks = 0;
        let countMarks = 0;
        let above8 = 0; // > 80 marks
        let below7 = 0; // < 70 marks

        const strugglingStudents = [];

        students.forEach(student => {
            student.semesters.forEach(sem => {
                sem.subjects.forEach(sub => {
                    if (sub.staff_id === staffMember.staff_id) {
                        totalStudentsTaught++;
                        if (sub.result === 'Pass') totalPass++;

                        totalMarks += sub.marks;
                        countMarks++;

                        if (sub.marks >= 80) above8++;
                        if (sub.marks < 70) below7++;

                        // Identify struggling student (Fail or Low Marks < 60)
                        if (sub.marks < 60) {
                            strugglingStudents.push({
                                student_name: student.name,
                                student_id: student.student_id,
                                subject_name: sub.subject_name,
                                marks: sub.marks,
                                weak_area: sub.improvement_insights?.suggested_focus || 'General Concepts',
                                priority: sub.marks < 40 ? 'Critical' : 'High'
                            });
                        }
                    }
                });
            });
        });

        const avgMarks = countMarks > 0 ? (totalMarks / countMarks).toFixed(1) : 0;
        const passPercentage = totalStudentsTaught > 0 ? ((totalPass / totalStudentsTaught) * 100).toFixed(1) : 0;

        return {
            totalStudentsTaught,
            passPercentage,
            avgMarks,
            above8,
            below7,
            strugglingStudents: strugglingStudents.sort((a, b) => a.marks - b.marks) // Sort by lowest marks
        };
    }, [staffMember, students, loading]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
    );

    if (!staffMember) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Staff not found</h2>
            <Link to="/staff" className="text-primary-600 hover:text-primary-700 font-medium">
                Return to Directory
            </Link>
        </div>
    );

    return (
        <div className="space-y-8 animate-fade-in">
            <Link to="/staff" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors font-medium">
                <ChevronLeft className="w-4 h-4" /> Back to Staff
            </Link>

            {/* Header Profile */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 via-fuchsia-600 to-pink-600 dark:from-purple-900 dark:via-fuchsia-900 dark:to-pink-900 shadow-2xl text-white">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Briefcase className="w-64 h-64 transform -rotate-12 translate-x-12 -translate-y-12" />
                </div>

                <div className="relative z-10 p-8 md:p-10 flex flex-col md:flex-row gap-8 items-center md:items-start">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white/20 shadow-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-5xl font-bold"
                    >
                        {staffMember.name.charAt(0)}
                    </motion.div>

                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div>
                            <motion.h1
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="text-3xl md:text-4xl font-bold"
                            >
                                {staffMember.name}
                            </motion.h1>
                            <p className="text-white/80 mt-2 text-lg font-medium tracking-wide">
                                {staffMember.staff_id} • {staffMember.department} • {staffMember.experience_years} Years Exp.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4 justify-center md:justify-start pt-2">
                            <div className="px-5 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/20 transition-all">
                                <span className="block text-xs uppercase tracking-wider font-bold opacity-70 mb-1">Pass Rate</span>
                                <div className="flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-emerald-300" />
                                    <span className="text-2xl font-bold">{stats.passPercentage}%</span>
                                </div>
                            </div>
                            <div className="px-5 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/20 transition-all">
                                <span className="block text-xs uppercase tracking-wider font-bold opacity-70 mb-1">Avg Marks</span>
                                <div className="flex items-center gap-2">
                                    <Star className="w-5 h-5 text-yellow-300" />
                                    <span className="text-2xl font-bold">{stats.avgMarks}</span>
                                </div>
                            </div>
                            <div className="px-5 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/20 transition-all">
                                <span className="block text-xs uppercase tracking-wider font-bold opacity-70 mb-1">Students</span>
                                <div className="flex items-center gap-2">
                                    <Users className="w-5 h-5 text-blue-300" />
                                    <span className="text-2xl font-bold">{stats.totalStudentsTaught}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-panel p-5 flex items-center justify-between"
                >
                    <div>
                        <span className="text-2xl font-bold text-slate-800 dark:text-white block">{stats.above8}</span>
                        <span className="text-sm text-slate-500 dark:text-slate-400">High Performers (&gt;80%)</span>
                    </div>
                    <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
                        <UserCheck className="w-6 h-6" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-panel p-5 flex items-center justify-between"
                >
                    <div>
                        <span className="text-2xl font-bold text-slate-800 dark:text-white block">{stats.below7}</span>
                        <span className="text-sm text-slate-500 dark:text-slate-400">Low Performers (&lt;70%)</span>
                    </div>
                    <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-xl">
                        <UserX className="w-6 h-6" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-panel p-5 flex items-center justify-between col-span-1 md:col-span-2"
                >
                    <div className="w-full">
                        <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Subject Specialization</h4>
                        <div className="flex flex-wrap gap-2">
                            {staffMember.subjects_handled.map(sub => (
                                <span key={sub} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700">
                                    {sub}
                                </span>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-3">
                    <div className="glass-panel p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-amber-500" /> Students Needing Attention
                            </h3>
                            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg text-sm font-medium">
                                {stats.strugglingStudents.length} Students
                            </span>
                        </div>

                        {stats.strugglingStudents.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4 rounded-l-lg">Student</th>
                                            <th className="px-6 py-4">Subject</th>
                                            <th className="px-6 py-4 text-center">Marks</th>
                                            <th className="px-6 py-4">Suggested Focus</th>
                                            <th className="px-6 py-4 rounded-r-lg text-center">Priority</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                                        {(showAllStudents ? stats.strugglingStudents : stats.strugglingStudents.slice(0, 10)).map((stu, i) => (
                                            <motion.tr
                                                key={i}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                                className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                                            >
                                                <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-200">
                                                    <Link to={`/students/${stu.student_id}`} className="hover:text-primary-600 dark:hover:text-primary-400 hover:underline">
                                                        {stu.student_name}
                                                    </Link>
                                                    <div className="text-xs text-slate-500 dark:text-slate-500 mt-0.5">{stu.student_id}</div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{stu.subject_name}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="inline-block w-8 h-8 leading-8 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 font-bold text-sm">
                                                        {stu.marks}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 max-w-xs truncate">
                                                    {stu.weak_area}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={cn(
                                                        "px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide",
                                                        stu.priority === 'Critical'
                                                            ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-800'
                                                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                                                    )}>
                                                        {stu.priority}
                                                    </span>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                                {stats.strugglingStudents.length > 10 && (
                                    <div className="mt-4 text-center">
                                        <button
                                            onClick={() => setShowAllStudents(!showAllStudents)}
                                            className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                                        >
                                            {showAllStudents ? 'Show less' : `View all ${stats.strugglingStudents.length} students`}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="p-12 text-center">
                                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 dark:text-slate-500">
                                    <UserCheck className="w-8 h-8" />
                                </div>
                                <h4 className="text-lg font-medium text-slate-700 dark:text-slate-300">All Clear!</h4>
                                <p className="text-slate-500 dark:text-slate-500 mt-1">
                                    No students are currently struggling in this staff member's subjects.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StaffDetail;
