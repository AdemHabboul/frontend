import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import ProfileManagement from './components/Profile/ProfileManagement';
import UserManagement from './components/UserManagement';
import ParcoursManagement from './components/ParcoursManagement';
import AssignmentManagement from './components/AssignmentManagement';
import './App.css';

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  // Déterminer la page de redirection selon le rôle
  const getDefaultRoute = () => {
    if (!isAuthenticated) return '/login';
    if (user?.role === 'COLLABORATEUR') return '/assignments';
    return '/dashboard';
  };

  return (
    <Routes>
      <Route 
        path="/login" 
        element={!isAuthenticated ? <Login /> : <Navigate to={getDefaultRoute()} />} 
      />
      <Route 
        path="/dashboard" 
        element={isAuthenticated && user?.role !== 'COLLABORATEUR' ? <Dashboard /> : <Navigate to={getDefaultRoute()} />} 
      />
      <Route 
        path="/profile" 
        element={isAuthenticated ? <ProfileManagement /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/users" 
        element={isAuthenticated && user?.role === 'ADMINISTRATEUR' ? <UserManagement /> : <Navigate to={getDefaultRoute()} />} 
      />
      <Route 
        path="/parcours" 
        element={isAuthenticated ? <ParcoursManagement /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/assignments" 
        element={isAuthenticated ? <AssignmentManagement /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/analytics" 
        element={isAuthenticated && user?.role !== 'COLLABORATEUR' ? <AnalyticsDashboard /> : <Navigate to={getDefaultRoute()} />} 
      />
      <Route path="/" element={<Navigate to={getDefaultRoute()} />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <AppRoutes />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
