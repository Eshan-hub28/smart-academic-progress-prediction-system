import React, { useMemo } from 'react';
import { useData } from '../context/DataContext';
import GlassCard from '../components/ui/GlassCard';
import { Users, GraduationCap, TrendingUp, TrendingDown, BookOpen } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const Dashboard = () => {
    const { students, staff, departments, loading } = useData();

    const stats = useMemo(() => {
        if (loading) return null;

        const totalStudents = students.length;
        const totalStaff = staff.length;

        // Calculate Overall Avg CGPA
        const validCGPAStudents = students.filter(s => parseFloat(s.cgpa) > 0);
        const avgCGPA = (validCGPAStudents.reduce((acc, curr) => acc + parseFloat(curr.cgpa), 0) / validCGPAStudents.length).toFixed(2);

        // Calculate Pass/Fail Percentage (Overall based on last semester results of all students)
        // Actually, let's look at the "result" of all subjects of all students? Or student status?
        // Let's approximate: A student is "Passing" if they have NO current arrears in their latest semester.
        // Or just look at the dataset's "fail_count" logic if we had it per student. 
        // Let's count total subjects passed vs failed across the board for a "Activity Pass %"
        let totalSubjects = 0;
        let totalPassedSubjects = 0;

        students.forEach(s => {
            s.semesters.forEach(sem => {
                sem.subjects.forEach(sub => {
                    totalSubjects++;
                    if (sub.result === 'Pass') totalPassedSubjects++;
                });
            });
        });

        const passPercentage = ((totalPassedSubjects / totalSubjects) * 100).toFixed(1);
        const failPercentage = (100 - passPercentage).toFixed(1);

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
            return { name: dept, cgpa: avg };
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
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
                    <p className="text-slate-500">Welcome back, Admin</p>
                </div>
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-white rounded-full text-sm font-medium text-slate-600 shadow-sm border border-slate-200">
                        Spring 2024
                    </span>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <GlassCard className="relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <GraduationCap className="w-24 h-24" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-slate-500 font-medium">Total Students</span>
                        <span className="text-3xl font-bold text-slate-800 mt-2">{stats.totalStudents}</span>
                        <span className="text-xs text-green-600 flex items-center gap-1 mt-2 font-medium">
                            <TrendingUp className="w-3 h-3" /> +12% from last year
                        </span>
                    </div>
                </GlassCard>

                <GlassCard className="relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Users className="w-24 h-24" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-slate-500 font-medium">Total Staff</span>
                        <span className="text-3xl font-bold text-slate-800 mt-2">{stats.totalStaff}</span>
                        <span className="text-xs text-slate-400 mt-2">Across 6 Departments</span>
                    </div>
                </GlassCard>

                <GlassCard className="relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <BookOpen className="w-24 h-24" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-slate-500 font-medium">Avg CGPA</span>
                        <span className="text-3xl font-bold text-primary-600 mt-2">{stats.avgCGPA}</span>
                        <span className="text-xs text-slate-400 mt-2">Overall Performance</span>
                    </div>
                </GlassCard>

                <GlassCard className="relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <TrendingUp className="w-24 h-24" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-slate-500 font-medium">Pass Percentage</span>
                        <span className="text-3xl font-bold text-emerald-600 mt-2">{stats.passPercentage}%</span>
                        <span className="text-xs text-red-500 flex items-center gap-1 mt-2 font-medium">
                            <TrendingDown className="w-3 h-3" /> {stats.failPercentage}% Failure Rate
                        </span>
                    </div>
                </GlassCard>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <GlassCard className="lg:col-span-2">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">Department-wise Average CGPA</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={departmentData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B' }} domain={[0, 10]} />
                                <Tooltip
                                    cursor={{ fill: '#F1F5F9' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="cgpa" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>

                <GlassCard>
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">Gender Distribution</h3>
                    <div className="h-72 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={genderData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {genderData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default Dashboard;
