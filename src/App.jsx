import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import StudentList from './pages/StudentList';
import StudentDetail from './pages/StudentDetail';
import StaffList from './pages/StaffList';
import StaffDetail from './pages/StaffDetail';
import Analytics from './pages/Analytics';
import Rankings from './pages/Rankings';
import { DataProvider } from './context/DataContext';
import { ThemeProvider } from './context/ThemeContext';

// Placeholders for other pages
const Placeholder = ({ title }) => (
  <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200">
    <h2 className="text-xl font-bold mb-2">{title}</h2>
    <p className="text-slate-500">This module is under development.</p>
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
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
    </ThemeProvider>
  );
}

export default App;
