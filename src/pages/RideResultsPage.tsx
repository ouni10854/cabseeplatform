import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, ArrowLeft, ListFilter as Filter, Car, Calendar, Clock } from 'lucide-react';
import RideCard from '../components/RideCard';
import { api } from '../services/api';
import { Ride } from '../types';
import { format, addDays, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import Footer from '../components/Footer';

const RideResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [rides, setRides] = useState<Ride[]>([]);
  const [suggestedRides, setSuggestedRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'time' | 'price'>('time');

  const departure = searchParams.get('departure') || '';
  const arrival = searchParams.get('arrival') || '';
  const date = searchParams.get('date') || '';
  const time = searchParams.get('time') || '';
  const passengers = parseInt(searchParams.get('passengers') || '1');

  useEffect(() => {
    fetchRides();
    if (departure && arrival) {
      fetchSuggestedRides();
    }
  }, [departure, arrival, date, time, passengers]);

  const fetchRides = async () => {
    setLoading(true);
    try {
      const results = await api.fetchRides({
        departure,
        arrival,
        date,
        time,
        passengers
      });
      setRides(results);
    } catch (error) {
      console.error('Error fetching rides:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuggestedRides = async () => {
    if (!date) return;
    
    try {
      const searchDate = new Date(date);
      const suggestions: Ride[] = [];
      
      // Search for rides ±7 days around the selected date
      for (let i = -7; i <= 7; i++) {
        if (i === 0) continue; // Skip the exact date as it's already searched
        
        const suggestionDate = addDays(searchDate, i);
        const dateString = format(suggestionDate, 'yyyy-MM-dd');
        
        const results = await api.fetchRides({
          departure,
          arrival,
          date: dateString,
          passengers
        });
        
        suggestions.push(...results);
      }
      
      setSuggestedRides(suggestions.slice(0, 6)); // Limit to 6 suggestions
    } catch (error) {
      console.error('Error fetching suggested rides:', error);
    }
  };

  const sortedRides = [...rides].sort((a, b) => {
    if (sortBy === 'time') {
      if (!a.departure_date || !a.departure_time) return 1;
      if (!b.departure_date || !b.departure_time) return -1;
      const timeA = new Date(`${a.departure_date}T${a.departure_time}`).getTime();
      const timeB = new Date(`${b.departure_date}T${b.departure_time}`).getTime();
      return timeA - timeB;
    } else {
      return a.price_per_seat - b.price_per_seat;
    }
  });

  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 text-gray-600 hover:text-black transition-colors duration-200"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Retour à l'accueil</span>
          </button>
        </div>

        {/* Search Summary */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Search className="h-5 w-5 text-gray-400" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {departure} → {arrival}
                </h1>
                <p className="text-gray-600">
                  {date && new Date(date).toLocaleDateString('fr-FR')}
                  {time && ` à ${time}`}
                  {` • ${passengers} passager${passengers > 1 ? 's' : ''}`}
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/')}
              className="text-black hover:text-gray-600 transition-colors duration-200 font-medium"
            >
              Modifier la recherche
            </button>
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {loading ? 'Recherche...' : `${rides.length} trajet${rides.length > 1 ? 's' : ''} trouvé${rides.length > 1 ? 's' : ''}`}
          </h2>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'time' | 'price')}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-black focus:border-black"
              >
                <option value="time">Trier par heure</option>
                <option value="price">Trier par prix</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="flex space-x-3">
                  <div className="flex-1 h-12 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1 h-12 bg-gray-200 rounded-lg"></div>
                </div>
              </div>
            ))}
          </div>
        ) : sortedRides.length > 0 ? (
          <div className="space-y-6">
            {sortedRides.map((ride) => (
              <RideCard
                key={ride.id}
                ride={ride}
                passengers={passengers}
                onBookingSuccess={fetchRides}
              />
            ))}
          </div>
        ) : suggestedRides.length > 0 ? (
          <div>
            <div className="text-center py-8 mb-8">
              <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-semibold text-gray-900 mb-2">Aucun trajet trouvé pour cette date</h3>
              <p className="text-gray-600 mb-6">
                Voici des trajets similaires sur d'autres dates :
              </p>
            </div>
            
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Suggestions sur d'autres dates
            </h3>
            
            <div className="space-y-6">
              {suggestedRides.map((ride) => (
                <div key={ride.id} className="relative">
                  {ride.departure_date && (
                    <div className="absolute -top-2 -left-2 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-medium z-10">
                      {format(new Date(ride.departure_date), 'dd MMM', { locale: fr })}
                    </div>
                  )}
                  <RideCard
                    ride={ride}
                    passengers={passengers}
                    onBookingSuccess={fetchRides}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <Car className="h-20 w-20 text-gray-400 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">Aucun trajet disponible pour cette date</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Nous n'avons pas trouvé de trajets correspondant à vos critères.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto mb-8">
              <p className="text-blue-900 font-medium mb-2">
                Besoin d'organiser un trajet ?
              </p>
              <p className="text-blue-800 text-sm">
                Vous pouvez appeler le <a href="tel:+221771938864" className="font-semibold underline hover:text-blue-900">+221 77 193 98 64</a> pour organiser une réservation personnalisée.
              </p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200"
            >
              Modifier la recherche
            </button>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default RideResultsPage;