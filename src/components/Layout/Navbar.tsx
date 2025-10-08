import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Car, User, LogOut, Plus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../NotificationBell';

const Navbar: React.FC = () => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = async () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = async () => {
    await logout();
    setShowLogoutConfirm(false);
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Car className="h-8 w-8 text-black" />
            <span className="text-xl font-bold text-black">Cabsee</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors ${
                isActive('/') 
                  ? 'text-black border-b-2 border-black pb-2' 
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              Accueil
            </Link>
            {profile?.user_type === 'driver' ? (
              <Link
                to="/driver"
                className={`text-sm font-medium transition-colors ${
                  isActive('/driver')
                    ? 'text-black border-b-2 border-black pb-2'
                    : 'text-gray-600 hover:text-black'
                }`}
              >
                Mes trajets
              </Link>
            ) : (
              <Link
                to="/rides"
                className={`text-sm font-medium transition-colors ${
                  isActive('/rides')
                    ? 'text-black border-b-2 border-black pb-2'
                    : 'text-gray-600 hover:text-black'
                }`}
              >
                Rechercher un trajet
              </Link>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <span className="hidden sm:inline text-sm text-gray-600">
                  Bonjour, {profile?.first_name || 'Utilisateur'}
                </span>
                <NotificationBell />
                <Link
                  to="/profile"
                  className={`p-2 rounded-full transition-colors ${
                    isActive('/profile') ? 'bg-gray-100' : 'hover:bg-gray-100'
                  }`}
                >
                  <User className="h-5 w-5 text-gray-600" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <LogOut className="h-5 w-5 text-gray-600" />
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="bg-black text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-800 transition-colors"
              >
                Se connecter
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden pb-3 border-t border-gray-200 mt-1 pt-3">
          <div className="flex justify-center">
            <Link
              to="/driver"
              className="flex items-center space-x-2 bg-black text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              <span>Créer une annonce</span>
            </Link>
          </div>
        </div>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">Confirmation</h3>
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <p className="text-gray-700 mb-6">
              Êtes-vous sûr de vouloir vous déconnecter ?
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 px-4 py-2.5 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;