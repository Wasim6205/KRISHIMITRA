import React, { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { Navbar } from './components/layout/Navbar';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { FarmerProfilePage } from './pages/FarmerProfilePage';
import { MandiPage } from './pages/MandiPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { StorePage } from './pages/StorePage';
import { CropDoctorPage } from './pages/CropDoctorPage';
import { QuestionsPage } from './pages/QuestionsPage';
import { ConsultationRoomPage } from './pages/ConsultationRoomPage';
import { BiddingPage } from './pages/BiddingPage';
import { AdminPage } from './pages/AdminPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function AppRoutes() {
  const [accountOpen, setAccountOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const shellProps = {
    accountOpen,
    setAccountOpen,
    servicesOpen,
    setServicesOpen
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar onOpenAccount={() => setAccountOpen(true)} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={['farmer']}>
                <FarmerProfilePage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mandi"
            element={
              <ProtectedRoute>
                <MandiPage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/knowledge"
            element={
              <ProtectedRoute>
                <KnowledgePage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/knowledge/:slug"
            element={
              <ProtectedRoute>
                <KnowledgePage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/store"
            element={
              <ProtectedRoute allowedRoles={['farmer', 'mentor', 'admin']}>
                <StorePage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crop-doctor"
            element={
              <ProtectedRoute allowedRoles={['farmer']}>
                <CropDoctorPage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/questions"
            element={
              <ProtectedRoute allowedRoles={['farmer', 'mentor']}>
                <QuestionsPage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/questions/:id"
            element={
              <ProtectedRoute allowedRoles={['farmer', 'mentor', 'admin']}>
                <QuestionsPage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/consultations/:id/room"
            element={
              <ProtectedRoute allowedRoles={['farmer', 'mentor']}>
                <ConsultationRoomPage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bidding"
            element={
              <ProtectedRoute allowedRoles={['farmer', 'buyer']}>
                <BiddingPage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminPage {...shellProps} />
              </ProtectedRoute>
            }
          />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
