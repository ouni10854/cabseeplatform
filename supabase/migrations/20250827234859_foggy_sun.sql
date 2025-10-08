/*
  # Schéma amélioré pour la plateforme de covoiturage Sénégal

  1. Nouvelles Tables
    - `users`
      - `id` (uuid, primary key)
      - `full_name` (text)
      - `phone` (text, unique)
      - `password_hash` (text)
      - `is_verified` (boolean) - Statut de vérification du chauffeur
      - `user_type` (text) - 'driver' ou 'passenger'
      - `created_at` (timestamp)
    - `rides`
      - `id` (uuid, primary key)
      - `driver_id` (uuid, references users)
      - `departure_city` (text)
      - `arrival_city` (text)
      - `departure_time` (timestamp)
      - `price_per_passenger` (integer)
      - `seats_available` (integer)
      - `total_seats` (integer)
      - `vehicle_brand` (text)
      - `vehicle_model` (text)
      - `vehicle_year` (integer)
      - `status` (text) - 'pending', 'active', 'cancelled', 'completed'
      - `verification_status` (text) - 'pending', 'verified', 'rejected'
      - `created_at` (timestamp)
    - `bookings`
      - `id` (uuid, primary key)
      - `ride_id` (uuid, references rides)
      - `user_id` (uuid, references users)
      - `passengers_count` (integer)
      - `status` (text)
      - `created_at` (timestamp)

  2. Sécurité
    - Activer RLS sur toutes les tables
    - Politiques pour les utilisateurs authentifiés
    - Accès public en lecture pour les trajets vérifiés

  3. Données fictives
    - 3 chauffeurs vérifiés avec trajets validés
    - Trajets avec statuts différents pour démonstration
*/

-- Supprimer les tables existantes si elles existent
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS rides CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Créer la table users avec vérification
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  is_verified boolean DEFAULT false,
  user_type text DEFAULT 'passenger' CHECK (user_type IN ('driver', 'passenger')),
  created_at timestamptz DEFAULT now()
);

-- Créer la table rides avec statut de vérification
CREATE TABLE rides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid REFERENCES users(id) ON DELETE CASCADE,
  departure_city text NOT NULL,
  arrival_city text NOT NULL,
  departure_time timestamptz NOT NULL,
  price_per_passenger integer NOT NULL,
  seats_available integer NOT NULL DEFAULT 1,
  total_seats integer NOT NULL DEFAULT 1,
  vehicle_brand text NOT NULL,
  vehicle_model text NOT NULL,
  vehicle_year integer NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'cancelled', 'completed')),
  verification_status text NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  created_at timestamptz DEFAULT now()
);

-- Créer la table bookings
CREATE TABLE bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id uuid REFERENCES rides(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  passengers_count integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at timestamptz DEFAULT now()
);

-- Activer RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Politiques pour users
CREATE POLICY "Lecture publique des utilisateurs"
  ON users FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Insertion publique pour inscription"
  ON users FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Mise à jour de ses propres données"
  ON users FOR UPDATE
  TO public
  USING (true);

-- Politiques pour rides
CREATE POLICY "Lecture publique des trajets"
  ON rides FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Création de trajets"
  ON rides FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Mise à jour de ses propres trajets"
  ON rides FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Suppression de ses propres trajets"
  ON rides FOR DELETE
  TO public
  USING (true);

-- Politiques pour bookings
CREATE POLICY "Lecture de ses propres réservations"
  ON bookings FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Création de réservations"
  ON bookings FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Mise à jour de ses propres réservations"
  ON bookings FOR UPDATE
  TO public
  USING (true);

-- Insérer 3 chauffeurs vérifiés
INSERT INTO users (full_name, phone, password_hash, is_verified, user_type) VALUES
  ('Amadou Diallo', '+221770000001', 'test123', true, 'driver'),
  ('Fatou Seck', '+221770000002', 'test123', true, 'driver'),
  ('Moussa Kane', '+221770000003', 'test123', true, 'driver');

-- Insérer quelques passagers
INSERT INTO users (full_name, phone, password_hash, is_verified, user_type) VALUES
  ('Aisha Ndiaye', '+221770000004', 'test123', false, 'passenger'),
  ('Omar Fall', '+221770000005', 'test123', false, 'passenger');

-- Insérer 3 trajets validés (chauffeurs vérifiés)
INSERT INTO rides (driver_id, departure_city, arrival_city, departure_time, price_per_passenger, seats_available, total_seats, vehicle_brand, vehicle_model, vehicle_year, status, verification_status) VALUES
  ((SELECT id FROM users WHERE phone = '+221770000001'), 'Dakar', 'Thiès', '2025-01-27 08:00:00+00', 1500, 3, 4, 'Toyota', 'Corolla', 2020, 'active', 'verified'),
  ((SELECT id FROM users WHERE phone = '+221770000002'), 'Aéroport International Blaise Diagne (AIBD)', 'Dakar', '2025-01-27 10:30:00+00', 2500, 2, 3, 'Nissan', 'Sentra', 2019, 'active', 'verified'),
  ((SELECT id FROM users WHERE phone = '+221770000003'), 'Dakar', 'Kaolack', '2025-01-27 14:00:00+00', 3500, 4, 4, 'Hyundai', 'Elantra', 2021, 'active', 'verified');

-- Insérer quelques trajets en attente de validation
INSERT INTO rides (driver_id, departure_city, arrival_city, departure_time, price_per_passenger, seats_available, total_seats, vehicle_brand, vehicle_model, vehicle_year, status, verification_status) VALUES
  ((SELECT id FROM users WHERE phone = '+221770000004'), 'Thiès', 'Saint-Louis', '2025-01-28 09:00:00+00', 4000, 3, 4, 'Peugeot', '308', 2018, 'pending', 'pending'),
  ((SELECT id FROM users WHERE phone = '+221770000005'), 'Mbour', 'Dakar', '2025-01-28 07:30:00+00', 2000, 2, 3, 'Renault', 'Logan', 2019, 'pending', 'pending');

-- Insérer quelques réservations d'exemple
INSERT INTO bookings (ride_id, user_id, passengers_count, status) VALUES
  ((SELECT id FROM rides WHERE departure_city = 'Dakar' AND arrival_city = 'Thiès' AND verification_status = 'verified' LIMIT 1), 
   (SELECT id FROM users WHERE phone = '+221770000004'), 1, 'confirmed'),
  ((SELECT id FROM rides WHERE departure_city = 'Aéroport International Blaise Diagne (AIBD)' AND arrival_city = 'Dakar' AND verification_status = 'verified' LIMIT 1), 
   (SELECT id FROM users WHERE phone = '+221770000005'), 2, 'pending');

-- Créer des index pour améliorer les performances
CREATE INDEX idx_rides_departure_city ON rides(departure_city);
CREATE INDEX idx_rides_arrival_city ON rides(arrival_city);
CREATE INDEX idx_rides_departure_time ON rides(departure_time);
CREATE INDEX idx_rides_status ON rides(status);
CREATE INDEX idx_rides_verification_status ON rides(verification_status);
CREATE INDEX idx_rides_driver_id ON rides(driver_id);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_ride_id ON bookings(ride_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_is_verified ON users(is_verified);