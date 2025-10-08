export interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  user_type: 'driver' | 'passenger';
  vehicle_registration: string | null;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  profile?: Profile;
}

export interface Ride {
  id: string;
  driver_id: string;
  driver?: Profile;
  departure_city: string;
  arrival_city: string;
  departure_date: string | null;
  departure_time: string | null;
  price_per_seat: number;
  price_type: 'par_place' | 'par_voiture';
  description: string | null;
  available_seats: number;
  total_seats: number;
  ride_type: 'ponctuel' | 'quotidien' | 'hebdomadaire' | 'occasionnel';
  is_recurring: boolean;
  parent_ride_id: string | null;
  status: 'active' | 'cancelled' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  ride_id: string;
  ride?: Ride;
  passenger_id: string;
  passenger?: Profile;
  seats_booked: number;
  total_price: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  message_to_driver?: string;
  payment_status?: 'paid' | 'pending' | 'failed';
  payment_method?: 'cash' | 'mobile_money' | 'card';
  payment_transaction_id?: string;
  payment_date?: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'new_booking' | 'booking_confirmed' | 'booking_rejected' | 'ride_full' | 'booking_cancelled';
  title: string;
  message: string;
  ride_id?: string;
  booking_id?: string;
  is_read: boolean;
  conversation_id?: string;
  message_type?: 'system' | 'chat';
  created_at: string;
}

export interface SearchParams {
  departure: string;
  arrival: string;
  date: string;
  time: string;
  passengers: number;
}

export interface SignupData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  userType: 'driver' | 'passenger';
  vehicleRegistration?: string;
}

export interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signup: (data: SignupData, rememberMe?: boolean) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}