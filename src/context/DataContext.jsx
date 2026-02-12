import React, { createContext, useContext, useState, useEffect } from 'react';
import universityData from '../data/university_data.json';

const DataContext = createContext();

export const useData = () => {
    return useContext(DataContext);
};

export const DataProvider = ({ children }) => {
    const [data, setData] = useState({
        students: [],
        staff: [],
        departments: [],
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate loading/fetching
        setTimeout(() => {
            setData(universityData);
            setLoading(false);
        }, 500);
    }, []);

    return (
        <DataContext.Provider value={{ ...data, loading }}>
            {children}
        </DataContext.Provider>
    );
};
