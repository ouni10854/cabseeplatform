import React, { useState, useEffect } from 'react';
import { Car } from 'lucide-react';
import RideCard from '../components/RideCard';
import { api } from '../services/api';
import { Ride } from '../types';
import Footer from '../components/Footer';

const AllRidesPage: React.FC = () => {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRides();
  }, []);

  const fetchRides = async () => {
    setLoading(true);
    try {
      const allRides = await api.fetchRides();
      setRides(allRides);
    } catch (error) {
      console.error('Error fetching rides:', error);
    } finally {
      setLoading(false);
    }
  };

  const ponctuelsRides = rides.filter(r => r.ride_type === 'ponctuel');
  const recurringRides = rides.filter(r => r.ride_type !== 'ponctuel');

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tous les trajets</h1>
          <p className="text-gray-600">
            Découvrez tous les trajets disponibles
          </p>
        </div>

        {loading ? (
          <div className="space-y-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded mb-4 w-1/3"></div>
                <div className="h-4 bg-gray-200 rounded mb-2 w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {ponctuelsRides.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Trajets ponctuels</h2>
                <div className="space-y-6">
                  {ponctuelsRides.map((ride) => (
                    <RideCard key={ride.id} ride={ride} onBookingSuccess={fetchRides} />
                  ))}
                </div>
              </div>
            )}

            {recurringRides.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Trajets réguliers</h2>
                <p className="text-gray-600 mb-6">
                  Contactez directement les chauffeurs pour organiser vos déplacements réguliers
                </p>
                <div className="space-y-6">
                  {recurringRides.map((ride) => (
                    <RideCard key={ride.id} ride={ride} onBookingSuccess={fetchRides} />
                  ))}
                </div>
              </div>
            )}

            {rides.length === 0 && (
              <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                <Car className="h-20 w-20 text-gray-400 mx-auto mb-6" />
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">Aucun trajet disponible</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Revenez plus tard ou créez votre propre annonce
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto">
                  <p className="text-blue-900 font-medium mb-2">
                    Besoin d'organiser un trajet ?
                  </p>
                  <p className="text-blue-800 text-sm">
                    Vous pouvez appeler le <a href="tel:+221771938864" className="font-semibold underline hover:text-blue-900">+221 77 193 98 64</a> pour organiser une réservation personnalisée.
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default AllRidesPage;
