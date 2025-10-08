import React, { useState } from 'react';
import { X, Users, Calendar, Clock, MapPin, CreditCard, MessageSquare, Loader, Phone, CircleCheck as CheckCircle } from 'lucide-react';
import { Ride } from '../types';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface BookingModalProps {
  ride: Ride;
  onClose: () => void;
  onSuccess: () => void;
}

const BookingModal: React.FC<BookingModalProps> = ({ ride, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [seatsBooked, setSeatsBooked] = useState(1);
  const [messageToDriver, setMessageToDriver] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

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

  const calculateTotalPrice = () => {
    if (ride.price_type === 'par_voiture') {
      return ride.price_per_seat;
    }
    return ride.price_per_seat * seatsBooked;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError('Vous devez être connecté pour réserver');
      return;
    }

    if (seatsBooked < 1 || seatsBooked > ride.available_seats) {
      setError(`Veuillez choisir entre 1 et ${ride.available_seats} place(s)`);
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.createBooking({
        ride_id: ride.id,
        passenger_id: user.id,
        seats_booked: seatsBooked,
        total_price: calculateTotalPrice(),
        message_to_driver: messageToDriver || undefined
      });

      setShowSuccessModal(true);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la création de la réservation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Réserver ce trajet</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3">
            <h3 className="font-semibold text-gray-900 text-lg">Détails du trajet</h3>

            <div className="flex items-center space-x-3">
              <MapPin className="h-5 w-5 text-gray-600" />
              <div className="flex items-center space-x-2">
                <span className="font-medium text-gray-900">{ride.departure_city}</span>
                <span className="text-gray-400">→</span>
                <span className="font-medium text-gray-900">{ride.arrival_city}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-gray-600" />
              <span className="text-gray-700">{formatDate(ride.departure_date)}</span>
            </div>

            {ride.departure_time && (
              <div className="flex items-center space-x-3">
                <Clock className="h-5 w-5 text-gray-600" />
                <span className="text-gray-700">{formatTime(ride.departure_time)}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-gray-300">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-gray-600" />
                <span className="text-gray-700">{ride.available_seats} places disponibles</span>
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

            {ride.description && (
              <div className="pt-2 border-t border-gray-300">
                <p className="text-sm text-gray-700 italic">{ride.description}</p>
              </div>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <Users className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">Chauffeur</h3>
                <div className="text-sm text-gray-700">
                  <p className="font-medium">{ride.driver?.first_name} {ride.driver?.last_name}</p>
                  <p className="text-gray-600 mt-1 text-xs">Les détails du véhicule vous seront communiqués après confirmation de votre réservation</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="seats" className="block text-sm font-medium text-gray-700 mb-2">
                Nombre de places
              </label>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setSeatsBooked(Math.max(1, seatsBooked - 1))}
                  className="p-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
                  disabled={seatsBooked <= 1}
                >
                  -
                </button>
                <input
                  type="number"
                  id="seats"
                  value={seatsBooked}
                  onChange={(e) => setSeatsBooked(Math.max(1, Math.min(ride.available_seats, parseInt(e.target.value) || 1)))}
                  min="1"
                  max={ride.available_seats}
                  className="w-20 text-center border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                />
                <button
                  type="button"
                  onClick={() => setSeatsBooked(Math.min(ride.available_seats, seatsBooked + 1))}
                  className="p-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
                  disabled={seatsBooked >= ride.available_seats}
                >
                  +
                </button>
                <span className="text-sm text-gray-600">sur {ride.available_seats} disponibles</span>
              </div>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                Message au chauffeur (optionnel)
              </label>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <textarea
                  id="message"
                  value={messageToDriver}
                  onChange={(e) => setMessageToDriver(e.target.value)}
                  rows={3}
                  placeholder="Ajoutez un message pour le chauffeur..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black resize-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-700">
                {seatsBooked} place(s) × {ride.price_per_seat.toLocaleString()} F
              </span>
              <span className="font-semibold text-gray-900">
                {(seatsBooked * ride.price_per_seat).toLocaleString()} F
              </span>
            </div>
            {ride.price_type === 'par_voiture' && (
              <p className="text-xs text-gray-600 mt-1">
                Prix total pour la voiture entière
              </p>
            )}
            <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-300">
              <div className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5 text-gray-600" />
                <span className="font-semibold text-gray-900">Total à payer</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {calculateTotalPrice().toLocaleString()} F
              </span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              Votre demande sera envoyée au chauffeur. Vous recevrez une notification dès qu'il l'aura acceptée ou refusée.
            </p>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  <span>Envoi en cours...</span>
                </>
              ) : (
                <span>Envoyer la demande</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Demande envoyée !
              </h3>
              <p className="text-gray-600">
                Votre demande de réservation a été envoyée au chauffeur et attend sa confirmation.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-blue-800 mb-3 text-center">
                N'hésitez pas à l'appeler directement pour confirmation
              </p>
              <a
                href={`tel:${ride.driver?.phone}`}
                className="flex items-center justify-center space-x-2 w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                <Phone className="h-5 w-5" />
                <span>{ride.driver?.phone}</span>
              </a>
            </div>

            <button
              onClick={() => {
                setShowSuccessModal(false);
                onSuccess();
              }}
              className="w-full bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingModal;
