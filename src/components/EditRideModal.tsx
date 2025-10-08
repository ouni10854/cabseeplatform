import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Clock, Users, X, FileText, Banknote } from 'lucide-react';
import { supabase } from '../config/supabase';
import { SENEGALESE_CITIES } from '../utils/cities';
import { Ride } from '../types';

interface EditRideModalProps {
  ride: Ride;
  onClose: () => void;
  onSuccess: () => void;
}

const EditRideModal: React.FC<EditRideModalProps> = ({ ride, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    departureCity: ride.departure_city,
    arrivalCity: ride.arrival_city,
    departureDate: ride.departure_date || '',
    departureTime: ride.departure_time || '',
    pricePerSeat: ride.price_per_seat.toString(),
    priceType: ride.price_type || 'par_place',
    description: ride.description || '',
    totalSeats: ride.total_seats.toString(),
    availableSeats: ride.available_seats.toString(),
    rideType: ride.ride_type,
  });

  const isRecurring = formData.rideType !== 'ponctuel';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (formData.departureCity === formData.arrivalCity) {
        throw new Error('La ville de départ et d\'arrivée doivent être différentes');
      }

      const updateData: any = {
        departure_city: formData.departureCity,
        arrival_city: formData.arrivalCity,
        departure_date: formData.departureDate || null,
        departure_time: formData.departureTime || null,
        price_per_seat: parseInt(formData.pricePerSeat),
        price_type: formData.priceType,
        description: formData.description || null,
        available_seats: parseInt(formData.availableSeats),
        total_seats: parseInt(formData.totalSeats),
        ride_type: formData.rideType,
        is_recurring: isRecurring,
      };

      const { error: updateError } = await supabase
        .from('rides')
        .update(updateData)
        .eq('id', ride.id);

      if (updateError) throw updateError;

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la modification du trajet');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Modifier le trajet</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label htmlFor="rideType" className="block text-sm font-medium text-gray-700 mb-2">
              Type de trajet
            </label>
            <select
              id="rideType"
              name="rideType"
              value={formData.rideType}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
            >
              <option value="ponctuel">Ponctuel (réservable en ligne)</option>
              <option value="quotidien">Quotidien (contact uniquement)</option>
              <option value="hebdomadaire">Hebdomadaire (contact uniquement)</option>
              <option value="occasionnel">Occasionnel (contact uniquement)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="departureCity" className="block text-sm font-medium text-gray-700 mb-2">
                Ville de départ
              </label>
              <div className="relative">
                <select
                  id="departureCity"
                  name="departureCity"
                  value={formData.departureCity}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
                >
                  <option value="">Sélectionnez une ville</option>
                  {SENEGALESE_CITIES.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label htmlFor="arrivalCity" className="block text-sm font-medium text-gray-700 mb-2">
                Ville d'arrivée
              </label>
              <div className="relative">
                <select
                  id="arrivalCity"
                  name="arrivalCity"
                  value={formData.arrivalCity}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
                >
                  <option value="">Sélectionnez une ville</option>
                  {SENEGALESE_CITIES.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="departureDate" className="block text-sm font-medium text-gray-700 mb-2">
                Date de départ {isRecurring && <span className="text-gray-500 text-xs">(optionnel)</span>}
              </label>
              <div className="relative">
                <input
                  id="departureDate"
                  name="departureDate"
                  type="date"
                  value={formData.departureDate}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
                />
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label htmlFor="departureTime" className="block text-sm font-medium text-gray-700 mb-2">
                Heure de départ {isRecurring && <span className="text-gray-500 text-xs">(optionnel)</span>}
              </label>
              <div className="relative">
                <input
                  id="departureTime"
                  name="departureTime"
                  type="time"
                  value={formData.departureTime}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
                />
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de prix
            </label>
            <div className="flex gap-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="priceType"
                  value="par_place"
                  checked={formData.priceType === 'par_place'}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-black focus:ring-black"
                />
                <span className="text-sm text-gray-700">Par place</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="priceType"
                  value="par_voiture"
                  checked={formData.priceType === 'par_voiture'}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-black focus:ring-black"
                />
                <span className="text-sm text-gray-700">Par voiture</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pricePerSeat" className="block text-sm font-medium text-gray-700 mb-2">
                {formData.priceType === 'par_place' ? 'Prix par place (CFA)' : 'Prix par voiture (CFA)'}
              </label>
              <div className="relative">
                <input
                  id="pricePerSeat"
                  name="pricePerSeat"
                  type="number"
                  value={formData.pricePerSeat}
                  onChange={handleInputChange}
                  required
                  min="500"
                  step="100"
                  placeholder={formData.priceType === 'par_place' ? 'Ex: 5000' : 'Ex: 36000'}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
                />
                <Banknote className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label htmlFor="totalSeats" className="block text-sm font-medium text-gray-700 mb-2">
                Total places
              </label>
              <div className="relative">
                <input
                  id="totalSeats"
                  name="totalSeats"
                  type="number"
                  value={formData.totalSeats}
                  onChange={handleInputChange}
                  required
                  min="1"
                  max="8"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
                />
                <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label htmlFor="availableSeats" className="block text-sm font-medium text-gray-700 mb-2">
                Places disponibles
              </label>
              <div className="relative">
                <input
                  id="availableSeats"
                  name="availableSeats"
                  type="number"
                  value={formData.availableSeats}
                  onChange={handleInputChange}
                  required
                  min="0"
                  max={formData.totalSeats}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
                />
                <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description {isRecurring && <span className="text-gray-500 text-xs">(optionnel)</span>}
            </label>
            <div className="relative">
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                placeholder="Ex: sur demande, flexible, à confirmer..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200 resize-none"
              />
              <FileText className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black transition-colors duration-200"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-black text-white py-3 px-6 rounded-lg font-medium hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditRideModal;
