/*
  # Mise à jour du schéma pour l'authentification Supabase et trajets réguliers

  ## Modifications principales

  1. **Table profiles** (remplace la table users personnalisée)
    - `id` (uuid, références auth.users)
    - `first_name` (text)
    - `last_name` (text)
    - `phone` (text, unique)
    - `user_type` (text) - 'passenger' ou 'driver'
    - `vehicle_registration` (text, nullable) - Obligatoire pour les chauffeurs
    - `created_at` (timestamp)
    - `updated_at` (timestamp)

  2. **Table rides** (mise à jour)
    - Ajout de `ride_type` (text) - 'ponctuel', 'quotidien', 'hebdomadaire', 'occasionnel'
    - Ajout de `is_recurring` (boolean) - Indique si c'est un trajet régulier
    - Ajout de `parent_ride_id` (uuid, nullable) - Pour lier les instances de trajets récurrents
    - Mise à jour de `driver_id` pour référencer profiles au lieu de users
    
  3. **Sécurité RLS**
    - Politiques restrictives liées à auth.uid()
    - Les passagers peuvent lire tous les trajets actifs
    - Les chauffeurs peuvent gérer leurs propres trajets
    - Les utilisateurs peuvent gérer leur propre profil

  4. **Notes importantes**
    - Les trajets réguliers (quotidien, hebdo, occasionnel) sont visibles mais non réservables en ligne
    - Les trajets ponctuels sont réservables
    - L'authentification se fait via Supabase Auth (email/password et Google)
    - La validation des réservations (uniquement pour trajets ponctuels) sera gérée au niveau applicatif
*/

-- Supprimer les anciennes tables et politiques
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS rides CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Créer la table profiles liée à auth.users
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text UNIQUE,
  user_type text NOT NULL DEFAULT 'passenger' CHECK (user_type IN ('driver', 'passenger')),
  vehicle_registration text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Créer la table rides avec support des trajets réguliers
CREATE TABLE IF NOT EXISTS rides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  departure_city text NOT NULL,
  arrival_city text NOT NULL,
  departure_date date NOT NULL,
  departure_time time NOT NULL,
  price_per_seat integer NOT NULL,
  available_seats integer NOT NULL DEFAULT 1,
  total_seats integer NOT NULL DEFAULT 1,
  ride_type text NOT NULL DEFAULT 'ponctuel' CHECK (ride_type IN ('ponctuel', 'quotidien', 'hebdomadaire', 'occasionnel')),
  is_recurring boolean DEFAULT false,
  parent_ride_id uuid REFERENCES rides(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'completed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT recurring_type_check CHECK (
    (is_recurring = true AND ride_type IN ('quotidien', 'hebdomadaire', 'occasionnel')) OR
    (is_recurring = false AND ride_type = 'ponctuel')
  )
);

-- Créer la table bookings (réservations uniquement pour trajets ponctuels)
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id uuid NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
  passenger_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  seats_booked integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Activer RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Politiques pour profiles
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Politiques pour rides
CREATE POLICY "Anyone can view active rides"
  ON rides FOR SELECT
  TO authenticated
  USING (status = 'active');

CREATE POLICY "Drivers can create rides"
  ON rides FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = driver_id AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_type = 'driver')
  );

CREATE POLICY "Drivers can update own rides"
  ON rides FOR UPDATE
  TO authenticated
  USING (auth.uid() = driver_id)
  WITH CHECK (auth.uid() = driver_id);

CREATE POLICY "Drivers can delete own rides"
  ON rides FOR DELETE
  TO authenticated
  USING (auth.uid() = driver_id);

-- Politiques pour bookings
CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = passenger_id);

CREATE POLICY "Drivers can view bookings for their rides"
  ON bookings FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM rides WHERE id = ride_id AND driver_id = auth.uid())
  );

CREATE POLICY "Passengers can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = passenger_id AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_type = 'passenger')
  );

CREATE POLICY "Passengers can update own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = passenger_id)
  WITH CHECK (auth.uid() = passenger_id);

CREATE POLICY "Drivers can update bookings for their rides"
  ON bookings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM rides WHERE id = ride_id AND driver_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM rides WHERE id = ride_id AND driver_id = auth.uid())
  );

-- Créer des index pour les performances
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON profiles(user_type);
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON profiles(phone);
CREATE INDEX IF NOT EXISTS idx_rides_driver_id ON rides(driver_id);
CREATE INDEX IF NOT EXISTS idx_rides_departure_city ON rides(departure_city);
CREATE INDEX IF NOT EXISTS idx_rides_arrival_city ON rides(arrival_city);
CREATE INDEX IF NOT EXISTS idx_rides_departure_date ON rides(departure_date);
CREATE INDEX IF NOT EXISTS idx_rides_departure_time ON rides(departure_time);
CREATE INDEX IF NOT EXISTS idx_rides_status ON rides(status);
CREATE INDEX IF NOT EXISTS idx_rides_ride_type ON rides(ride_type);
CREATE INDEX IF NOT EXISTS idx_rides_is_recurring ON rides(is_recurring);
CREATE INDEX IF NOT EXISTS idx_bookings_passenger_id ON bookings(passenger_id);
CREATE INDEX IF NOT EXISTS idx_bookings_ride_id ON bookings(ride_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);

-- Fonction pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers pour updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rides_updated_at BEFORE UPDATE ON rides
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
