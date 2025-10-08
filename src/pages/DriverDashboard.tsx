import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Car, CreditCard as Edit2, CircleCheck as CheckCircle, RotateCcw, TrendingUp, Users as UsersIcon, DollarSign, Calendar, ListFilter as Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Ride, Booking } from '../types';
import CreateRideForm from '../components/CreateRideForm';
import EditRideModal from '../components/EditRideModal';
import BookingRequestCard from '../components/BookingRequestCard';
import { supabase } from '../config/supabase';

const DriverDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [rides, setRides] = useState<Ride[]>([]);
  const [bookingRequests, setBookingRequests] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingRide, setEditingRide] = useState<Ride | null>(null);
  const [activeTab, setActiveTab] = useState<'rides' | 'requests'>('rides');
  const [bookingFilter, setBookingFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('all');

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    if (profile?.user_type !== 'driver') {
      navigate('/');
      return;
    }

    fetchData();
  }, [user, profile]);

  const fetchData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const [driverRides, requests] = await Promise.all([
        api.getDriverRides(user.id),
        api.getDriverBookingRequests(user.id)
      ]);
      setRides(driverRides);
      setBookingRequests(requests);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRide = async (rideId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce trajet ?')) return;

    try {
      await api.cancelRide(rideId);
      await fetchData();
    } catch (error) {
      console.error('Error cancelling ride:', error);
      alert('Erreur lors de la suppression du trajet');
    }
  };

  const handleToggleComplete = async (ride: Ride) => {
    try {
      const newStatus = ride.status === 'completed' ? 'active' : 'completed';

      const { error } = await supabase
        .from('rides')
        .update({ status: newStatus })
        .eq('id', ride.id);

      if (error) throw error;
      await fetchData();
    } catch (error) {
      console.error('Error toggling ride status:', error);
      alert('Erreur lors de la modification du statut');
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Date flexible';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (timeStr: string | null) => {
    if (!timeStr) return 'Heure flexible';
    const [hours, minutes] = timeStr.split(':');
    return `${hours}:${minutes}`;
  };

  const getRideTypeLabel = (type: string) => {
    const labels = {
      'ponctuel': 'Ponctuel',
      'quotidien': 'Quotidien',
      'hebdomadaire': 'Hebdomadaire',
      'occasionnel': 'Occasionnel'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getRideTypeColor = (type: string) => {
    const colors = {
      'ponctuel': 'bg-blue-100 text-blue-800',
      'quotidien': 'bg-green-100 text-green-800',
      'hebdomadaire': 'bg-yellow-100 text-yellow-800',
      'occasionnel': 'bg-gray-100 text-gray-800'
    };
    return colors[type as keyof typeof colors] || colors.occasionnel;
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'active': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800',
      'completed': 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || colors.active;
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'active': 'Actif',
      'cancelled': 'Annulé',
      'completed': 'Terminé'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const activeRides = rides.filter(r => r.status === 'active');
  const pendingRequests = bookingRequests.filter(b => b.status === 'pending');
  const confirmedBookings = bookingRequests.filter(b => b.status === 'confirmed');

  const totalSeatsBooked = confirmedBookings.reduce((sum, b) => sum + b.seats_booked, 0);
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.total_price, 0);

  const filteredBookings = bookingFilter === 'all'
    ? bookingRequests
    : bookingRequests.filter(b => b.status === bookingFilter);

  const getRideBookingCount = (rideId: string) => {
    return bookingRequests.filter(b => b.ride_id === rideId && b.status === 'pending').length;
  };

  const getRideConfirmedCount = (rideId: string) => {
    return bookingRequests.filter(b => b.ride_id === rideId && b.status === 'confirmed').length;
  };

  if (!user || !profile || profile.user_type !== 'driver') {
    return null;
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tableau de bord chauffeur</h1>
            <p className="text-gray-600 mt-1">
              Gérez vos trajets et vos réservations
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200 flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Publier un trajet</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Car className="h-5 w-5 text-blue-600" />
              </div>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{activeRides.length}</div>
            <div className="text-sm text-gray-600">Trajets actifs</div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Calendar className="h-5 w-5 text-yellow-600" />
              </div>
              {pendingRequests.length > 0 && (
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                  {pendingRequests.length}
                </span>
              )}
            </div>
            <div className="text-2xl font-bold text-gray-900">{pendingRequests.length}</div>
            <div className="text-sm text-gray-600">Demandes en attente</div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <UsersIcon className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{totalSeatsBooked}</div>
            <div className="text-sm text-gray-600">Places réservées</div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {totalRevenue.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Revenus estimés (F)</div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('rides')}
                className={`flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  activeTab === 'rides'
                    ? 'border-black text-black'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Mes trajets ({rides.length})
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 relative ${
                  activeTab === 'requests'
                    ? 'border-black text-black'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Demandes de réservation ({bookingRequests.length})
                {pendingRequests.length > 0 && (
                  <span className="absolute top-2 right-4 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
                    {pendingRequests.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'rides' ? (
              loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, index) => (
                    <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                      <div className="h-6 bg-gray-200 rounded mb-4 w-1/3"></div>
                      <div className="h-4 bg-gray-200 rounded mb-2 w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  ))}
                </div>
              ) : rides.length > 0 ? (
                <div className="space-y-4">
                  {rides.map((ride) => {
                    const pendingCount = getRideBookingCount(ride.id);
                    const confirmedCount = getRideConfirmedCount(ride.id);

                    return (
                      <div key={ride.id} className="bg-gray-50 rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-3">
                              <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getRideTypeColor(ride.ride_type)}`}>
                                {getRideTypeLabel(ride.ride_type)}
                              </span>
                              <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getStatusColor(ride.status)}`}>
                                {getStatusLabel(ride.status)}
                              </span>
                              {ride.ride_type === 'ponctuel' && pendingCount > 0 && (
                                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-yellow-100 text-yellow-800">
                                  {pendingCount} demande{pendingCount > 1 ? 's' : ''} en attente
                                </span>
                              )}
                              {ride.ride_type === 'ponctuel' && confirmedCount > 0 && (
                                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-100 text-green-800">
                                  {confirmedCount} place{confirmedCount > 1 ? 's' : ''} réservée{confirmedCount > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>

                            <div className="mb-2">
                              <div className="flex items-center gap-4">
                                <span className="text-lg font-semibold text-gray-900">{ride.departure_city}</span>
                                <span className="text-gray-400">→</span>
                                <span className="text-lg font-semibold text-gray-900">{ride.arrival_city}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-6 text-sm text-gray-600 flex-wrap">
                              <span>{formatDate(ride.departure_date)}</span>
                              {ride.departure_time && <span>{formatTime(ride.departure_time)}</span>}
                              <span>{ride.available_seats} / {ride.total_seats} places disponibles</span>
                              <span className="font-semibold text-gray-900">
                                {ride.price_per_seat.toLocaleString()} F {ride.price_type === 'par_voiture' ? '/ voiture' : '/ place'}
                              </span>
                            </div>
                            {ride.description && (
                              <div className="mt-2 text-sm text-gray-600 italic">
                                {ride.description}
                              </div>
                            )}

                            {ride.ride_type === 'ponctuel' && ride.available_seats < ride.total_seats && (
                              <div className="mt-3">
                                <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                                  <span>Remplissage</span>
                                  <span>{Math.round(((ride.total_seats - ride.available_seats) / ride.total_seats) * 100)}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${((ride.total_seats - ride.available_seats) / ride.total_seats) * 100}%` }}
                                  ></div>
                                </div>
                              </div>
                            )}
                          </div>

                          {ride.status !== 'cancelled' && (
                            <div className="flex items-center gap-2 ml-4">
                              <button
                                onClick={() => setEditingRide(ride)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Modifier le trajet"
                              >
                                <Edit2 className="h-5 w-5" />
                              </button>
                              <button
                                onClick={() => handleToggleComplete(ride)}
                                className={`p-2 rounded-lg transition-colors ${
                                  ride.status === 'completed'
                                    ? 'text-green-600 hover:bg-green-50'
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                                title={ride.status === 'completed' ? 'Réactiver le trajet' : 'Marquer comme complet'}
                              >
                                {ride.status === 'completed' ? (
                                  <RotateCcw className="h-5 w-5" />
                                ) : (
                                  <CheckCircle className="h-5 w-5" />
                                )}
                              </button>
                              <button
                                onClick={() => handleCancelRide(ride.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Supprimer le trajet"
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-16">
                  <Car className="h-20 w-20 text-gray-400 mx-auto mb-6" />
                  <h3 className="text-2xl font-semibold text-gray-900 mb-4">Aucun trajet publié</h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto">
                    Commencez à proposer vos trajets et gagnez de l'argent en aidant d'autres voyageurs.
                  </p>
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200 inline-flex items-center space-x-2"
                  >
                    <Plus className="h-5 w-5" />
                    <span>Publier mon premier trajet</span>
                  </button>
                </div>
              )
            ) : (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Demandes de réservation
                  </h3>
                  <div className="flex items-center space-x-2">
                    <Filter className="h-4 w-4 text-gray-600" />
                    <select
                      value={bookingFilter}
                      onChange={(e) => setBookingFilter(e.target.value as any)}
                      className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      <option value="all">Toutes</option>
                      <option value="pending">En attente</option>
                      <option value="confirmed">Confirmées</option>
                      <option value="cancelled">Refusées</option>
                    </select>
                  </div>
                </div>

                {loading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, index) => (
                      <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                        <div className="h-6 bg-gray-200 rounded mb-4 w-1/3"></div>
                        <div className="h-4 bg-gray-200 rounded mb-2 w-1/2"></div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    ))}
                  </div>
                ) : filteredBookings.length > 0 ? (
                  <div className="space-y-4">
                    {filteredBookings.map((booking) => (
                      <BookingRequestCard
                        key={booking.id}
                        booking={booking}
                        onUpdate={fetchData}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <Calendar className="h-20 w-20 text-gray-400 mx-auto mb-6" />
                    <h3 className="text-2xl font-semibold text-gray-900 mb-4">Aucune demande</h3>
                    <p className="text-gray-600 max-w-md mx-auto">
                      {bookingFilter === 'all'
                        ? 'Vous n\'avez pas encore reçu de demandes de réservation.'
                        : `Aucune demande ${bookingFilter === 'pending' ? 'en attente' : bookingFilter === 'confirmed' ? 'confirmée' : 'refusée'}.`
                      }
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showCreateForm && (
        <CreateRideForm
          onClose={() => setShowCreateForm(false)}
          onSuccess={() => {
            setShowCreateForm(false);
            fetchData();
          }}
        />
      )}

      {editingRide && (
        <EditRideModal
          ride={editingRide}
          onClose={() => setEditingRide(null)}
          onSuccess={() => {
            setEditingRide(null);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

export default DriverDashboard;
