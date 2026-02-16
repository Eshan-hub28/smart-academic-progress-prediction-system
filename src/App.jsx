import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import StudentList from './pages/StudentList';
import StudentDetail from './pages/StudentDetail';
import StaffList from './pages/StaffList';
import StaffDetail from './pages/StaffDetail';
import Analytics from './pages/Analytics';
import Rankings from './pages/Rankings';
import Login from './pages/Login';
import Signup from './pages/Signup';
import DataSeeder from './components/admin/DataSeeder';
import { DataProvider } from './context/DataContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, isAuthenticating } = useAuth();

  if (isAuthenticating) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Protected Admin Route for Seeding Data */}
              <Route path="/admin/seed" element={
                <ProtectedRoute>
                  <DataSeeder />
                </ProtectedRoute>
              } />

              {/* Main App Routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<Dashboard />} />
                <Route path="students" element={<StudentList />} />
                <Route path="students/:id" element={<StudentDetail />} />
                <Route path="staff" element={<StaffList />} />
                <Route path="staff/:id" element={<StaffDetail />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="rankings" element={<Rankings />} />
              </Route>
            </Routes>
          </Router>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
