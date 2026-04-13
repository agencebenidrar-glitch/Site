import { Routes, Route, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminBookings from './AdminBookings';
import AdminStats from './AdminStats';
import AdminCalendar from './AdminCalendar';
import AdminPromos from './AdminPromos';
import AdminClients from './AdminClients';
import AdminDrivers from './AdminDrivers';
import AdminWalkIn from './AdminWalkIn';
import AdminTripDetail from './AdminTripDetail';
import AdminSettings from './AdminSettings';
import AdminPassengerTrips from './AdminPassengerTrips';

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const navItems = [
    { to: '/admin', label: 'Reservations', end: true },
    { to: '/admin/stats', label: 'Statistiques' },
    { to: '/admin/calendar', label: 'Calendrier' },
    { to: '/admin/clients', label: 'Clients' },
    { to: '/admin/drivers', label: 'Chauffeurs' },
    { to: '/admin/promos', label: 'Codes promo' },
    { to: '/admin/walk-in', label: 'Réservation agence' },
    { to: '/admin/trips', label: 'Voyages' },

    // ✅ AJOUT MENU
    { to: '/admin/voyages-personnes', label: 'Voyages passagers' },

    { to: '/admin/settings', label: 'Paramètres' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-lg">✈</span>
            </div>
            <div>
              <span className="font-bold text-gray-900">
                Beni Drar Transport
              </span>
              <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                Admin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{user?.name}</span>
            <button
              onClick={logout}
              className="text-sm text-red-500 hover:text-red-700 font-medium"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-100 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-6 flex gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `py-3 px-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Routes>
          <Route index element={<AdminBookings />} />
          <Route path="stats" element={<AdminStats />} />
          <Route path="calendar" element={<AdminCalendar />} />
          <Route path="clients" element={<AdminClients />} />
          <Route path="drivers" element={<AdminDrivers />} />
          <Route path="promos" element={<AdminPromos />} />
          <Route path="walk-in" element={<AdminWalkIn />} />
          <Route path="trips" element={<AdminTripDetail />} />
          <Route path="settings" element={<AdminSettings />} />

          {/* ✅ AJOUT ROUTE */}
          <Route
            path="voyages-personnes"
            element={<AdminPassengerTrips />}
          />
        </Routes>
      </main>
    </div>
  );
}