import React, { useState, useEffect } from 'react';
import { Search, Calendar, Users, ArrowRight, Car, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CitySelector from '../components/CitySelector';
import RideCard from '../components/RideCard';
import { api } from '../services/api';
import { Ride, SearchParams } from '../types';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [latestRides, setLatestRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState<SearchParams>({
    departure: '',
    arrival: '',
    date: '',
    time: '',
    passengers: 1
  });

  useEffect(() => {
    fetchLatestRides();
  }, []);

  const fetchLatestRides = async () => {
    try {
      const rides = await api.fetchRides();
      setLatestRides(rides.slice(0, 6)); // Show first 6 rides
    } catch (error) {
      console.error('Error fetching rides:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!searchParams.departure || !searchParams.arrival) {
      alert('Veuillez sélectionner les villes de départ et d\'arrivée');
      return;
    }
    
    // Navigate to results page with search params
    const queryParams = new URLSearchParams({
      departure: searchParams.departure,
      arrival: searchParams.arrival,
      ...(searchParams.date && { date: searchParams.date }),
      ...(searchParams.time && { time: searchParams.time }),
      passengers: searchParams.passengers.toString()
    });
    
    navigate(`/rides?${queryParams.toString()}`);
  };

  const handleRideBooking = () => {
    // Handled in RideCard component
  };

  return (
    <div className="bg-gray-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-black to-gray-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Voyagez ensemble,
              <br />
              <span className="text-gray-300">économisez plus</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto">
              Cabsee, la plateforme qui connecte les voyageurs à travers le Sénégal
            </p>
          </div>

          {/* Search Form */}
          <div className="bg-white rounded-2xl p-8 shadow-2xl max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ville de départ
                </label>
                <CitySelector
                  value={searchParams.departure}
                  onChange={(city) => setSearchParams(prev => ({ ...prev, departure: city }))}
                  placeholder="D'où partez-vous ?"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ville d'arrivée
                </label>
                <CitySelector
                  value={searchParams.arrival}
                  onChange={(city) => setSearchParams(prev => ({ ...prev, arrival: city }))}
                  placeholder="Où allez-vous ?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Passagers
                </label>
                <div className="relative">
                  <select
                    value={searchParams.passengers}
                    onChange={(e) => setSearchParams(prev => ({ ...prev, passengers: parseInt(e.target.value) }))}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200 text-gray-900 appearance-none bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6].map(num => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date de départ
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={searchParams.date}
                    onChange={(e) => setSearchParams(prev => ({ ...prev, date: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200 text-gray-900"
                  />
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Heure (optionnel)
                </label>
                <input
                  type="time"
                  value={searchParams.time}
                  onChange={(e) => setSearchParams(prev => ({ ...prev, time: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black transition-all duration-200 text-gray-900"
                />
              </div>
            </div>

            <button
              onClick={handleSearch}
              className="w-full mt-6 bg-black text-white px-8 py-4 rounded-lg font-semibold hover:bg-gray-800 transition-colors duration-200 flex items-center justify-center space-x-2 text-lg"
            >
              <Search className="h-5 w-5" />
              <span>Rechercher</span>
            </button>
          </div>
        </div>
      </div>

      {/* Latest Rides Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Trajets récents</h2>
          <button
            onClick={() => navigate('/rides')}
            className="flex items-center space-x-2 text-black font-medium hover:text-gray-700 transition-colors duration-200"
          >
            <span>Voir tous les trajets</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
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
        ) : latestRides.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestRides.map((ride) => (
              <RideCard
                key={ride.id}
                ride={ride}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun trajet disponible</h3>
            <p className="text-gray-600">Revenez plus tard ou créez votre propre annonce</p>
          </div>
        )}
      </div>

      {/* Call to Action for Drivers */}
      <div className="bg-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-r from-black to-gray-800 rounded-2xl p-8 text-white">
            <h2 className="text-3xl font-bold mb-4">Devenez chauffeur sur Cabsee</h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Proposez vos trajets et gagnez de l'argent en aidant d'autres voyageurs à se déplacer.
            </p>
            <button
              onClick={() => user ? navigate('/driver') : navigate('/auth')}
              className="bg-white text-black px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200 flex items-center space-x-2 mx-auto"
            >
              <Plus className="h-5 w-5" />
              <span>Commencer maintenant</span>
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default HomePage;