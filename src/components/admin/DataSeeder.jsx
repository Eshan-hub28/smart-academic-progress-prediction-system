import React, { useState } from 'react';
import { db } from '../../firebase/firebase';
import { collection, writeBatch, doc } from 'firebase/firestore';
import universityData from '../../data/university_data.json';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const DataSeeder = () => {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    const seedCollection = async (collectionName, dataArray, idField) => {
        setLoading(true);
        setStatus(`Seeding ${collectionName}...`);

        try {
            const batchSize = 400; // Safe limit below 500
            let batch = writeBatch(db);
            let count = 0;
            let total = 0;

            for (const item of dataArray) {
                const docRef = doc(db, collectionName, String(item[idField]));
                batch.set(docRef, item);
                count++;
                total++;

                if (count >= batchSize) {
                    await batch.commit();
                    setStatus(`Seeded ${total} items to ${collectionName}...`);
                    batch = writeBatch(db);
                    count = 0;
                }
            }

            if (count > 0) {
                await batch.commit();
            }

            setStatus(`Successfully seeded ${total} items to ${collectionName}!`);
        } catch (error) {
            console.error("Error seeding:", error);
            setStatus(`Error seeding ${collectionName}: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const seedDepartments = async () => {
        // Departments are usually simple strings in the JSON, we need to make them objects
        // Or store them in a single document 'config/departments' if simple array
        // But for consistency let's make a collection 'departments' where ID = name
        const deptData = universityData.departments.map(d => ({ id: d, name: d }));
        await seedCollection('departments', deptData, 'id');
    };

    return (
        <div className="min-h-screen p-8 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white">
            <div className="max-w-2xl mx-auto space-y-8">
                <h1 className="text-3xl font-bold">Database Seeder</h1>
                <p className="text-slate-500">
                    Use this tool to populate your Firestore database with the mock data from `university_data.json`.
                    Caution: This will overwrite existing documents with the same IDs.
                </p>

                {status && (
                    <div className={`p-4 rounded-lg font-mono text-sm ${status.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {status}
                    </div>
                )}

                <div className="space-y-4">
                    <button
                        onClick={seedDepartments}
                        disabled={loading}
                        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium disabled:opacity-50"
                    >
                        Seed Departments
                    </button>

                    <button
                        onClick={() => seedCollection('staff', universityData.staff, 'staff_id')}
                        disabled={loading}
                        className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium disabled:opacity-50"
                    >
                        Seed Staff ({universityData.staff.length} items)
                    </button>

                    <button
                        onClick={() => seedCollection('students', universityData.students, 'student_id')}
                        disabled={loading}
                        className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium disabled:opacity-50"
                    >
                        Seed Students ({universityData.students ? universityData.students.length : 'N/A'} items)
                    </button>
                </div>

                <div className="pt-8 border-t border-slate-200 dark:border-slate-800">
                    <button
                        onClick={() => navigate('/')}
                        className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DataSeeder;
