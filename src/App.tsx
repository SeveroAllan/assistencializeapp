import React from 'react';
import { MemoryRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './features/auth/context/AuthContext';
import Login from './features/auth/components/Login';
import Dashboard from './features/dashboard/components/Dashboard';
import ProtectedRoute from './features/auth/components/ProtectedRoute';
import Register from './features/auth/components/Register';
import UpdateNotification from './features/updates/components/UpdateNotification';
import './App.css';

import Onboarding from './features/auth/components/Onboarding';

import BillingPage from './features/billing/components/BillingPage';

function App() {
  return (
    <AuthProvider>
      <UpdateNotification />
      <Router>
        <Routes>
          <Route path="/" element={<Onboarding />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/billing" element={<BillingPage />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
