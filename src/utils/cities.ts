export const SENEGALESE_CITIES = [
  'Aéroport International Blaise Diagne (AIBD)',
  'Bayakh',
  'Dakar',
  'Diamniadio',
  'Diourbel',
  'Fatick',
  'Guédiawaye',
  'Kaffrine',
  'Kaolack',
  'Kédougou',
  'Keur Massar',
  'Kolda',
  'Lac Rose',
  'Louga',
  'Mbour',
  'Pikine',
  'Rufisque',
  'Saint-Louis',
  'Saly',
  'Tambacounda',
  'Thiès',
  'Tivaouane',
  'Touba',
  'Toubakouta',
  'Yeumbeul',
  'Ziguinchor'
];

export const searchCities = (query: string): string[] => {
  if (!query.trim()) return SENEGALESE_CITIES;
  
  const lowerQuery = query.toLowerCase();
  return SENEGALESE_CITIES.filter(city => 
    city.toLowerCase().includes(lowerQuery)
  );
};

export const formatPhoneNumber = (phone: string): string => {
  // Ensure phone starts with +221 for Senegal
  if (phone.startsWith('+221')) return phone;
  if (phone.startsWith('221')) return '+' + phone;
  if (phone.startsWith('7')) return '+221' + phone;
  return '+221' + phone;
};

export const generateWhatsAppMessage = (ride: Ride, passengers: number): string => {
  const message = `Bonjour, je souhaite réserver ${passengers} place(s) pour le trajet ${ride.departure_city} → ${ride.arrival_city} le ${new Date(ride.departure_time).toLocaleDateString('fr-FR')} à ${new Date(ride.departure_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}. Prix: ${ride.price_per_passenger * passengers} FCFA`;
  return encodeURIComponent(message);
};