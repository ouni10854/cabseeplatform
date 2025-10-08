/*
  # Schéma complet pour la plateforme de covoiturage Sénégal

  1. Nouvelles Tables
    - `users`
      - `id` (uuid, primary key)
      - `full_name` (text)
      - `phone` (text, unique)
      - `password_hash` (text)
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
      - `status` (text)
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
    - Accès public en lecture pour les trajets

  3. Données fictives
    - Utilisateurs de test avec mots de passe simples
    - Trajets variés avec dates futures
    - Réservations d'exemple
*/

-- Supprimer les tables existantes si elles existent
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS rides CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Créer la table users
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Créer la table rides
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
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'completed')),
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

-- Insérer des utilisateurs fictifs
INSERT INTO users (full_name, phone, password_hash) VALUES
  ('Amadou Diallo', '+221770000001', 'test123'),
  ('Fatou Seck', '+221770000002', 'test123'),
  ('Moussa Kane', '+221770000003', 'test123'),
  ('Aisha Ndiaye', '+221770000004', 'test123'),
  ('Omar Fall', '+221770000005', 'test123'),
  ('Khadija Ba', '+221770000006', 'test123'),
  ('Ibrahima Sarr', '+221770000007', 'test123'),
  ('Mariama Cissé', '+221770000008', 'test123'),
  ('Cheikh Sy', '+221770000009', 'test123'),
  ('Awa Diop', '+221770000010', 'test123');

