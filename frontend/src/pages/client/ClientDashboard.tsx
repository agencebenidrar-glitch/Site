import { Routes, Route, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

import NewBooking from './NewBooking';
import MyBookings from './MyBookings';
import ClientCalendar from './ClientCalendar';
import PaymentPage from './PaymentPage';
import MyProfile from './MyProfile';
import MesVoyages from './MesVoyages';
import MaFidelite from './MaFidelite';

export default function ClientDashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-lg">✈</span>
            </div>
            <span className="font-bold text-gray-900">
              Beni Drar Transport
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">
              Bonjour, {user?.name}
            </span>
            <button
              onClick={logout}
              className="text-sm text-red-500 hover:text-red-700 font-medium"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* Nav */}
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 flex gap-6">
          <NavLink
            to="/client"
            end
            className={({ isActive }) =>
              `py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`
            }
          >
            Nouvelle réservation
          </NavLink>

          <NavLink
            to="/client/bookings"
            className={({ isActive }) =>
              `py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`
            }
          >
            Mes bagages
          </NavLink>

          <NavLink
            to="/client/calendar"
            className={({ isActive }) =>
              `py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`
            }
          >
            Calendrier
          </NavLink>

          <NavLink
            to="/client/mes-voyages"
            className={({ isActive }) =>
              `py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`
            }
          >
            Mes voyages
          </NavLink>
          
          <NavLink
            to="/client/profile"
            className={({ isActive }) =>
              `py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`
            }
          >
            Mon profil
          </NavLink>

          <NavLink
            to="/client/fidelite"
            className={({ isActive }) =>
              `py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`
            }
          >
            Fidélité
          </NavLink>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        <Routes>
          <Route index element={<NewBooking />} />
          <Route path="bookings" element={<MyBookings />} />
          <Route path="calendar" element={<ClientCalendar />} />
          <Route path="payment/:bookingId" element={<PaymentPage />} />
          <Route path="profile" element={<MyProfile />} />
          <Route path="mes-voyages" element={<MesVoyages />} />
          <Route path="fidelite" element={<MaFidelite />} />
        </Routes>
      </main>
    </div>
  );
}