import { Routes, Route, Navigate } from 'react-router-dom';
import type { ReactElement } from 'react';
import { useAuth } from './context/AuthContext';

import PublicLayout from './layouts/PublicLayout';
import HomePage from './pages/public/HomePage';
import VoyagesPage from './pages/public/VoyagesPage';
import TarifsPage from './pages/public/TarifsPage';
import ContactPage from './pages/public/ContactPage';
import FAQPage from './pages/public/FAQPage';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

import ClientDashboard from './pages/client/ClientDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import DriverDashboard from './pages/driver/DriverDashboard';

import TrackingPage from './pages/TrackingPage';
import MentionsLegales from './pages/legal/MentionsLegales';
import PolitiqueConfidentialite from './pages/legal/PolitiqueConfidentialite';
import CGV from './pages/legal/CGV';
import ReservationPublique from './pages/public/ReservationPublique';

import VoyagesPersonnesPage from './pages/public/VoyagesPersonnesPage';
import ReserverPlace from './pages/client/ReserverPlace';
import MesVoyages from './pages/client/MesVoyages';

const PrivateRoute = ({ children, roles }: { children: ReactElement; roles?: string[] }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

function App() {
  const { user, isAuthenticated } = useAuth();

  const getHome = () => {
    if (!isAuthenticated) return <Navigate to="/" />;
    if (user?.role === 'admin') return <Navigate to="/admin" />;
    if (user?.role === 'driver') return <Navigate to="/driver" />;
    return <Navigate to="/client" />;
  };

  return (
    <Routes>
      {/* Site public */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/voyages" element={<VoyagesPage />} />
        <Route path="/tarifs" element={<TarifsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/suivi" element={<TrackingPage />} />
        <Route path="/track/:id" element={<TrackingPage />} />
        <Route path="/mentions-legales" element={<MentionsLegales />} />
        <Route path="/politique-confidentialite" element={<PolitiqueConfidentialite />} />
        <Route path="/cgv" element={<CGV />} />
        <Route path="/reserver" element={<ReservationPublique />} />
        <Route path="/voyages-personnes" element={<VoyagesPersonnesPage />} />
      </Route>

      {/* Auth */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Dashboard redirect */}
      <Route path="/dashboard" element={getHome()} />

      {/* Espace client */}
      <Route path="/client/*" element={
        <PrivateRoute roles={['client']}>
          <ClientDashboard />
        </PrivateRoute>
      } />

      <Route path="/reserver-place/:tripId" element={
        <PrivateRoute roles={['client']}>
          <ReserverPlace />
          </PrivateRoute>
      } />

      {/* Espace admin */}
      <Route path="/admin/*" element={
        <PrivateRoute roles={['admin']}>
          <AdminDashboard />
        </PrivateRoute>
      } />

      {/* Espace chauffeur */}
      <Route path="/driver/*" element={
        <PrivateRoute roles={['driver']}>
          <DriverDashboard />
        </PrivateRoute>
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;