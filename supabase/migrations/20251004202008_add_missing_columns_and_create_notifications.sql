/*
  # Ajout des colonnes manquantes et création de la table notifications

  ## Modifications

  1. **Ajout de colonnes à bookings**
    - `total_price` (numeric) - Prix total de la réservation
    - `message_to_driver` (text, nullable) - Message optionnel du passager
    - `payment_status`, `payment_method`, `payment_transaction_id`, `payment_date` - Pour usage futur

  2. **Création de la table notifications**
    - Système de notifications en temps réel
    - Types: new_booking, booking_confirmed, booking_rejected, ride_full, booking_cancelled

  3. **Ajout de colonnes à profiles**
    - `is_verified`, `verification_date`, `verification_documents_url` - Pour badges de vérification futurs

  ## Sécurité (RLS)
    - Politiques RLS pour notifications
    - Mise à jour des politiques RLS pour bookings

  ## Performance
    - Index pour optimiser les requêtes
*/

-- Ajouter les colonnes manquantes à bookings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'total_price'
  ) THEN
    ALTER TABLE bookings ADD COLUMN total_price numeric NOT NULL DEFAULT 0 CHECK (total_price >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'message_to_driver'
  ) THEN
    ALTER TABLE bookings ADD COLUMN message_to_driver text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'payment_status'
  ) THEN
    ALTER TABLE bookings ADD COLUMN payment_status text CHECK (payment_status IN ('paid', 'pending', 'failed'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'payment_method'
  ) THEN
    ALTER TABLE bookings ADD COLUMN payment_method text CHECK (payment_method IN ('cash', 'mobile_money', 'card'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'payment_transaction_id'
  ) THEN
    ALTER TABLE bookings ADD COLUMN payment_transaction_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'payment_date'
  ) THEN
    ALTER TABLE bookings ADD COLUMN payment_date timestamptz;
  END IF;
END $$;

-- Mettre à jour la contrainte seats_booked pour permettre >= 1
DO $$
BEGIN
  ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_seats_booked_check;
  ALTER TABLE bookings ADD CONSTRAINT bookings_seats_booked_check CHECK (seats_booked >= 1);
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Créer la table notifications
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('new_booking', 'booking_confirmed', 'booking_rejected', 'ride_full', 'booking_cancelled')),
  title text NOT NULL,
  message text NOT NULL,
  ride_id uuid REFERENCES rides(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE,
  is_read boolean DEFAULT false,
  conversation_id uuid,
  message_type text CHECK (message_type IN ('system', 'chat')),
  created_at timestamptz DEFAULT now()
);

-- Ajouter des colonnes futures à profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'is_verified'
  ) THEN
    ALTER TABLE profiles ADD COLUMN is_verified boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'verification_date'
  ) THEN
    ALTER TABLE profiles ADD COLUMN verification_date timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'verification_documents_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN verification_documents_url text;
  END IF;
END $$;

-- Créer des index pour optimiser les performances
CREATE INDEX IF NOT EXISTS idx_bookings_ride_status ON bookings(ride_id, status);
CREATE INDEX IF NOT EXISTS idx_bookings_passenger_status ON bookings(passenger_id, status);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read_created ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_booking ON notifications(booking_id) WHERE booking_id IS NOT NULL;

-- Activer RLS sur notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour notifications
DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "System can create notifications" ON notifications;
CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Mise à jour des politiques RLS pour bookings
DROP POLICY IF EXISTS "Passengers can create bookings" ON bookings;
CREATE POLICY "Passengers can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = passenger_id
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'passenger'
    )
  );

DROP POLICY IF EXISTS "Passengers can cancel own pending bookings" ON bookings;
CREATE POLICY "Passengers can cancel own pending bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = passenger_id
    AND status = 'pending'
  )
  WITH CHECK (
    auth.uid() = passenger_id
    AND status IN ('cancelled')
  );

-- Créer une fonction pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Créer un trigger pour mettre à jour updated_at sur bookings
DROP TRIGGER IF EXISTS update_bookings_updated_at ON bookings;
CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
