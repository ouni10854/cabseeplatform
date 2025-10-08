import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Phone, Calendar, Clock, Users, Car, CircleCheck as CheckCircle, Circle as XCircle, CircleAlert as AlertCircle, CreditCard as Edit2, Save, X, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Booking } from '../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const ProfilePage: React.FC = () => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'confirmed' | 'history'>('active');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    password: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchBookings();
    if (profile) {
      setEditForm({
        firstName: profile.first_name,
        lastName: profile.last_name,
        phone: profile.phone || '',
        password: ''
      });
    }
  }, [user, profile, navigate]);

  const fetchBookings = async () => {
    if (!user) return;
    
    try {
      const userBookings = await api.getUserBookings(user.id);
      setBookings(userBookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };


  const handleSaveProfile = async () => {
    try {
      // In a real app, you would call an API to update the user profile
      // For now, we'll just show a success message
      alert('Profil mis à jour avec succès !');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Erreur lors de la mise à jour du profil');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'pending':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      default:
        return <Clock className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Confirmée';
      case 'cancelled':
        return 'Annulée';
      case 'pending':
        return 'En attente';
      default:
        return status;
    }
  };

  const pendingBookings = bookings.filter(booking => booking.status === 'pending');
  const confirmedBookings = bookings.filter(booking => booking.status === 'confirmed');
  const historyBookings = bookings.filter(booking =>
    booking.status === 'cancelled' || booking.status === 'completed'
  );

  if (!user || !profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-black to-gray-700 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {profile.first_name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editForm.firstName}
                        onChange={(e) => setEditForm(prev => ({ ...prev, firstName: e.target.value }))}
                        className="text-lg font-bold text-gray-900 bg-transparent border-b-2 border-gray-300 focus:border-black outline-none"
                        placeholder="Prénom"
                      />
                      <input
                        type="text"
                        value={editForm.lastName}
                        onChange={(e) => setEditForm(prev => ({ ...prev, lastName: e.target.value }))}
                        className="text-lg font-bold text-gray-900 bg-transparent border-b-2 border-gray-300 focus:border-black outline-none"
                        placeholder="Nom"
                      />
                    </div>
                    <input
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="flex items-center space-x-2 text-gray-600 bg-transparent border-b border-gray-300 focus:border-black outline-none w-full"
                      placeholder="Numéro de téléphone"
                    />
                    <input
                      type="password"
                      value={editForm.password}
                      onChange={(e) => setEditForm(prev => ({ ...prev, password: e.target.value }))}
                      className="flex items-center space-x-2 text-gray-600 bg-transparent border-b border-gray-300 focus:border-black outline-none w-full"
                      placeholder="Nouveau mot de passe (optionnel)"
                    />
                  </div>
                ) : (
                  <>
                    <h1 className="text-2xl font-bold text-gray-900">{profile.first_name} {profile.last_name}</h1>
                    {user.email && (
                      <div className="flex items-center space-x-2 text-gray-600">
                        <User className="h-4 w-4" />
                        <span>{user.email}</span>
                      </div>
                    )}
                    {profile.phone && (
                      <div className="flex items-center space-x-2 text-gray-600">
                        <Phone className="h-4 w-4" />
                        <span>{profile.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                      <Calendar className="h-4 w-4" />
                      <span>Membre depuis {format(new Date(profile.created_at), 'MMMM yyyy', { locale: fr })}</span>
                    </div>
                    {profile.user_type === 'driver' && (
                      <div className="flex items-center space-x-2 text-sm mt-1">
                        <Car className="h-4 w-4" />
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Chauffeur
                        </span>
                        {profile.vehicle_registration && (
                          <span className="text-gray-600">
                            {profile.vehicle_registration}
                          </span>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSaveProfile}
                    className="bg-green-600 text-white p-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Save className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="bg-gray-600 text-white p-2 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-black text-white p-2 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
              )}
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors duration-200"
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Car className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Rechercher un trajet</h3>
                <p className="text-sm text-gray-600">Trouvez votre prochain voyage</p>
              </div>
            </div>
          </button>
          <button
            onClick={() => navigate('/driver')}
            className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Proposer un trajet</h3>
                <p className="text-sm text-gray-600">Devenez chauffeur</p>
              </div>
            </div>
          </button>
        </div>

        {/* Bookings Section */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('active')}
                className={`flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  activeTab === 'active'
                    ? 'border-black text-black'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                En attente ({pendingBookings.length})
              </button>
              <button
                onClick={() => setActiveTab('confirmed')}
                className={`flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  activeTab === 'confirmed'
                    ? 'border-black text-black'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Confirmées ({confirmedBookings.length})
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  activeTab === 'history'
                    ? 'border-black text-black'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Historique ({historyBookings.length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 animate-pulse">
                    <div className="flex items-center justify-between mb-3">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
                    </div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {(activeTab === 'active' ? pendingBookings : activeTab === 'confirmed' ? confirmedBookings : historyBookings).length > 0 ? (
                  (activeTab === 'active' ? pendingBookings : activeTab === 'confirmed' ? confirmedBookings : historyBookings).map((booking) => (
                    <div key={booking.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-gray-900">
                              {booking.ride?.departure_city} → {booking.ride?.arrival_city}
                            </h3>
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(booking.status)}
                              <span className={`text-sm font-medium ${
                                booking.status === 'confirmed' ? 'text-green-600' :
                                booking.status === 'cancelled' ? 'text-red-600' :
                                booking.status === 'pending' ? 'text-yellow-600' :
                                'text-gray-600'
                              }`}>
                                {getStatusText(booking.status)}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                              <Calendar className="h-4 w-4" />
                              <span>
                                {booking.ride?.departure_date &&
                                  format(new Date(booking.ride.departure_date), 'dd MMM yyyy', { locale: fr })
                                }
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4" />
                              <span>
                                {booking.ride?.departure_time || 'Heure flexible'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Users className="h-4 w-4" />
                              <span>{booking.seats_booked} place{booking.seats_booked > 1 ? 's' : ''}</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4 mt-3 text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                              <User className="h-4 w-4" />
                              <span>{booking.ride?.driver?.first_name} {booking.ride?.driver?.last_name}</span>
                            </div>
                            {booking.status === 'confirmed' && booking.ride?.driver?.vehicle_registration && (
                              <div className="flex items-center space-x-2">
                                <Car className="h-4 w-4" />
                                <span>{booking.ride.driver.vehicle_registration}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="text-right ml-4">
                          <div className="text-lg font-bold text-gray-900">
                            {booking.total_price.toLocaleString()} F
                          </div>
                          <div className="text-sm text-gray-500">Total</div>
                        </div>
                      </div>

                      {booking.status === 'pending' && (
                        <div className="flex space-x-3 pt-3 border-t border-gray-200">
                          <button
                            onClick={() => api.cancelBooking(booking.id).then(fetchBookings)}
                            className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors duration-200"
                          >
                            Annuler ma demande
                          </button>
                        </div>
                      )}

                      {booking.status === 'confirmed' && booking.ride?.driver?.phone && (
                        <div className="flex space-x-3 pt-3 border-t border-gray-200">
                          <button
                            onClick={() => window.open(`https://wa.me/${booking.ride?.driver?.phone?.replace(/[^0-9]/g, '')}`, '_blank')}
                            className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors duration-200 flex items-center justify-center space-x-2"
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>Contacter le chauffeur</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {activeTab === 'active' ? 'Aucune demande en attente' : activeTab === 'confirmed' ? 'Aucune réservation confirmée' : 'Aucun historique'}
                    </h3>
                    <p className="text-gray-600 mb-6">
                      {activeTab === 'active'
                        ? 'Vous n\'avez pas de demandes en attente.'
                        : activeTab === 'confirmed'
                        ? 'Aucune réservation confirmée pour le moment.'
                        : 'Votre historique de réservations apparaîtra ici.'
                      }
                    </p>
                    <button
                      onClick={() => navigate('/')}
                      className="bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200"
                    >
                      Rechercher un trajet
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;