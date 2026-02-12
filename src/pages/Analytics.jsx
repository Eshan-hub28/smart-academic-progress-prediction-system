import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import GlassCard from '../components/ui/GlassCard';
import { BarChart2, TrendingUp, TrendingDown, Users, BookOpen } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

const Analytics = () => {
    const { students, staff, departments, loading } = useData();
    const [selectedDept, setSelectedDept] = useState('All');

    const analyticsData = useMemo(() => {
        if (loading) return null;

        // Filter data based on selection
        const filteredStudents = selectedDept === 'All' ? students : students.filter(s => s.department === selectedDept);
        const filteredStaff = selectedDept === 'All' ? staff : staff.filter(s => s.department === selectedDept);

        // 1. Staff Performance (Avg CGPA of students they taught)
        // We need to aggregate marks given by each staff member
        const staffPerformance = filteredStaff.map(s => {
            let totalMarks = 0;
            let count = 0;
            let passCount = 0;
            let failCount = 0;

            // Optimized: Iterate students, find subjects taught by this staff
            // Note: In a real DB this would be a join. Here we iterate.
            // To be faster, we might iterate students once and build a map.
            // But for 2400 students, simple iteration is okay for this demo.
            students.forEach(stu => {
                stu.semesters.forEach(sem => {
                    sem.subjects.forEach(sub => {
                        if (sub.staff_id === s.staff_id) {
                            totalMarks += sub.marks;
                            count++;
                            if (sub.result === 'Pass') passCount++;
                            else failCount++;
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
                studentsTaught: count
            };
        }).filter(s => s.studentsTaught > 0); // Remove staff with no data if any

        // Sort for leaderboards
        const topStaffByPassRate = [...staffPerformance].sort((a, b) => b.passRate - a.passRate).slice(0, 5);
        const bottomStaffByPassRate = [...staffPerformance].sort((a, b) => a.passRate - b.passRate).slice(0, 5);

        // 2. Department Performance
        const deptPerformance = departments.map(dept => {
            const deptStudents = students.filter(s => s.department === dept);
            const validCGPA = deptStudents.filter(s => parseFloat(s.cgpa) > 0);
            const avgCGPA = validCGPA.length ? (validCGPA.reduce((a, b) => a + parseFloat(b.cgpa), 0) / validCGPA.length).toFixed(2) : 0;

            // Pass rate calculation?
            // Let's use the same logic as dashboard or reuse the staff aggregation roughly
            return {
                name: dept,
                cgpa: avgCGPA
            };
        });

        // 3. Subject Performance (Overall)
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
            avgMarks: (s.marks / s.total).toFixed(1)
        }));

        const sortedSubjects = [...subjectPerformance].sort((a, b) => b.passRate - a.passRate);
        const bestSubjects = sortedSubjects.slice(0, 5);
        const worstSubjects = sortedSubjects.slice(Math.max(sortedSubjects.length - 5, 0)).reverse(); // Show worst first

        return {
            staffPerformance,
            topStaffByPassRate,
            bottomStaffByPassRate,
            deptPerformance,
            bestSubjects,
            worstSubjects
        };
    }, [students, staff, departments, selectedDept, loading]);

    if (loading) return <div className="p-8">Loading Analytics...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Academic Analytics</h1>
                    <p className="text-slate-500">Performance metrics and insights</p>
                </div>
                <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="px-4 py-2 bg-white rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 cursor-pointer"
                >
                    <option value="All">All Departments</option>
                    {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Staff Leaderboard */}
                <GlassCard>
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-emerald-500" /> Top Performing Staff (Pass Rate)
                    </h3>
                    <div className="space-y-3">
                        {analyticsData.topStaffByPassRate.map((s, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-emerald-50/50 rounded-lg border border-emerald-100">
                                <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full bg-emerald-200 flex items-center justify-center text-xs font-bold text-emerald-800">
                                        {i + 1}
                                    </span>
                                    <div>
                                        <p className="font-medium text-slate-800">{s.name}</p>
                                        <p className="text-xs text-slate-500">{s.dept} • {s.studentsTaught} Students</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="block font-bold text-emerald-600">{s.passRate}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </GlassCard>

                {/* Low Performance Staff */}
                <GlassCard>
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <TrendingDown className="w-5 h-5 text-red-500" /> Needs Improvement (Staff)
                    </h3>
                    <div className="space-y-3">
                        {analyticsData.bottomStaffByPassRate.map((s, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-red-50/50 rounded-lg border border-red-100">
                                <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full bg-red-200 flex items-center justify-center text-xs font-bold text-red-800">
                                        {i + 1}
                                    </span>
                                    <div>
                                        <p className="font-medium text-slate-800">{s.name}</p>
                                        <p className="text-xs text-slate-500">{s.dept} • {s.studentsTaught} Students</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="block font-bold text-red-600">{s.passRate}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </GlassCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <GlassCard>
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Subject Performance (Avg Marks)</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={analyticsData.bestSubjects}
                                layout="vertical"
                                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E2E8F0" />
                                <XAxis type="number" domain={[0, 100]} hide />
                                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                                <Tooltip cursor={{ fill: '#F1F5F9' }} />
                                <Bar dataKey="avgMarks" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>

                <GlassCard>
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Most Difficult Subjects (Lowest Pass %)</h3>
                    <div className="space-y-3">
                        {analyticsData.worstSubjects.map((s, i) => (
                            <div key={i} className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="flex justify-between mb-1">
                                        <span className="text-sm font-medium text-slate-700">{s.name}</span>
                                        <span className="text-sm font-bold text-red-500">{s.passRate}% Pass</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-2">
                                        <div className="bg-red-500 h-2 rounded-full" style={{ width: `${s.passRate}%` }}></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default Analytics;
