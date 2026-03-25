import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, GraduationCap, AlertCircle, BookOpen, Clock, Award, TrendingUp, CheckCircle, ExternalLink, Cpu } from 'lucide-react';

const StudentDetail = () => {
    const { id } = useParams();
    const { students, loading } = useData();
    const { user } = useAuth();
    const [activeSem, setActiveSem] = useState(1);
    const [prediction, setPrediction] = useState(null);

    useEffect(() => {
        if (!user || !id) return;
        const fetchPrediction = async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/ml/predict/${id}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setPrediction(data);
                }
            } catch (error) {
                console.error("Failed to fetch ML prediction", error);
            }
        };
        fetchPrediction();
    }, [id, user]);

    const student = useMemo(() => {
        if (loading) return null;
        return students.find(s => s.student_id === id);
    }, [students, id, loading]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
    );

    if (!student) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Student not found</h2>
            <Link to="/students" className="text-primary-600 hover:text-primary-700 font-medium">
                Return to Directory
            </Link>
        </div>
    );

    const currentSemData = student.semesters.find(s => s.semester === activeSem);

    // Failure Analysis logic
    const failedSubjects = student.semesters.flatMap(sem =>
        sem.subjects.filter(sub => sub.result === 'Fail').map(sub => ({ ...sub, semester: sem.semester }))
    );

    return (
        <div className="space-y-8 animate-fade-in">
            <Link to="/students" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors font-medium">
                <ChevronLeft className="w-4 h-4" /> Back to Students
            </Link>

            {/* Header Profile */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 dark:from-indigo-900 dark:via-violet-900 dark:to-purple-900 shadow-2xl text-white">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <GraduationCap className="w-64 h-64 transform rotate-12 translate-x-12 -translate-y-12" />
                </div>

                <div className="relative z-10 p-8 md:p-10 flex flex-col md:flex-row gap-8 items-center md:items-start">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white/20 shadow-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-5xl font-bold"
                    >
                        {student.name.charAt(0)}
                    </motion.div>

                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div>
                            <motion.h1
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                className="text-3xl md:text-4xl font-bold"
                            >
                                {student.name}
                            </motion.h1>
                            <p className="text-white/80 mt-2 text-lg font-medium tracking-wide">
                                {student.student_id} • {student.department} • Year {student.year}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4 justify-center md:justify-start pt-2">
                            <div className="px-5 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/20 transition-all">
                                <span className="block text-xs uppercase tracking-wider font-bold opacity-70 mb-1">CGPA</span>
                                <div className="flex items-center gap-2">
                                    <Award className="w-5 h-5 text-yellow-300" />
                                    <span className="text-2xl font-bold">{student.cgpa}</span>
                                </div>
                            </div>
                            <div className="px-5 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/20 transition-all">
                                <span className="block text-xs uppercase tracking-wider font-bold opacity-70 mb-1">Semesters Completed</span>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-blue-300" />
                                    <span className="text-2xl font-bold">{student.semesters.length}</span>
                                </div>
                            </div>
                            <div className="px-5 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/20 transition-all">
                                <span className="block text-xs uppercase tracking-wider font-bold opacity-70 mb-1">Status</span>
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-emerald-300" />
                                    <span className="text-2xl font-bold">Active</span>
                                </div>
                            </div>
                            {prediction && (
                                <div className="px-5 py-3 bg-indigo-500/20 backdrop-blur-md rounded-2xl border border-indigo-400/30 hover:bg-indigo-500/30 transition-all relative overflow-hidden group">
                                    <div className="absolute -right-2 -top-2 opacity-20 group-hover:opacity-40 transition-opacity">
                                        <Cpu className="w-16 h-16 text-indigo-200" />
                                    </div>
                                    <span className="relative z-10 block text-xs uppercase tracking-wider font-bold text-indigo-100 mb-1">ML Predicted CGPA</span>
                                    <div className="relative z-10 flex items-center gap-2">
                                        <TrendingUp className="w-5 h-5 text-indigo-300" />
                                        <span className="text-2xl font-bold text-white">{prediction.predictedGpa}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Academic History */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="glass-panel p-6">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> Academic History
                        </h3>

                        {/* Tabs */}
                        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                            {student.semesters.map(sem => (
                                <button
                                    key={sem.semester}
                                    onClick={() => setActiveSem(sem.semester)}
                                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${activeSem === sem.semester
                                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                        }`}
                                >
                                    Semester {sem.semester}
                                </button>
                            ))}
                        </div>

                        {/* Subject Table */}
                        <AnimatePresence mode='wait'>
                            {currentSemData && (
                                <motion.div
                                    key={activeSem}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.2 }}
                                    className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
                                >
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                            <tr>
                                                <th className="px-6 py-4">Subject</th>
                                                <th className="px-6 py-4">Staff</th>
                                                <th className="px-6 py-4 text-center">Marks</th>
                                                <th className="px-6 py-4 text-center">Result</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                                            {currentSemData.subjects.map((sub, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">{sub.subject_name}</td>
                                                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{sub.staff_name}</td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className={`inline-block px-3 py-1 rounded-lg font-bold text-sm ${sub.marks >= 90 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                                sub.marks >= 75 ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                                    sub.marks >= 50 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                                                        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                            }`}>
                                                            {sub.marks}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${sub.result === 'Pass'
                                                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800'
                                                                : 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 border border-red-100 dark:border-red-800'
                                                            }`}>
                                                            {sub.result}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot className="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700">
                                            <tr>
                                                <td colSpan="4" className="px-6 py-4 text-right">
                                                    <span className="text-sm text-slate-500 dark:text-slate-400 font-medium mr-2">Semester GPA:</span>
                                                    <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{currentSemData.gpa}</span>
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Right Column: Insights & Focus Areas */}
                <div className="space-y-6">
                    <div className="glass-panel p-6">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> Performance Analysis
                        </h3>

                        {failedSubjects.length > 0 ? (
                            <div className="space-y-4">
                                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/50 rounded-xl flex items-center gap-3">
                                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                                    <p className="text-sm text-red-700 dark:text-red-300 font-medium">
                                        Found {failedSubjects.length} subjects requiring immediate attention.
                                    </p>
                                </div>

                                {failedSubjects.map((sub, idx) => (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all"
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <h4 className="font-bold text-slate-800 dark:text-white">{sub.subject_name}</h4>
                                            <span className="text-xs font-bold text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded">Sem {sub.semester}</span>
                                        </div>

                                        {sub.improvement_insights && (
                                            <div className="space-y-4">
                                                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider mb-1">Focus Area</p>
                                                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{sub.improvement_insights.specific_advice || sub.improvement_insights.suggested_focus}</p>
                                                </div>

                                                <div>
                                                    <p className="text-xs text-indigo-600 dark:text-indigo-400 uppercase font-bold tracking-wider mb-1">Recommendation</p>
                                                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium italic">
                                                        "{sub.improvement_insights.recommended_action}"
                                                    </p>
                                                </div>

                                                {sub.improvement_insights.learning_resource && (
                                                    <a
                                                        href={sub.improvement_insights.learning_resource}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 w-full p-2.5 mt-2 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors group"
                                                    >
                                                        <ExternalLink className="w-3 h-3 group-hover:scale-110 transition-transform" />
                                                        View Learning Resource
                                                    </a>
                                                )}
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 rounded-2xl p-6 text-center">
                                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto mb-4">
                                    <Award className="w-8 h-8" />
                                </div>
                                <h3 className="text-lg font-bold text-emerald-800 dark:text-emerald-300">Excellent Performance!</h3>
                                <p className="text-sm text-emerald-600 dark:text-emerald-400/80 mt-2">
                                    This student has consistently performed well with no current arrears.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDetail;
