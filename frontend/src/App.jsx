import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Shared Layout & Guards
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ToastNotification from './components/ToastNotification';

// Public & Auth Pages
import Home from './pages/Home';
import Login from './pages/Login';
import RegisterFarmer from './pages/RegisterFarmer';
import RegisterOfficer from './pages/RegisterOfficer';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import EmailVerification from './pages/EmailVerification';

// Core Agricultural Feature Pages
import CropsGuide from './pages/CropsGuide';
import CropDetail from './pages/CropDetail';
import MyCrops from './pages/MyCrops';
import WeatherAdvisory from './pages/WeatherAdvisory';
import DiseaseDetection from './pages/DiseaseDetection';
import FertilizerGuide from './pages/FertilizerGuide';
import MarketPrices from './pages/MarketPrices';
import GovernmentSchemes from './pages/GovernmentSchemes';
import FarmCalculator from './pages/FarmCalculator';
import PersonalizedRecommendations from './pages/PersonalizedRecommendations';

// Role Dashboards & Profile
import FarmerDashboard from './pages/FarmerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<RegisterFarmer />} />
                <Route path="/register-officer" element={<RegisterOfficer />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email" element={<EmailVerification />} />

                {/* Agricultural Knowledge & Tools */}
                <Route path="/crops" element={<CropsGuide />} />
                <Route path="/crops/:id" element={<CropDetail />} />
                <Route path="/weather" element={<WeatherAdvisory />} />
                <Route path="/disease-detection" element={<DiseaseDetection />} />
                <Route path="/fertilizers" element={<FertilizerGuide />} />
                <Route path="/market-prices" element={<MarketPrices />} />
                <Route path="/schemes" element={<GovernmentSchemes />} />
                <Route path="/calculator" element={<FarmCalculator />} />
                <Route path="/recommendations" element={<PersonalizedRecommendations />} />

                {/* Authenticated Farmer / Officer Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['FARMER', 'OFFICER', 'ADMIN']}>
                      <FarmerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-crops"
                  element={
                    <ProtectedRoute allowedRoles={['FARMER', 'OFFICER', 'ADMIN']}>
                      <MyCrops />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute allowedRoles={['FARMER', 'OFFICER', 'ADMIN']}>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                {/* Officer / Admin Management Portal */}
                <Route
                  path="/admin-dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['OFFICER', 'ADMIN']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
            <ToastNotification />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
