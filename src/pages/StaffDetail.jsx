import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import GlassCard from '../components/ui/GlassCard';
import StatusBadge from '../components/ui/StatusBadge';
import { ChevronLeft, Briefcase, UserCheck, UserX, Star, Users } from 'lucide-react';

const StaffDetail = () => {
    const { id } = useParams();
    const { staff, students, loading } = useData();

    const staffMember = useMemo(() => {
        if (loading) return null;
        return staff.find(s => s.staff_id === id);
    }, [staff, id, loading]);

    const stats = useMemo(() => {
        if (!staffMember || loading) return null;

        let totalStudentsTaught = 0;
        let totalPass = 0;
        let totalFail = 0;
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
                        else totalFail++;

                        totalMarks += sub.marks;
                        countMarks++;

                        if (sub.marks >= 80) above8++;
                        if (sub.marks < 70) below7++;

                        // Identify struggling student (Fail or Low Marks < 60)
                        if (sub.marks < 60) {
                            strugglingStudents.push({
                                student_name: student.name,
                                student_id: student.student_id,
                                subject: sub.subject_name,
                                marks: sub.marks,
                                weak_area: sub.improvement_insights?.suggested_focus || 'General Concepts',
                                priority: sub.marks < 40 ? 'High' : 'Medium'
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
            strugglingStudents
        };
    }, [staffMember, students, loading]);

    if (loading) return <div className="p-8">Loading...</div>;
    if (!staffMember) return <div className="p-8">Staff not found</div>;

    return (
        <div className="space-y-6">
            <Link to="/staff" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-600 transition-colors">
                <ChevronLeft className="w-4 h-4" /> Back to Staff
            </Link>

            <GlassCard className="relative overflow-hidden">
                <div className="flex flex-col md:flex-row gap-6 items-center md:items-start relative z-10">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                        {staffMember.name.charAt(0)}
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-3xl font-bold text-slate-900">{staffMember.name}</h1>
                        <p className="text-slate-500 mt-1">{staffMember.staff_id} • {staffMember.department}</p>
                        <div className="mt-2 text-sm text-slate-600 bg-slate-100 inline-block px-3 py-1 rounded-full">
                            {staffMember.experience_years} Years Experience
                        </div>

                        <div className="mt-4 flex flex-wrap gap-4 justify-center md:justify-start">
                            <div className="flex gap-4">
                                <div className="text-center px-4 py-2 border-r border-slate-200 last:border-0">
                                    <span className="block text-2xl font-bold text-slate-800">{stats.passPercentage}%</span>
                                    <span className="text-xs text-slate-500 uppercase font-semibold">Pass Rate</span>
                                </div>
                                <div className="text-center px-4 py-2 border-r border-slate-200 last:border-0">
                                    <span className="block text-2xl font-bold text-slate-800">{stats.avgMarks}</span>
                                    <span className="text-xs text-slate-500 uppercase font-semibold">Avg Marks</span>
                                </div>
                                <div className="text-center px-4 py-2">
                                    <span className="block text-2xl font-bold text-slate-800">{stats.totalStudentsTaught}</span>
                                    <span className="text-xs text-slate-500 uppercase font-semibold">Students</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Briefcase className="w-48 h-48" />
                </div>
            </GlassCard>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <GlassCard className="flex items-center gap-4">
                    <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                        <UserCheck className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="block text-xl font-bold text-slate-800">{stats.above8}</span>
                        <span className="text-xs text-slate-500">Students &gt; 80 Marks</span>
                    </div>
                </GlassCard>
                <GlassCard className="flex items-center gap-4">
                    <div className="p-3 bg-red-100 text-red-600 rounded-lg">
                        <UserX className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="block text-xl font-bold text-slate-800">{stats.below7}</span>
                        <span className="text-xs text-slate-500">Students &lt; 70 Marks</span>
                    </div>
                </GlassCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <GlassCard>
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Users className="w-5 h-5 text-indigo-600" /> Students Struggling in Subjects
                        </h3>
                        {stats.strugglingStudents.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                                        <tr>
                                            <th className="px-4 py-3 rounded-l-lg">Student</th>
                                            <th className="px-4 py-3">Subject</th>
                                            <th className="px-4 py-3 text-center">Marks</th>
                                            <th className="px-4 py-3">Weak Area</th>
                                            <th className="px-4 py-3 rounded-r-lg text-center">Priority</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {stats.strugglingStudents.slice(0, 10).map((stu, i) => (
                                            <tr key={i} className="hover:bg-slate-50/50">
                                                <td className="px-4 py-3 font-medium text-slate-700">
                                                    <Link to={`/students/${stu.student_id}`} className="hover:text-indigo-600 hover:underline">
                                                        {stu.student_name}
                                                    </Link>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-slate-500">{stu.subject}</td>
                                                <td className="px-4 py-3 text-center font-bold text-red-500">{stu.marks}</td>
                                                <td className="px-4 py-3 text-sm text-slate-600">{stu.weak_area}</td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${stu.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                                        {stu.priority}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {stats.strugglingStudents.length > 10 && (
                                    <div className="mt-2 text-center text-sm text-slate-500 italic">
                                        And {stats.strugglingStudents.length - 10} more students...
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="p-8 text-center text-slate-500">
                                No students are currently struggling in this staff member's subjects.
                            </div>
                        )}
                    </GlassCard>
                </div>

                <div>
                    <GlassCard>
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Subject Pool</h3>
                        <div className="flex flex-wrap gap-2">
                            {staffMember.subjects_handled.map(sub => (
                                <span key={sub} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-sm border border-slate-200">
                                    {sub}
                                </span>
                            ))}
                        </div>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
};

export default StaffDetail;
