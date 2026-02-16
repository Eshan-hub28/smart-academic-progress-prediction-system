import React, { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { motion } from 'framer-motion';
import { Trophy, Medal, AlertTriangle, Star, TrendingDown, ArrowUp, ArrowDown, Award, Crown, Filter } from 'lucide-react';
import { cn } from '../utils/cn';

const Rankings = () => {
    const { students, staff, departments, loading } = useData();
    const [filterDept, setFilterDept] = useState('All');
    const [filterGender, setFilterGender] = useState('All');
    const [sortOrder, setSortOrder] = useState('desc');

    const detailedRankings = useMemo(() => {
        if (loading) return [];
        let result = [...students];

        if (filterDept !== 'All') {
            result = result.filter(s => s.department === filterDept);
        }
        if (filterGender !== 'All') {
            result = result.filter(s => s.gender === filterGender);
        }

        result.sort((a, b) => {
            const cgpaA = parseFloat(a.cgpa);
            const cgpaB = parseFloat(b.cgpa);
            return sortOrder === 'desc' ? cgpaB - cgpaA : cgpaA - cgpaB;
        });

        return result.slice(0, 50);
    }, [students, filterDept, filterGender, sortOrder, loading]);

    const rankings = useMemo(() => {
        if (loading) return null;

        // Top Students
        const topStudents = [...students].sort((a, b) => parseFloat(b.cgpa) - parseFloat(a.cgpa)).slice(0, 3);
        const bottomStudents = [...students].filter(s => parseFloat(s.cgpa) > 0).sort((a, b) => parseFloat(a.cgpa) - parseFloat(b.cgpa)).slice(0, 3);

        // Calculate Staff Scores
        const staffScores = staff.map(s => {
            let matches = 0;
            let passes = 0;

            students.forEach(stu => {
                stu.semesters.forEach(sem => {
                    sem.subjects.forEach(sub => {
                        if (sub.staff_id === s.staff_id) {
                            matches++;
                            if (sub.result === 'Pass') passes++;
                        }
                    });
                });
            });

            const passRate = matches > 0 ? (passes / matches) * 100 : 0;
            return { ...s, score: passRate, studentsTaught: matches };
        }).filter(s => s.studentsTaught > 20);

        const topStaff = [...staffScores].sort((a, b) => b.score - a.score).slice(0, 3);
        const bottomStaff = [...staffScores].sort((a, b) => a.score - b.score).slice(0, 3);

        return { topStudents, bottomStudents, topStaff, bottomStaff };
    }, [students, staff, loading]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
    );

    const RankBadge = ({ rank }) => {
        if (rank === 1) return <div className="w-8 h-8 rounded-full bg-yellow-400 text-yellow-900 border-2 border-yellow-200 shadow-lg shadow-yellow-400/50 flex items-center justify-center font-bold text-sm"><Crown className="w-4 h-4 fill-current" /></div>;
        if (rank === 2) return <div className="w-8 h-8 rounded-full bg-slate-300 text-slate-800 border-2 border-slate-200 shadow-lg flex items-center justify-center font-bold text-sm">2</div>;
        if (rank === 3) return <div className="w-8 h-8 rounded-full bg-amber-600 text-amber-100 border-2 border-amber-400 shadow-lg flex items-center justify-center font-bold text-sm">3</div>;
        return <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold text-sm flex items-center justify-center">{rank}</div>;
    };

    return (
        <div className="space-y-10 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                        University Rankings
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Celebrating excellence and identifying growth areas</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Top Students */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="space-y-4"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400">
                            <Trophy className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Top Students</h2>
                    </div>

                    {rankings.topStudents.map((s, i) => (
                        <div key={s.student_id} className="glass-card p-4 flex items-center gap-4 hover:scale-[1.02] transition-transform duration-200 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-indigo-500/20 transition-colors"></div>

                            <div className="relative z-10">
                                <RankBadge rank={i + 1} />
                            </div>

                            <div className="flex-1 relative z-10">
                                <h3 className="font-bold text-slate-900 dark:text-white text-lg">{s.name}</h3>
                                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-xs font-medium">{s.department}</span>
                                    <span>• Year {s.year}</span>
                                </div>
                            </div>

                            <div className="text-right relative z-10">
                                <span className="block text-2xl font-black text-indigo-600 dark:text-indigo-400">{s.cgpa}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">CGPA</span>
                            </div>
                        </div>
                    ))}
                </motion.div>

                {/* Top Staff */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="space-y-4"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                            <Star className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Best Faculty (Pass Rate)</h2>
                    </div>

                    {rankings.topStaff.map((s, i) => (
                        <div key={s.staff_id} className="glass-card p-4 flex items-center gap-4 hover:scale-[1.02] transition-transform duration-200 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-purple-500/20 transition-colors"></div>

                            <div className="relative z-10">
                                <RankBadge rank={i + 1} />
                            </div>

                            <div className="flex-1 relative z-10">
                                <h3 className="font-bold text-slate-900 dark:text-white text-lg">{s.name}</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">{s.department}</p>
                            </div>

                            <div className="text-right relative z-10">
                                <span className="block text-2xl font-black text-purple-600 dark:text-purple-400">{s.score.toFixed(1)}%</span>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pass Rate</span>
                            </div>
                        </div>
                    ))}
                </motion.div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Students Needing Attention */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="space-y-4"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Students Requiring Attention</h2>
                    </div>

                    {rankings.bottomStudents.map((s, i) => (
                        <div key={s.student_id} className="glass-panel p-4 flex items-center gap-4 border-l-4 border-l-red-500 bg-red-50/30 dark:bg-red-900/10">
                            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400 font-bold">
                                {s.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-slate-900 dark:text-white">{s.name}</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">{s.department} • Year {s.year}</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-xl font-bold text-red-500 dark:text-red-400">{s.cgpa}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase">CGPA</span>
                            </div>
                        </div>
                    ))}
                </motion.div>

                {/* Staff Needs Improvement */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 }}
                    className="space-y-4"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg text-amber-600 dark:text-amber-400">
                            <TrendingDown className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Improvement Areas (Staff)</h2>
                    </div>

                    {rankings.bottomStaff.map((s, i) => (
                        <div key={s.staff_id} className="glass-panel p-4 flex items-center gap-4 border-l-4 border-l-amber-500 bg-amber-50/30 dark:bg-amber-900/10">
                            <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400 font-bold">
                                {s.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-slate-900 dark:text-white">{s.name}</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">{s.department}</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-xl font-bold text-amber-500 dark:text-amber-400">{s.score.toFixed(1)}%</span>
                                <span className="text-xs font-bold text-slate-400 uppercase">Pass Rate</span>
                            </div>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* Detailed Rankings Section */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="pt-8 border-t border-slate-200 dark:border-slate-800"
            >
                <div className="glass-panel p-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Award className="w-5 h-5 text-primary-500" />
                                Detailed Rankings
                            </h2>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Filter and sort students by department and performance</p>
                        </div>

                        <div className="flex flex-wrap gap-3 items-center w-full md:w-auto p-1 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
                            <select
                                value={filterDept}
                                onChange={(e) => setFilterDept(e.target.value)}
                                className="px-3 py-2 bg-transparent text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors"
                            >
                                <option value="All">All Departments</option>
                                {departments.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>

                            <div className="w-px h-4 bg-slate-300 dark:bg-slate-700"></div>

                            <select
                                value={filterGender}
                                onChange={(e) => setFilterGender(e.target.value)}
                                className="px-3 py-2 bg-transparent text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors"
                            >
                                <option value="All">All Genders</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>

                            <div className="w-px h-4 bg-slate-300 dark:bg-slate-700"></div>

                            <div className="flex items-center gap-1 p-1">
                                <button
                                    onClick={() => setSortOrder('desc')}
                                    className={cn(
                                        "p-1.5 rounded-lg transition-all",
                                        sortOrder === 'desc'
                                            ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                    )}
                                    title="High to Low"
                                >
                                    <ArrowDown className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => setSortOrder('asc')}
                                    className={cn(
                                        "p-1.5 rounded-lg transition-all",
                                        sortOrder === 'asc'
                                            ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                    )}
                                    title="Low to High"
                                >
                                    <ArrowUp className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th className="px-6 w-20">Rank</th>
                                    <th>Student</th>
                                    <th>Department</th>
                                    <th>Year</th>
                                    <th className="text-right px-6">CGPA</th>
                                </tr>
                            </thead>
                            <tbody>
                                {detailedRankings.length > 0 ? (
                                    detailedRankings.map((s, i) => (
                                        <tr key={s.student_id} className="group">
                                            <td className="px-6 py-4 font-mono text-slate-500 dark:text-slate-500 font-semibold">
                                                #{i + 1}
                                            </td>
                                            <td className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                                                        {s.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-slate-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{s.name}</div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">{s.gender}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4">
                                                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold border border-slate-200 dark:border-slate-700 group-hover:bg-white dark:group-hover:bg-slate-700 transition-colors">
                                                    {s.department}
                                                </span>
                                            </td>
                                            <td className="py-4 text-sm text-slate-600 dark:text-slate-400">
                                                Year {s.year}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className={cn(
                                                    "font-bold px-2 py-0.5 rounded text-sm",
                                                    parseFloat(s.cgpa) >= 8 ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/10' :
                                                        parseFloat(s.cgpa) < 6 ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10' :
                                                            'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/10'
                                                )}>
                                                    {s.cgpa}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                            <div className="flex flex-col items-center gap-2">
                                                <Filter className="w-8 h-8 opacity-20" />
                                                <p>No students found matching your filters.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Rankings;
