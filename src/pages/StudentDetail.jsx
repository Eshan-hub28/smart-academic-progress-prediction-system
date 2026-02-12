import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import GlassCard from '../components/ui/GlassCard';
import StatusBadge from '../components/ui/StatusBadge';
import { ChevronLeft, GraduationCap, AlertCircle, BookOpen, User } from 'lucide-react';

const StudentDetail = () => {
    const { id } = useParams();
    const { students, loading } = useData();
    const [activeSem, setActiveSem] = useState(1);

    const student = useMemo(() => {
        if (loading) return null;
        return students.find(s => s.student_id === id);
    }, [students, id, loading]);

    if (loading) return <div className="p-8">Loading...</div>;
    if (!student) return <div className="p-8">Student not found</div>;

    const currentSemData = student.semesters.find(s => s.semester === activeSem);

    // Failure Analysis logic
    const failedSubjects = student.semesters.flatMap(sem =>
        sem.subjects.filter(sub => sub.result === 'Fail').map(sub => ({ ...sub, semester: sem.semester }))
    );

    return (
        <div className="space-y-6">
            <Link to="/students" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-600 transition-colors">
                <ChevronLeft className="w-4 h-4" /> Back to Students
            </Link>

            {/* Header Profile */}
            <GlassCard className="relative overflow-hidden">
                <div className="flex flex-col md:flex-row gap-6 items-center md:items-start relative z-10">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                        {student.name.charAt(0)}
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-3xl font-bold text-slate-900">{student.name}</h1>
                        <p className="text-slate-500 mt-1">{student.student_id} • {student.department} • Year {student.year}</p>

                        <div className="mt-4 flex flex-wrap gap-4 justify-center md:justify-start">
                            <div className="px-4 py-2 bg-indigo-50 rounded-lg border border-indigo-100 text-indigo-700">
                                <span className="block text-xs uppercase tracking-wider font-semibold opacity-70">CGPA</span>
                                <span className="text-2xl font-bold">{student.cgpa}</span>
                            </div>
                            <div className="px-4 py-2 bg-slate-50 rounded-lg border border-slate-100 text-slate-700">
                                <span className="block text-xs uppercase tracking-wider font-semibold opacity-70">Semesters</span>
                                <span className="text-2xl font-bold">{student.semesters.length}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <GraduationCap className="w-48 h-48" />
                </div>
            </GlassCard>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Academic History */}
                <div className="lg:col-span-2 space-y-6">
                    <GlassCard>
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-indigo-600" /> Academic History
                        </h3>

                        {/* Tabs */}
                        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                            {student.semesters.map(sem => (
                                <button
                                    key={sem.semester}
                                    onClick={() => setActiveSem(sem.semester)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeSem === sem.semester
                                        ? 'bg-indigo-600 text-white shadow-md'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                >
                                    Semester {sem.semester}
                                </button>
                            ))}
                        </div>

                        {/* Subject Table */}
                        {currentSemData && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                                        <tr>
                                            <th className="px-4 py-3 rounded-l-lg">Subject</th>
                                            <th className="px-4 py-3">Staff</th>
                                            <th className="px-4 py-3 text-center">Marks</th>
                                            <th className="px-4 py-3 text-center">Result</th>
                                            <th className="px-4 py-3 rounded-r-lg text-center">Arrear</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {currentSemData.subjects.map((sub, idx) => (
                                            <tr key={idx} className="hover:bg-slate-50/50">
                                                <td className="px-4 py-3 font-medium text-slate-700">{sub.subject_name}</td>
                                                <td className="px-4 py-3 text-sm text-slate-500">{sub.staff_name}</td>
                                                <td className={`px-4 py-3 text-center font-bold ${sub.marks < 50 ? 'text-red-500' : 'text-slate-700'}`}>
                                                    {sub.marks}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <StatusBadge status={sub.result} />
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    {sub.arrear_status && <span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span>}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                                    <div className="text-sm font-medium text-slate-600">
                                        Semester GPA: <span className="text-indigo-600 font-bold ml-1">{currentSemData.gpa}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </GlassCard>
                </div>

                {/* Right Column: Insights & Focus Areas */}
                <div className="space-y-6">
                    {failedSubjects.length > 0 ? (
                        <GlassCard className="border-red-100 bg-red-50/30">
                            <div className="flex items-center gap-2 text-red-600 font-bold text-lg mb-4">
                                <AlertCircle className="w-5 h-5" />
                                Subjects Requiring Attention
                            </div>

                            <div className="space-y-4">
                                {failedSubjects.map((sub, idx) => (
                                    <div key={idx} className="bg-white p-4 rounded-xl border border-red-100 shadow-sm">
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-bold text-slate-800">{sub.subject_name}</h4>
                                            <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded">Sem {sub.semester}</span>
                                        </div>

                                        {sub.improvement_insights && (
                                            <>
                                                <div className="mb-3">
                                                    <p className="text-xs text-slate-400 uppercase font-semibold">Suggested Focus</p>
                                                    <p className="text-sm text-slate-700 mt-1">{sub.improvement_insights.specific_advice || sub.improvement_insights.suggested_focus}</p>
                                                </div>
                                                <div className="mb-3">
                                                    <p className="text-xs text-slate-400 uppercase font-semibold">Recommendation</p>
                                                    <p className="text-sm text-indigo-600 mt-1 font-medium bg-indigo-50 p-2 rounded-lg">
                                                        {sub.improvement_insights.recommended_action}
                                                    </p>
                                                </div>
                                                {sub.improvement_insights.learning_resource && (
                                                    <div>
                                                        <p className="text-xs text-slate-400 uppercase font-semibold">Learning Resource</p>
                                                        <a
                                                            href={sub.improvement_insights.learning_resource}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-sm text-blue-600 hover:text-blue-800 hover:underline mt-1 block truncate"
                                                        >
                                                            {sub.improvement_insights.learning_resource}
                                                        </a>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </GlassCard>
                    ) : (
                        <GlassCard className="bg-emerald-50/50 border-emerald-100">
                            <div className="flex flex-col items-center text-center p-4">
                                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-3">
                                    <GraduationCap className="w-8 h-8" />
                                </div>
                                <h3 className="text-lg font-bold text-emerald-800">Excellent Progress!</h3>
                                <p className="text-sm text-emerald-600 mt-2">This student has cleared all subjects without arrears. Keep up the great work.</p>
                            </div>
                        </GlassCard>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentDetail;
