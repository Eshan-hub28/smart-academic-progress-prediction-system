import React, { useMemo } from 'react';
import { useData } from '../context/DataContext';
import GlassCard from '../components/ui/GlassCard';
import { Trophy, Medal, AlertTriangle, Star, TrendingDown } from 'lucide-react';

const Rankings = () => {
    const { students, staff, departments, loading } = useData();
    const [filterDept, setFilterDept] = React.useState('All');
    const [filterGender, setFilterGender] = React.useState('All');
    const [sortOrder, setSortOrder] = React.useState('desc');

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

        // Calculate Staff Scores (Simple: Pass Rate for now)
        const staffScores = staff.map(s => {
            let matches = 0;
            let passes = 0;

            // Note: Reuse logic from Analytics or optimize context to provide this pre-calculated
            // For now, re-calculating quickly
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
        }).filter(s => s.studentsTaught > 20); // Filter out low sample size

        const topStaff = [...staffScores].sort((a, b) => b.score - a.score).slice(0, 3);
        const bottomStaff = [...staffScores].sort((a, b) => a.score - b.score).slice(0, 3);

        return { topStudents, bottomStudents, topStaff, bottomStaff };
    }, [students, staff, loading]);

    if (loading) return <div className="p-8">Loading Rankings...</div>;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">University Rankings</h1>
                <p className="text-slate-500">Hall of Fame and Focus Areas</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Top Students */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-indigo-700 flex items-center gap-2">
                        <Trophy className="w-6 h-6" /> Top Performers (Students)
                    </h2>
                    {rankings.topStudents.map((s, i) => (
                        <GlassCard key={s.student_id} className="bg-gradient-to-r from-indigo-50 to-white border-indigo-100 flex items-center gap-4 transform transition hover:-translate-y-1 hover:shadow-lg">
                            <div className="relative">
                                <div className="w-16 h-16 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-800 font-bold text-xl">
                                    {s.name.charAt(0)}
                                </div>
                                <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white">
                                    {i + 1}
                                </div>
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-slate-900">{s.name}</h3>
                                <p className="text-sm text-slate-500">{s.department} • Year {s.year}</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-2xl font-bold text-indigo-600">{s.cgpa}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase">CGPA</span>
                            </div>
                        </GlassCard>
                    ))}
                </div>

                {/* Top Staff */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-purple-700 flex items-center gap-2">
                        <Star className="w-6 h-6" /> Best Faculty (Pass Rate)
                    </h2>
                    {rankings.topStaff.map((s, i) => (
                        <GlassCard key={s.staff_id} className="bg-gradient-to-r from-purple-50 to-white border-purple-100 flex items-center gap-4 transform transition hover:-translate-y-1 hover:shadow-lg">
                            <div className="relative">
                                <div className="w-16 h-16 rounded-full bg-purple-200 flex items-center justify-center text-purple-800 font-bold text-xl">
                                    {s.name.charAt(0)}
                                </div>
                                <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white">
                                    {i + 1}
                                </div>
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-slate-900">{s.name}</h3>
                                <p className="text-sm text-slate-500">{s.department}</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-2xl font-bold text-purple-600">{s.score.toFixed(1)}%</span>
                                <span className="text-xs font-bold text-slate-400 uppercase">Pass Rate</span>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Students Needing Attention */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-red-600 flex items-center gap-2">
                        <AlertTriangle className="w-6 h-6" /> Students Requiring Attention
                    </h2>
                    {rankings.bottomStudents.map((s, i) => (
                        <GlassCard key={s.student_id} className="bg-red-50/50 border-red-100 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold">
                                {s.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-slate-900">{s.name}</h3>
                                <p className="text-sm text-slate-500">{s.department} • Year {s.year}</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-xl font-bold text-red-500">{s.cgpa}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase">CGPA</span>
                            </div>
                        </GlassCard>
                    ))}
                </div>

                {/* Staff Needs Improvement */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-amber-600 flex items-center gap-2">
                        <TrendingDown className="w-6 h-6" /> Staff - Improvement Areas
                    </h2>
                    {rankings.bottomStaff.map((s, i) => (
                        <GlassCard key={s.staff_id} className="bg-amber-50/50 border-amber-100 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold">
                                {s.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-slate-900">{s.name}</h3>
                                <p className="text-sm text-slate-500">{s.department}</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-xl font-bold text-amber-500">{s.score.toFixed(1)}%</span>
                                <span className="text-xs font-bold text-slate-400 uppercase">Pass Rate</span>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>

            {/* Detailed Rankings Section */}
            <div className="pt-8 border-t border-slate-200">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Detailed Department Rankings</h2>
                        <p className="text-slate-500">Filter and sort students by department and performance</p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <select
                            value={filterDept}
                            onChange={(e) => setFilterDept(e.target.value)}
                            className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="All">All Departments</option>
                            {departments.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>

                        <select
                            value={filterGender}
                            onChange={(e) => setFilterGender(e.target.value)}
                            className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="All">All Genders</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>

                        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1">
                            <button
                                onClick={() => setSortOrder('desc')}
                                className={`p-1.5 rounded-md transition-colors ${sortOrder === 'desc' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                                title="High to Low"
                            >
                                <TrendingDown className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setSortOrder('asc')}
                                className={`p-1.5 rounded-md transition-colors ${sortOrder === 'asc' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                                title="Low to High"
                            >
                                <TrendingDown className="w-4 h-4 rotate-180" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Rank</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Student</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Department</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Year</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase text-right">CGPA</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {detailedRankings.length > 0 ? (
                                detailedRankings.map((s, i) => (
                                    <tr key={s.student_id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 text-sm text-slate-500 font-mono">
                                            #{i + 1}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                                                    {s.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-medium text-slate-900">{s.name}</div>
                                                    <div className="text-xs text-slate-500">{s.gender}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            <span className="px-2 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">
                                                {s.department}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            Year {s.year}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className={`font-bold ${parseFloat(s.cgpa) >= 8 ? 'text-emerald-500' : parseFloat(s.cgpa) < 6 ? 'text-red-500' : 'text-slate-700'}`}>
                                                {s.cgpa}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                                        No students found matching filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Rankings;
