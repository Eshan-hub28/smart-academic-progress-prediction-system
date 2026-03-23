import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ArrowUpDown, Eye, ChevronLeft, ChevronRight, SlidersHorizontal, Download, Plus, X, Edit2, Trash2 } from 'lucide-react';
import { cn } from '../utils/cn';

const StudentList = () => {
    const { students, departments, loading, addStudent, updateStudent, deleteStudent, seedDatabase } = useData();
    const [search, setSearch] = useState('');
    const [selectedDept, setSelectedDept] = useState('All');
    const [selectedYear, setSelectedYear] = useState('All');
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [editingId, setEditingId] = useState(null);
    const [newStudent, setNewStudent] = useState({ name: '', student_id: '', department: 'CSE', year: 1, cgpa: 0, gender: 'Male' });
    const { user } = useAuth();

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const filteredStudents = useMemo(() => {
        if (loading) return [];

        let result = students.filter(student => {
            const matchesSearch = student.name.toLowerCase().includes(search.toLowerCase()) ||
                student.student_id.toLowerCase().includes(search.toLowerCase());
            const matchesDept = selectedDept === 'All' || student.department === selectedDept;
            const matchesYear = selectedYear === 'All' || student.year.toString() === selectedYear;

            return matchesSearch && matchesDept && matchesYear;
        });

        if (sortConfig.key) {
            result.sort((a, b) => {
                let aValue = a[sortConfig.key];
                let bValue = b[sortConfig.key];

                if (sortConfig.key === 'cgpa' || sortConfig.key === 'year') {
                    aValue = parseFloat(aValue);
                    bValue = parseFloat(bValue);
                }

                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return result;
    }, [students, search, selectedDept, selectedYear, sortConfig, loading]);

    const paginatedStudents = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredStudents.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredStudents, currentPage]);

    const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const openEditModal = (student) => {
        setModalMode('edit');
        setEditingId(student.id);
        setNewStudent({ ...student });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this student?")) {
            try {
                await deleteStudent(id);
            } catch (error) {
                alert("Error deleting student: " + error.message);
            }
        }
    };

    const handleSubmitStudent = async (e) => {
        e.preventDefault();
        try {
            if (!newStudent.name || !newStudent.student_id) return;

            if (modalMode === 'add') {
                await addStudent({
                    ...newStudent,
                    year: parseInt(newStudent.year),
                    cgpa: parseFloat(newStudent.cgpa),
                    semesters: []
                });
            } else {
                await updateStudent(editingId, {
                    ...newStudent,
                    year: parseInt(newStudent.year),
                    cgpa: parseFloat(newStudent.cgpa)
                });
            }
            setIsModalOpen(false);
            setNewStudent({ name: '', student_id: '', department: 'CSE', year: 1, cgpa: 0, gender: 'Male' });
        } catch (error) {
            alert(`Error ${modalMode === 'add' ? 'adding' : 'updating'} student: ` + error.message);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                        Students Directory
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and view {students.length} student records</p>
                </div>
                <div className="flex gap-2">
                    {user?.role === 'admin' && (
                        <button
                            onClick={() => { setModalMode('add'); setNewStudent({ name: '', student_id: '', department: 'CSE', year: 1, cgpa: 0, gender: 'Male' }); setIsModalOpen(true); }}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-500/30 transition-all font-medium"
                        >
                            <Plus className="w-4 h-4" />
                            Add Student
                        </button>
                    )}
                    <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg shadow-emerald-500/30 transition-all font-medium">
                        <Download className="w-4 h-4" />
                        Export CSV
                    </button>
                </div>
            </div>

            <div className="glass-panel p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search by name or ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 pr-4 py-2.5 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all dark:text-white"
                    />
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:flex-none">
                        <select
                            value={selectedDept}
                            onChange={(e) => setSelectedDept(e.target.value)}
                            className="w-full pl-4 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 cursor-pointer appearance-none text-slate-700 dark:text-slate-200 font-medium hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                        >
                            <option value="All">All Departments</option>
                            {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                        </select>
                        <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>

                    <div className="relative flex-1 md:flex-none">
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="w-full pl-4 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 cursor-pointer appearance-none text-slate-700 dark:text-slate-200 font-medium hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                        >
                            <option value="All">All Years</option>
                            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                        </select>
                        <SlidersHorizontal className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                </div>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th className="pl-6 w-1/4">Student Profile</th>
                                <th>ID</th>
                                <th className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" onClick={() => handleSort('department')}>
                                    <div className="flex items-center gap-1">Department <ArrowUpDown className="w-3 h-3" /></div>
                                </th>
                                <th className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" onClick={() => handleSort('year')}>
                                    <div className="flex items-center gap-1">Year <ArrowUpDown className="w-3 h-3" /></div>
                                </th>
                                <th className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" onClick={() => handleSort('cgpa')}>
                                    <div className="flex items-center gap-1">CGPA <ArrowUpDown className="w-3 h-3" /></div>
                                </th>
                                <th className="pr-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence mode='wait'>
                                {students.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                            <div className="flex flex-col items-center gap-4">
                                                <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full">
                                                    <Search className="w-8 h-8 opacity-40" />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-1">No Student Data Found</h3>
                                                    <p className="max-w-xs mx-auto mb-4">The database appears to be empty. You can seed it with sample data to get started.</p>
                                                    <button
                                                        onClick={seedDatabase}
                                                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium shadow-lg shadow-indigo-500/30 transition-all"
                                                    >
                                                        Seed Database
                                                    </button>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ) : paginatedStudents.length > 0 ? (
                                    paginatedStudents.map((student, index) => (
                                        <motion.tr
                                            key={student.student_id || index}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2, delay: index * 0.05 }}
                                            className="group hover:bg-slate-50 dark:hover:bg-slate-800/50"
                                        >
                                            <td className="pl-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                                                        {student.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-slate-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                                                            {student.name}
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">{student.gender}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 text-sm font-mono text-slate-500 dark:text-slate-400">
                                                {student.student_id}
                                            </td>
                                            <td className="py-4">
                                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                                    {student.department}
                                                </span>
                                            </td>
                                            <td className="py-4 text-sm text-slate-600 dark:text-slate-300">
                                                Year {student.year}
                                            </td>
                                            <td className="py-4">
                                                <div className={cn(
                                                    "inline-flex px-2 py-0.5 rounded text-sm font-bold",
                                                    parseFloat(student.cgpa) >= 8 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400" :
                                                        parseFloat(student.cgpa) < 6 ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400" :
                                                            "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400"
                                                )}>
                                                    {student.cgpa}
                                                </div>
                                            </td>
                                            <td className="pr-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link to={`/students/${student.student_id}`}>
                                                        <button className="p-2 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-all" title="View Details">
                                                            <Eye className="w-5 h-5" />
                                                        </button>
                                                    </Link>
                                                    {user?.role === 'admin' && (
                                                        <>
                                                            <button onClick={() => openEditModal(student)} className="p-2 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-all" title="Edit Student">
                                                                <Edit2 className="w-5 h-5" />
                                                            </button>
                                                            <button onClick={() => handleDelete(student.id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-all" title="Delete Student">
                                                                <Trash2 className="w-5 h-5" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                            <div className="flex flex-col items-center gap-2">
                                                <Search className="w-8 h-8 opacity-20" />
                                                <p>No students found matching your filters.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                        Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{Math.min(filteredStudents.length, (currentPage - 1) * itemsPerPage + 1)}</span> to <span className="font-semibold text-slate-700 dark:text-slate-200">{Math.min(filteredStudents.length, currentPage * itemsPerPage)}</span> of <span className="font-semibold text-slate-700 dark:text-slate-200">{filteredStudents.length}</span> students
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let pageNum = i + 1;
                                if (totalPages > 5 && currentPage > 3) {
                                    pageNum = currentPage - 2 + i;
                                }
                                if (pageNum > totalPages) return null;

                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => setCurrentPage(pageNum)}
                                        className={cn(
                                            "w-8 h-8 rounded-lg text-sm font-medium transition-all",
                                            currentPage === pageNum
                                                ? "bg-primary-600 text-white shadow-md shadow-primary-500/30"
                                                : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                                        )}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Add Student Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800"
                        >
                            <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-800">
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{modalMode === 'add' ? 'Add New Student' : 'Edit Student'}</h2>
                                <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmitStudent} className="p-6 space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                                    <input
                                        type="text"
                                        value={newStudent.name}
                                        onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                                        className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Student ID</label>
                                        <input
                                            type="text"
                                            value={newStudent.student_id}
                                            onChange={(e) => setNewStudent({ ...newStudent, student_id: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Gender</label>
                                        <select
                                            value={newStudent.gender}
                                            onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Department</label>
                                        <select
                                            value={newStudent.department}
                                            onChange={(e) => setNewStudent({ ...newStudent, department: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            {departments.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Year</label>
                                        <select
                                            value={newStudent.year}
                                            onChange={(e) => setNewStudent({ ...newStudent, year: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium shadow-lg shadow-indigo-500/30 transition-all"
                                    >
                                        {modalMode === 'add' ? 'Add Student' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StudentList;
