import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Layout from './components/Layout/Layout';
import HomePage from './pages/HomePage';
import RideResultsPage from './pages/RideResultsPage';
import AuthPage from './pages/AuthPage';
import DriverDashboard from './pages/DriverDashboard';
import ProfilePage from './pages/ProfilePage';

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/rides" element={<RideResultsPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/driver" element={<DriverDashboard />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Routes>
          </Layout>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;