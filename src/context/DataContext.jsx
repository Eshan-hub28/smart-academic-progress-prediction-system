import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase/firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, where } from 'firebase/firestore';
import universityData from '../data/university_data.json';

const DataContext = createContext();

export const useData = () => {
    return useContext(DataContext);
};

export const DataProvider = ({ children }) => {
    const [students, setStudents] = useState([]);
    const [staff, setStaff] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);

    // Initial Data Fetching from Firestore
    useEffect(() => {
        setLoading(true);

        let studentsLoaded = false;
        let staffLoaded = false;

        const checkLoading = () => {
            if (studentsLoaded && staffLoaded) {
                setLoading(false);
            }
        };

        // Subscribe to students
        const unsubStudents = onSnapshot(collection(db, "students"),
            (snapshot) => {
                const studentList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setStudents(studentList);
                studentsLoaded = true;
                checkLoading();
            },
            (error) => {
                console.error("Error fetching students: ", error);
                // Even on error, we should probably stop loading to avoid infinite spinner,
                // or handle it with an error state. For now, we allow app to load with empty data.
                studentsLoaded = true;
                checkLoading();
            }
        );

        // Subscribe to staff
        const unsubStaff = onSnapshot(collection(db, "staff"),
            (snapshot) => {
                const staffList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setStaff(staffList);
                staffLoaded = true;
                checkLoading();
            },
            (error) => {
                console.error("Error fetching staff: ", error);
                staffLoaded = true;
                checkLoading();
            }
        );

        // Subscribe to departments (using static for now)
        setDepartments(universityData.departments);

        return () => {
            unsubStudents();
            unsubStaff();
        };
    }, []);

    // CRUD Operations
    const addStudent = async (studentData) => {
        try {
            await addDoc(collection(db, "students"), studentData);
        } catch (error) {
            console.error("Error adding student: ", error);
            throw error;
        }
    };

    const updateStudent = async (id, updatedData) => {
        try {
            const studentRef = doc(db, "students", id);
            await updateDoc(studentRef, updatedData);
        } catch (error) {
            console.error("Error updating student: ", error);
            throw error;
        }
    };

    const deleteStudent = async (id) => {
        try {
            await deleteDoc(doc(db, "students", id));
        } catch (error) {
            console.error("Error deleting student: ", error);
            throw error;
        }
    };

    const addStaff = async (staffData) => {
        try {
            await addDoc(collection(db, "staff"), staffData);
        } catch (error) {
            console.error("Error adding staff: ", error);
            throw error;
        }
    };

    const seedDatabase = async () => {
        console.log("Seeding started... check console for details.");
        // This function is kept for reference or manual Trigger
    };

    return (
        <DataContext.Provider value={{
            students,
            staff,
            departments,
            loading,
            addStudent,
            updateStudent,
            deleteStudent,
            addStaff,
            seedDatabase
        }}>
            {children}
        </DataContext.Provider>
    );
};
