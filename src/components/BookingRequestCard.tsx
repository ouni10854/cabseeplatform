import React, { useState } from 'react';
import { Check, X, User, Calendar, Clock, MapPin, MessageSquare, Loader } from 'lucide-react';
import { Booking } from '../types';
import { api } from '../services/api';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface BookingRequestCardProps {
  booking: Booking;
  onUpdate: () => void;
}

const BookingRequestCard: React.FC<BookingRequestCardProps> = ({ booking, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [actionType, setActionType] = useState<'confirm' | 'reject' | null>(null);

  const handleConfirm = async () => {
    if (!confirm('Confirmer cette réservation?')) return;

    setLoading(true);
    setActionType('confirm');
    try {
      await api.confirmBooking(booking.id);
      onUpdate();
    } catch (error) {
      console.error('Error confirming booking:', error);
      alert('Erreur lors de la confirmation');
    } finally {
      setLoading(false);
      setActionType(null);
    }
  };

  const handleReject = async () => {
    if (!confirm('Refuser cette réservation?')) return;

    setLoading(true);
    setActionType('reject');
    try {
      await api.rejectBooking(booking.id);
      onUpdate();
    } catch (error) {
      console.error('Error rejecting booking:', error);
      alert('Erreur lors du refus');
    } finally {
      setLoading(false);
      setActionType(null);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Date flexible';
    try {
      return format(new Date(dateStr), 'dd MMMM yyyy', { locale: fr });
    } catch {
      return dateStr;
    }
  };

  const formatTime = (timeStr: string | null) => {
    if (!timeStr) return 'Heure flexible';
    const [hours, minutes] = timeStr.split(':');
    return `${hours}:${minutes}`;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-black to-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-lg font-bold text-white">
              {booking.passenger?.first_name?.charAt(0)}{booking.passenger?.last_name?.charAt(0)}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {booking.passenger?.first_name} {booking.passenger?.last_name}
            </h3>
            <p className="text-sm text-gray-600">
              {booking.seats_booked} place{booking.seats_booked > 1 ? 's' : ''} demandée{booking.seats_booked > 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold text-gray-900">
            {booking.total_price.toLocaleString()} F
          </div>
          <div className="text-xs text-gray-500">
            {format(new Date(booking.created_at), 'dd/MM/yyyy', { locale: fr })}
          </div>
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4 space-y-2">
        <div className="flex items-center space-x-2 text-sm text-gray-700">
          <MapPin className="h-4 w-4 text-gray-600 flex-shrink-0" />
          <span className="font-medium">{booking.ride?.departure_city}</span>
          <span className="text-gray-400">→</span>
          <span className="font-medium">{booking.ride?.arrival_city}</span>
        </div>
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(booking.ride?.departure_date || null)}</span>
          </div>
          {booking.ride?.departure_time && (
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{formatTime(booking.ride.departure_time)}</span>
            </div>
          )}
        </div>
      </div>

      {booking.message_to_driver && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <div className="flex items-start space-x-2">
            <MessageSquare className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-medium text-blue-900 mb-1">Message du passager:</p>
              <p className="text-sm text-blue-800">{booking.message_to_driver}</p>
            </div>
          </div>
        </div>
      )}

      {booking.status === 'pending' && (
        <div className="flex space-x-3">
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="flex-1 bg-green-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {loading && actionType === 'confirm' ? (
              <>
                <Loader className="h-4 w-4 animate-spin" />
                <span>Confirmation...</span>
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                <span>Confirmer</span>
              </>
            )}
          </button>
          <button
            onClick={handleReject}
            disabled={loading}
            className="flex-1 bg-red-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {loading && actionType === 'reject' ? (
              <>
                <Loader className="h-4 w-4 animate-spin" />
                <span>Refus...</span>
              </>
            ) : (
              <>
                <X className="h-4 w-4" />
                <span>Refuser</span>
              </>
            )}
          </button>
        </div>
      )}

      {booking.status === 'confirmed' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center space-x-2">
          <Check className="h-5 w-5 text-green-600" />
          <span className="text-sm font-medium text-green-800">Réservation confirmée</span>
        </div>
      )}

      {booking.status === 'cancelled' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center space-x-2">
          <X className="h-5 w-5 text-red-600" />
          <span className="text-sm font-medium text-red-800">Réservation refusée</span>
        </div>
      )}
    </div>
  );
};

export default BookingRequestCard;
