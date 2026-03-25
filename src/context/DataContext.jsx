import React, { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import universityData from '../data/university_data.json';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [staff, setStaff] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const fetchStudents = async () => {
        if (!user) return;
        try {
            const res = await fetch(`${API_URL}/students`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            const data = await res.json();
            const mappedData = data.map(item => ({ ...item, id: item._id }));
            setStudents(mappedData);
        } catch (error) {
            console.error("Error fetching students: ", error);
        }
    };

    const fetchStaff = async () => {
        if (!user) return;
        try {
            const res = await fetch(`${API_URL}/staff`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            const data = await res.json();
            const mappedData = data.map(item => ({ ...item, id: item._id }));
            setStaff(mappedData);
        } catch (error) {
            console.error("Error fetching staff: ", error);
        }
    };

    useEffect(() => {
        if (!user) {
            setStudents([]);
            setStaff([]);
            setLoading(false);
            return;
        }

        setLoading(true);

        const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
        socket.on('students_change', fetchStudents);
        socket.on('staff_change', fetchStaff);

        Promise.all([fetchStudents(), fetchStaff()]).then(() => {
            setLoading(false);
        });
        setDepartments(universityData.departments);

        return () => {
            socket.disconnect();
        };
    }, [user]);

    const addStudent = async (studentData) => {
        const res = await fetch(`${API_URL}/students`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user.token}`
            },
            body: JSON.stringify(studentData)
        });
        if (!res.ok) throw new Error("Error adding student");
    };

    const updateStudent = async (id, updatedData) => {
        // We use _id from Mongo
        const studentId = updatedData._id || id;
        const res = await fetch(`${API_URL}/students/${studentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user.token}`
            },
            body: JSON.stringify(updatedData)
        });
        if (!res.ok) throw new Error("Error updating student");
    };

    const deleteStudent = async (id) => {
        const res = await fetch(`${API_URL}/students/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${user.token}` }
        });
        if (!res.ok) throw new Error("Error deleting student");
    };

    const addStaff = async (staffData) => {
        const res = await fetch(`${API_URL}/staff`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user.token}`
            },
            body: JSON.stringify(staffData)
        });
        if (!res.ok) throw new Error("Error adding staff");
    };

    const updateStaff = async (id, updatedData) => {
        const staffId = updatedData._id || id;
        const res = await fetch(`${API_URL}/staff/${staffId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user.token}`
            },
            body: JSON.stringify(updatedData)
        });
        if (!res.ok) throw new Error("Error updating staff");
    };

    const deleteStaff = async (id) => {
        const res = await fetch(`${API_URL}/staff/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${user.token}` }
        });
        if (!res.ok) throw new Error("Error deleting staff");
    };

    const seedDatabase = async () => {
        console.log("Seeding started... check console for details.");
        setLoading(true);
        try {
            if (universityData.staff && universityData.staff.length > 0) {
                await fetch(`${API_URL}/staff/seed`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${user.token}`
                    },
                    body: JSON.stringify(universityData.staff)
                });
            }
            if (universityData.students && universityData.students.length > 0) {
                await fetch(`${API_URL}/students/seed`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${user.token}`
                    },
                    body: JSON.stringify(universityData.students)
                });
            }
            console.log("Seeding completed successfully!");
            alert("Database seeded successfully!");
        } catch (error) {
            console.error("Error Seeding Database: ", error);
            alert("Error seeding database.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <DataContext.Provider value={{
            students, staff, departments, loading,
            addStudent, updateStudent, deleteStudent,
            addStaff, updateStaff, deleteStaff,
            seedDatabase
        }}>
            {children}
        </DataContext.Provider>
    );
};
