import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ArrowUpDown, Eye, Briefcase, Plus, X, Edit2, Trash2 } from 'lucide-react';
import { cn } from '../utils/cn';

const StaffList = () => {
    const { staff, departments, loading, addStaff, updateStaff, deleteStaff, seedDatabase } = useData();
    const { user } = useAuth();
    const [search, setSearch] = useState('');
    const [selectedDept, setSelectedDept] = useState('All');
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [editingId, setEditingId] = useState(null);
    const [expandedSubjects, setExpandedSubjects] = useState({});

    const [newStaff, setNewStaff] = useState({
        name: '',
        staff_id: '',
        department: 'CSE',
        experience_years: 0,
        gender: 'Female',
        subjects_handled: '' // Will split by comma
    });

    const filteredStaff = useMemo(() => {
        if (loading) return [];

        let result = staff.filter(s => {
            const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                s.staff_id.toLowerCase().includes(search.toLowerCase());
            const matchesDept = selectedDept === 'All' || s.department === selectedDept;
            return matchesSearch && matchesDept;
        });

        if (sortConfig.key) {
            result.sort((a, b) => {
                let aValue = a[sortConfig.key];
                let bValue = b[sortConfig.key];

                // Handle numeric
                if (sortConfig.key === 'experience_years') {
                    aValue = parseInt(aValue);
                    bValue = parseInt(bValue);
                }

                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return result;
    }, [staff, search, selectedDept, sortConfig, loading]);

    const toggleSubjects = (staffId) => {
        setExpandedSubjects(prev => ({
            ...prev,
            [staffId]: !prev[staffId]
        }));
    };

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const openEditModal = (staffMember) => {
        setModalMode('edit');
        setEditingId(staffMember.id);
        const subjectsStr = Array.isArray(staffMember.subjects_handled)
            ? staffMember.subjects_handled.join(', ')
            : staffMember.subjects_handled;
        setNewStaff({ ...staffMember, subjects_handled: subjectsStr });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this faculty member?")) {
            try {
                await deleteStaff(id);
            } catch (error) {
                alert("Error deleting staff: " + error.message);
            }
        }
    };

    const handleSubmitStaff = async (e) => {
        e.preventDefault();
        try {
            if (!newStaff.name || !newStaff.staff_id) return;

            const subjects = newStaff.subjects_handled.split(',').map(s => s.trim()).filter(s => s);

            if (modalMode === 'add') {
                await addStaff({
                    ...newStaff,
                    experience_years: parseInt(newStaff.experience_years),
                    subjects_handled: subjects,
                    total_students_taught: 0,
                    pass_count: 0,
                    fail_count: 0,
                    pass_percentage: "0",
                    fail_percentage: "0"
                });
            } else {
                await updateStaff(editingId, {
                    ...newStaff,
                    experience_years: parseInt(newStaff.experience_years),
                    subjects_handled: subjects
                });
            }
            setIsModalOpen(false);
            setNewStaff({
                name: '',
                staff_id: '',
                department: 'CSE',
                experience_years: 0,
                gender: 'Female',
                subjects_handled: ''
            });
        } catch (error) {
            alert(`Error ${modalMode === 'add' ? 'adding' : 'updating'} staff: ` + error.message);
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
                        Faculty Directory
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">View and manage {staff.length} teaching staff members</p>
                </div>
                {user?.role === 'admin' && (
                    <button
                        onClick={() => {
                            setModalMode('add');
                            setNewStaff({ name: '', staff_id: '', department: 'CSE', experience_years: 0, gender: 'Female', subjects_handled: '' });
                            setIsModalOpen(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-lg shadow-primary-500/30 transition-all font-medium"
                    >
                        <Plus className="w-4 h-4" />
                        Add Faculty
                    </button>
                )}
            </div>

            <div className="glass-panel p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search name or ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 pr-4 py-2.5 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all dark:text-white"
                    />
                </div>

                <div className="relative flex-1 md:flex-none w-full md:w-auto">
                    <select
                        value={selectedDept}
                        onChange={(e) => setSelectedDept(e.target.value)}
                        className="w-full md:w-64 pl-4 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 cursor-pointer appearance-none text-slate-700 dark:text-slate-200 font-medium hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                    >
                        <option value="All">All Departments</option>
                        {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                    </select>
                    <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th className="pl-6 w-1/4">Staff Profile</th>
                                <th>ID</th>
                                <th className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" onClick={() => handleSort('department')}>
                                    <div className="flex items-center gap-1">Department <ArrowUpDown className="w-3 h-3" /></div>
                                </th>
                                <th className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" onClick={() => handleSort('experience_years')}>
                                    <div className="flex items-center gap-1">Experience <ArrowUpDown className="w-3 h-3" /></div>
                                </th>
                                <th className="w-1/4">Subjects</th>
                                <th className="pr-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence mode='wait'>
                                {staff.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                            <div className="flex flex-col items-center gap-4">
                                                <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full">
                                                    <Search className="w-8 h-8 opacity-40" />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-1">No Staff Data Found</h3>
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
                                ) : filteredStaff.length > 0 ? (
                                    filteredStaff.map((s, index) => (
                                        <motion.tr
                                            key={s.staff_id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2, delay: index * 0.05 }}
                                            className="group hover:bg-slate-50 dark:hover:bg-slate-800/50"
                                        >
                                            <td className="pl-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                                                        {s.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-slate-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                                                            {s.name}
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">{s.gender}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 text-sm font-mono text-slate-500 dark:text-slate-400">
                                                {s.staff_id}
                                            </td>
                                            <td className="py-4">
                                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                                    {s.department}
                                                </span>
                                            </td>
                                            <td className="py-4 text-sm text-slate-600 dark:text-slate-300">
                                                <div className="flex items-center gap-2">
                                                    <Briefcase className="w-4 h-4 text-slate-400" />
                                                    {s.experience_years} Years
                                                </div>
                                            </td>
                                            <td className="py-4 text-sm text-slate-500 dark:text-slate-400">
                                                <div className="flex flex-wrap gap-1">
                                                    {(expandedSubjects[s.staff_id] ? s.subjects_handled : s.subjects_handled.slice(0, 2)).map((sub, i) => (
                                                        <span key={i} className="inline-block px-2 py-0.5 bg-slate-50 dark:bg-slate-800/50 rounded text-xs border border-slate-100 dark:border-slate-800">
                                                            {sub}
                                                        </span>
                                                    ))}
                                                    {s.subjects_handled.length > 2 && (
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); toggleSubjects(s.staff_id); }}
                                                            className="text-xs text-primary-500 hover:text-primary-600 dark:text-primary-400 self-center font-medium cursor-pointer bg-transparent border-none p-0 ml-1 transition-colors"
                                                        >
                                                            {expandedSubjects[s.staff_id] ? "Show less" : `+${s.subjects_handled.length - 2} more`}
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="pr-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link to={`/staff/${s.staff_id}`}>
                                                        <button className="p-2 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-all" title="View Details">
                                                            <Eye className="w-5 h-5" />
                                                        </button>
                                                    </Link>
                                                    {user?.role === 'admin' && (
                                                        <>
                                                            <button onClick={() => openEditModal(s)} className="p-2 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-all" title="Edit Faculty">
                                                                <Edit2 className="w-5 h-5" />
                                                            </button>
                                                            <button onClick={() => handleDelete(s.id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-all" title="Delete Faculty">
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
                                                <p>No faculty members found matching your filters.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Staff Modal */}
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
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                    {modalMode === 'add' ? 'Add New Faculty' : 'Edit Faculty'}
                                </h2>
                                <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmitStaff} className="p-6 space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Start Name</label>
                                    <input
                                        type="text"
                                        value={newStaff.name}
                                        onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                                        className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Staff ID</label>
                                        <input
                                            type="text"
                                            value={newStaff.staff_id}
                                            onChange={(e) => setNewStaff({ ...newStaff, staff_id: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Gender</label>
                                        <select
                                            value={newStaff.gender}
                                            onChange={(e) => setNewStaff({ ...newStaff, gender: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                        >
                                            <option value="Female">Female</option>
                                            <option value="Male">Male</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Department</label>
                                        <select
                                            value={newStaff.department}
                                            onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                        >
                                            {departments.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Experience (Years)</label>
                                        <input
                                            type="number"
                                            value={newStaff.experience_years}
                                            onChange={(e) => setNewStaff({ ...newStaff, experience_years: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                            min="0"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Subjects Handled (comma separated)</label>
                                    <input
                                        type="text"
                                        value={newStaff.subjects_handled}
                                        onChange={(e) => setNewStaff({ ...newStaff, subjects_handled: e.target.value })}
                                        className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                        placeholder="e.g. Python, DBMS, OS"
                                    />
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
                                        className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium shadow-lg shadow-primary-500/30 transition-all"
                                    >
                                        {modalMode === 'add' ? 'Add Faculty' : 'Save Changes'}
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

export default StaffList;
