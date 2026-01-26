import React from 'react';
import { MemoryRouter, Routes, Route, BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './features/auth/context/AuthContext';
import Login from './features/auth/components/Login';
import Dashboard from './features/dashboard/components/Dashboard';
import ProtectedRoute from './features/auth/components/ProtectedRoute';
import Register from './features/auth/components/Register';
import UpdateNotification from './features/updates/components/UpdateNotification';
import './App.css';

import Onboarding from './features/auth/components/Onboarding';
import LandingPage from './features/landing/components/LandingPage';
import DownloadPage from './features/landing/components/DownloadPage';
import BillingPage from './features/billing/components/BillingPage';

// Routes for the Desktop Application (Electron)
// Uses MemoryRouter to avoid URL issues in file:// protocol and Electron
const SystemApp = () => (
  <AuthProvider>
    <UpdateNotification />
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<Onboarding />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/billing" element={<BillingPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  </AuthProvider>
);

// Routes for the Marketing Website (Browser)
// Uses BrowserRouter for proper URL handling (SEO friendly)
const WebsiteApp = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/download" element={<DownloadPage />} />
      {/* Fallback configuration: redirect any unknown route to Landing */}
      <Route path="*" element={<LandingPage />} />
    </Routes>
  </BrowserRouter>
);

function App() {
  // Detect if running inside Electron environment
  // Electron sets specific userAgent strings
  const isElectron = window.navigator.userAgent.toLowerCase().includes(' electron/');

  // If running in Electron -> Show the System App
  if (isElectron) {
    return <SystemApp />;
  }

  // If running in standard Browser -> Show the Marketing Website
  return <WebsiteApp />;
}

export default App;
