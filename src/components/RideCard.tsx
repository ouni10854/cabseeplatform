import React from 'react';
import { Clock, Users, Phone, MessageCircle, Lock, Calendar, Repeat, FileText, CircleCheck as CheckCircle } from 'lucide-react';
import { Ride } from '../types';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import BookingModal from './BookingModal';

interface RideCardProps {
  ride: Ride;
  passengers?: number;
  onBookingSuccess?: () => void;
}

const RideCard: React.FC<RideCardProps> = ({ ride, passengers = 1, onBookingSuccess }) => {
  const { user, profile } = useAuth();
  const [showAuthModal, setShowAuthModal] = React.useState(false);
  const [showBookingModal, setShowBookingModal] = React.useState(false);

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

  const isPonctuel = ride.ride_type === 'ponctuel';
  const isRecurring = ride.ride_type !== 'ponctuel';
  const isCompleted = ride.status === 'completed' || ride.available_seats === 0;
  const isDriver = profile?.user_type === 'driver';
  const isOwnRide = user?.id === ride.driver_id;
  const canBook = isPonctuel && user && profile?.user_type === 'passenger' && !isCompleted && !isOwnRide;
  const canContact = user && profile;

  const handleBookOnline = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setShowBookingModal(true);
  };

  const handleBookingSuccess = () => {
    setShowBookingModal(false);
    if (onBookingSuccess) {
      onBookingSuccess();
    }
  };

  const getRideTypeLabel = (type: string) => {
    const labels = {
      'ponctuel': 'Trajet ponctuel',
      'quotidien': 'Trajet quotidien',
      'hebdomadaire': 'Trajet hebdomadaire',
      'occasionnel': 'Trajet occasionnel'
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

  const handleContactDriver = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const dateInfo = ride.departure_date ? `le ${formatDate(ride.departure_date)}` : '';
    const timeInfo = ride.departure_time ? `à ${formatTime(ride.departure_time)}` : '';
    const priceInfo = ride.price_type === 'par_voiture' ? `Prix: ${ride.price_per_seat.toLocaleString()} F/voiture` : '';
    const descInfo = ride.description ? `Note: ${ride.description}` : '';
    const message = `Bonjour ${ride.driver?.first_name}, je suis intéressé par votre trajet ${ride.departure_city} → ${ride.arrival_city} ${dateInfo} ${timeInfo}. ${passengers > 1 ? `J'ai besoin de ${passengers} places.` : ''} ${priceInfo} ${descInfo}`.trim();
    const whatsappUrl = `https://wa.me/${ride.driver?.phone?.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleCallDriver = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    window.open(`tel:${ride.driver?.phone}`, '_self');
  };

  return (
    <>
      <div className={`bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-300 ${
        isCompleted ? 'opacity-60' : ''
      }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getRideTypeColor(ride.ride_type)}`}>
                {getRideTypeLabel(ride.ride_type)}
              </span>
              {!isPonctuel && (
                <span className="flex items-center gap-1 text-xs text-gray-600">
                  <Repeat className="h-3 w-3" />
                  Récurrent
                </span>
              )}
              {isCompleted && (
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-gray-200 text-gray-700">
                  Complet
                </span>
              )}
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-lg font-semibold text-gray-700">
                  {ride.driver?.first_name?.charAt(0)}{ride.driver?.last_name?.charAt(0)}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  {ride.driver?.first_name} {ride.driver?.last_name}
                </h3>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              {ride.price_per_seat.toLocaleString()} F
            </div>
            <div className="text-sm text-gray-600">
              {ride.price_type === 'par_voiture' ? 'par voiture' : 'par place'}
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-lg font-semibold text-gray-900">{ride.departure_city}</div>
            <div className="flex-1 mx-4 border-t-2 border-dashed border-gray-300"></div>
            <div className="text-lg font-semibold text-gray-900">{ride.arrival_city}</div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center flex-wrap gap-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(ride.departure_date)}</span>
            </div>
            {ride.departure_time && (
              <div className="flex items-center space-x-1">
                <Clock className="h-4 w-4" />
                <span>{formatTime(ride.departure_time)}</span>
              </div>
            )}
            <div className="flex items-center space-x-1">
              <Users className="h-4 w-4" />
              <span>{ride.available_seats} places</span>
            </div>
          </div>
        </div>

        {ride.description && (
          <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <FileText className="h-4 w-4 text-gray-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-gray-700">{ride.description}</p>
            </div>
          </div>
        )}

        {!isPonctuel && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              Trajet régulier - Contactez le chauffeur directement pour organiser votre réservation
            </p>
          </div>
        )}

        {isCompleted && (
          <div className="mb-4 p-3 bg-gray-100 border border-gray-300 rounded-lg">
            <p className="text-sm text-gray-700 flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-gray-600" />
              <span>Ce trajet est complet. Vous pouvez toujours contacter le chauffeur pour plus d'informations.</span>
            </p>
          </div>
        )}

        <div className="space-y-3">
          {isPonctuel && !isOwnRide && !isCompleted && (
            <button
              onClick={handleBookOnline}
              className="w-full bg-black text-white px-4 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <CheckCircle className="h-4 w-4" />
              <span>Réserver en ligne</span>
            </button>
          )}

          {isOwnRide && (
            <div className="w-full bg-gray-100 border border-gray-300 text-gray-700 px-4 py-3 rounded-lg text-sm text-center">
              Ceci est votre trajet
            </div>
          )}

          {!isOwnRide && (
            <div className="flex space-x-3">
              <button
                onClick={handleContactDriver}
                className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </button>
              <button
                onClick={handleCallDriver}
                className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Phone className="h-4 w-4" />
                <span>Appeler</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />

      {showBookingModal && (
        <BookingModal
          ride={ride}
          onClose={() => setShowBookingModal(false)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </>
  );
};

export default RideCard;
