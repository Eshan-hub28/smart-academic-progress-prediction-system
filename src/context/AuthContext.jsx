import { useContext, createContext, useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticating, setIsAuthenticating] = useState(true);

    const checkAuthStatus = () => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setIsAuthenticating(false);
    };

    const googleSignIn = () => {
        alert("Google sign-in is disabled. Please use standard email/password.");
    };

    const logOut = () => {
        localStorage.removeItem('user');
        setUser(null);
    };

    const signUp = async (email, password, role = 'staff') => {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to sign up');
        
        localStorage.setItem('user', JSON.stringify(data));
        setUser(data);
        return data;
    };

    const signIn = async (email, password) => {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to sign in');
        
        localStorage.setItem('user', JSON.stringify(data));
        setUser(data);
        return data;
    };

    useEffect(() => {
        checkAuthStatus();
    }, []);

    return (
        <AuthContext.Provider value={{ user, googleSignIn, logOut, signUp, signIn, isAuthenticating }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
