import { Bell, Search, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

const pageTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your fleet operations' },
  '/vehicles': { title: 'Fleet Vehicles', subtitle: 'Manage your vehicle inventory' },
  '/drivers': { title: 'Drivers', subtitle: 'Manage driver profiles and assignments' },
  '/trips': { title: 'Trip Management', subtitle: 'Track and manage all trips' },
  '/maintenance': { title: 'Maintenance', subtitle: 'Service records and upcoming maintenance' },
  '/fuel-logs': { title: 'Fuel Logs', subtitle: 'Track fuel consumption and costs' },
  '/reports': { title: 'Reports & Analytics', subtitle: 'Business insights and performance metrics' },
};

export default function Header({ onMobileMenuOpen }) {
  const { user } = useAuth();
  const location = useLocation();
  const pageInfo = pageTitles[location.pathname] || { title: 'TransitOps', subtitle: '' };

  const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U';

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0 z-10">
      {/* Left: Mobile menu + Page title */}
      <div className="flex items-center gap-4">
        <button
          id="mobile-menu-btn"
          className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
          onClick={onMobileMenuOpen}
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-gray-900 leading-tight">{pageInfo.title}</h1>
          <p className="text-xs text-gray-400 hidden sm:block">{pageInfo.subtitle}</p>
        </div>
      </div>

      {/* Right: Search + Notifications + User */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 w-56">
          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            id="header-search"
            type="text"
            placeholder="Quick search..."
            className="bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none w-full"
          />
        </div>

        {/* Notifications */}
        <button
          id="notifications-btn"
          className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-gray-100">
          <div className="w-8 h-8 bg-gradient-to-br from-sky-400 to-sky-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {getInitials(user?.name)}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-800 leading-tight">{user?.name}</p>
            <p className="text-xs text-gray-400">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