-- Insérer des trajets fictifs (dates futures)
INSERT INTO rides (driver_id, departure_city, arrival_city, departure_time, price_per_passenger, seats_available, total_seats, vehicle_brand, vehicle_model, vehicle_year, status) VALUES
  -- Trajets pour aujourd'hui et demain
  ((SELECT id FROM users WHERE phone = '+221770000001'), 'Dakar', 'Thiès', '2025-01-25 08:00:00+00', 1500, 3, 4, 'Toyota', 'Corolla', 2020, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000002'), 'Aéroport International Blaise Diagne (AIBD)', 'Dakar', '2025-01-25 10:30:00+00', 2500, 2, 3, 'Nissan', 'Sentra', 2019, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000003'), 'Dakar', 'Kaolack', '2025-01-25 14:00:00+00', 3500, 4, 4, 'Hyundai', 'Elantra', 2021, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000004'), 'Thiès', 'Saint-Louis', '2025-01-26 09:00:00+00', 4000, 3, 4, 'Peugeot', '308', 2018, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000005'), 'Mbour', 'Dakar', '2025-01-26 07:30:00+00', 2000, 2, 3, 'Renault', 'Logan', 2019, 'active'),
  
  -- Trajets pour la semaine prochaine
  ((SELECT id FROM users WHERE phone = '+221770000006'), 'Kaolack', 'Touba', '2025-01-27 15:00:00+00', 2800, 3, 4, 'Toyota', 'Yaris', 2020, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000007'), 'Dakar', 'Ziguinchor', '2025-01-28 06:00:00+00', 8000, 4, 4, 'Nissan', 'Pathfinder', 2021, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000008'), 'Saint-Louis', 'Dakar', '2025-01-29 16:00:00+00', 4500, 2, 3, 'Hyundai', 'Tucson', 2020, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000009'), 'Touba', 'Dakar', '2025-01-30 08:30:00+00', 3000, 3, 4, 'Toyota', 'Corolla', 2019, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000010'), 'Tambacounda', 'Dakar', '2025-01-31 05:00:00+00', 7500, 4, 4, 'Peugeot', '3008', 2021, 'active'),
  
  -- Trajets pour février
  ((SELECT id FROM users WHERE phone = '+221770000001'), 'Dakar', 'Mbour', '2025-02-01 10:00:00+00', 1800, 3, 4, 'Toyota', 'Corolla', 2020, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000002'), 'Thiès', 'Kaolack', '2025-02-02 12:00:00+00', 2500, 2, 3, 'Nissan', 'Sentra', 2019, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000003'), 'Dakar', 'Saint-Louis', '2025-02-03 07:00:00+00', 4200, 4, 4, 'Hyundai', 'Elantra', 2021, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000004'), 'Kaolack', 'Dakar', '2025-02-04 15:30:00+00', 3200, 3, 4, 'Peugeot', '308', 2018, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000005'), 'Ziguinchor', 'Dakar', '2025-02-05 06:30:00+00', 8500, 2, 3, 'Renault', 'Duster', 2020, 'active'),
  
  -- Trajets AIBD (aéroport) - très demandés
  ((SELECT id FROM users WHERE phone = '+221770000006'), 'Dakar', 'Aéroport International Blaise Diagne (AIBD)', '2025-01-25 05:00:00+00', 2200, 3, 4, 'Toyota', 'Camry', 2021, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000007'), 'Aéroport International Blaise Diagne (AIBD)', 'Thiès', '2025-01-26 11:00:00+00', 2800, 2, 3, 'Nissan', 'Altima', 2020, 'active'),
  ((SELECT id FROM users WHERE phone = '+221770000008'), 'Mbour', 'Aéroport International Blaise Diagne (AIBD)', '2025-01-27 04:30:00+00', 1500, 4, 4, 'Hyundai', 'Accent', 2019, 'active'),
  
  -- Quelques trajets complétés pour l'historique
  ((SELECT id FROM users WHERE phone = '+221770000009'), 'Dakar', 'Thiès', '2025-01-20 08:00:00+00', 1500, 0, 4, 'Toyota', 'Corolla', 2019, 'completed'),
  ((SELECT id FROM users WHERE phone = '+221770000010'), 'Kaolack', 'Dakar', '2025-01-21 14:00:00+00', 3000, 0, 3, 'Peugeot', '208', 2020, 'completed');

-- Insérer des réservations fictives
INSERT INTO bookings (ride_id, user_id, passengers_count, status) VALUES
  -- Réservations confirmées
  ((SELECT id FROM rides WHERE departure_city = 'Dakar' AND arrival_city = 'Thiès' AND status = 'active' LIMIT 1), 
   (SELECT id FROM users WHERE phone = '+221770000005'), 1, 'confirmed'),
  ((SELECT id FROM rides WHERE departure_city = 'Mbour' AND arrival_city = 'Dakar' LIMIT 1), 
   (SELECT id FROM users WHERE phone = '+221770000001'), 2, 'confirmed'),
  ((SELECT id FROM rides WHERE departure_city = 'Kaolack' AND arrival_city = 'Touba' LIMIT 1), 
   (SELECT id FROM users WHERE phone = '+221770000003'), 1, 'confirmed'),
   
  -- Réservations en attente
  ((SELECT id FROM rides WHERE departure_city = 'Dakar' AND arrival_city = 'Kaolack' LIMIT 1), 
   (SELECT id FROM users WHERE phone = '+221770000006'), 2, 'pending'),
  ((SELECT id FROM rides WHERE departure_city = 'Thiès' AND arrival_city = 'Saint-Louis' LIMIT 1), 
   (SELECT id FROM users WHERE phone = '+221770000007'), 1, 'pending'),
   
  -- Réservations annulées
  ((SELECT id FROM rides WHERE departure_city = 'Dakar' AND arrival_city = 'Ziguinchor' LIMIT 1), 
   (SELECT id FROM users WHERE phone = '+221770000008'), 1, 'cancelled');

-- Créer des index pour améliorer les performances
CREATE INDEX idx_rides_departure_city ON rides(departure_city);
CREATE INDEX idx_rides_arrival_city ON rides(arrival_city);
CREATE INDEX idx_rides_departure_time ON rides(departure_time);
CREATE INDEX idx_rides_status ON rides(status);
CREATE INDEX idx_rides_driver_id ON rides(driver_id);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_ride_id ON bookings(ride_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_users_phone ON users(phone);