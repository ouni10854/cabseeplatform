/*
  # Création des triggers et fonctions pour gestion automatique des réservations

  ## Fonctions créées

  1. **handle_booking_confirmation**
    - Décrémente available_seats quand une réservation est confirmée
    - Vérifie si le trajet devient complet (available_seats = 0)
    - Marque automatiquement le trajet comme 'completed' si complet

  2. **handle_booking_cancellation**
    - Ré-incrémente available_seats quand une réservation confirmée est annulée
    - Réactive le trajet si nécessaire

  3. **notify_driver_new_booking**
    - Crée automatiquement une notification pour le chauffeur lors d'une nouvelle demande

  4. **notify_passenger_booking_status**
    - Crée une notification pour le passager lors de la confirmation ou du refus

  ## Triggers créés

  - trigger_booking_confirmation: Se déclenche quand status passe à 'confirmed'
  - trigger_booking_cancellation: Se déclenche quand status passe à 'cancelled'
  - trigger_new_booking_notification: Se déclenche lors de l'insertion d'une réservation
  - trigger_booking_status_notification: Se déclenche lors de la mise à jour du statut
*/

-- Fonction pour gérer la confirmation d'une réservation
CREATE OR REPLACE FUNCTION handle_booking_confirmation()
RETURNS TRIGGER AS $$
DECLARE
  ride_record RECORD;
BEGIN
  -- Vérifier que le statut passe bien de pending à confirmed
  IF OLD.status = 'pending' AND NEW.status = 'confirmed' THEN
    -- Décrémenter available_seats
    UPDATE rides
    SET 
      available_seats = available_seats - NEW.seats_booked,
      updated_at = now()
    WHERE id = NEW.ride_id
    RETURNING * INTO ride_record;

    -- Si available_seats atteint 0 ou moins, marquer le trajet comme completed
    IF ride_record.available_seats <= 0 THEN
      UPDATE rides
      SET 
        status = 'completed',
        available_seats = 0,
        updated_at = now()
      WHERE id = NEW.ride_id;

      -- Créer une notification pour le chauffeur que le trajet est complet
      INSERT INTO notifications (user_id, type, title, message, ride_id)
      VALUES (
        ride_record.driver_id,
        'ride_full',
        'Trajet complet',
        'Votre trajet de ' || ride_record.departure_city || ' à ' || ride_record.arrival_city || ' est maintenant complet.',
        NEW.ride_id
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour gérer l'annulation d'une réservation
CREATE OR REPLACE FUNCTION handle_booking_cancellation()
RETURNS TRIGGER AS $$
DECLARE
  ride_record RECORD;
BEGIN
  -- Vérifier que le statut passe de confirmed à cancelled
  IF OLD.status = 'confirmed' AND NEW.status = 'cancelled' THEN
    -- Ré-incrémenter available_seats
    UPDATE rides
    SET 
      available_seats = available_seats + OLD.seats_booked,
      updated_at = now()
    WHERE id = OLD.ride_id
    RETURNING * INTO ride_record;

    -- Si le trajet était completed et qu'il y a maintenant des places disponibles, le réactiver
    IF ride_record.status = 'completed' AND ride_record.available_seats > 0 THEN
      UPDATE rides
      SET 
        status = 'active',
        updated_at = now()
      WHERE id = OLD.ride_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour notifier le chauffeur d'une nouvelle demande de réservation
CREATE OR REPLACE FUNCTION notify_driver_new_booking()
RETURNS TRIGGER AS $$
DECLARE
  ride_record RECORD;
  passenger_record RECORD;
BEGIN
  -- Récupérer les infos du trajet et du passager
  SELECT * INTO ride_record FROM rides WHERE id = NEW.ride_id;
  SELECT * INTO passenger_record FROM profiles WHERE id = NEW.passenger_id;

  -- Créer une notification pour le chauffeur
  INSERT INTO notifications (user_id, type, title, message, ride_id, booking_id)
  VALUES (
    ride_record.driver_id,
    'new_booking',
    'Nouvelle demande de réservation',
    passenger_record.first_name || ' ' || passenger_record.last_name || ' souhaite réserver ' || 
    NEW.seats_booked || ' place(s) pour le trajet ' || ride_record.departure_city || ' → ' || ride_record.arrival_city || '.',
    NEW.ride_id,
    NEW.id
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour notifier le passager du changement de statut de sa réservation
CREATE OR REPLACE FUNCTION notify_passenger_booking_status()
RETURNS TRIGGER AS $$
DECLARE
  ride_record RECORD;
  notification_title text;
  notification_message text;
  notification_type text;
BEGIN
  -- Vérifier si le statut a changé
  IF OLD.status != NEW.status THEN
    -- Récupérer les infos du trajet
    SELECT * INTO ride_record FROM rides WHERE id = NEW.ride_id;

    -- Déterminer le type et le contenu de la notification selon le nouveau statut
    IF NEW.status = 'confirmed' THEN
      notification_type := 'booking_confirmed';
      notification_title := 'Réservation confirmée';
      notification_message := 'Votre réservation pour le trajet ' || ride_record.departure_city || 
        ' → ' || ride_record.arrival_city || ' a été confirmée par le chauffeur.';
    ELSIF NEW.status = 'cancelled' AND OLD.status = 'pending' THEN
      notification_type := 'booking_rejected';
      notification_title := 'Réservation refusée';
      notification_message := 'Votre demande de réservation pour le trajet ' || ride_record.departure_city || 
        ' → ' || ride_record.arrival_city || ' a été refusée par le chauffeur.';
    ELSIF NEW.status = 'cancelled' AND OLD.status = 'confirmed' THEN
      notification_type := 'booking_cancelled';
      notification_title := 'Réservation annulée';
      notification_message := 'Votre réservation pour le trajet ' || ride_record.departure_city || 
        ' → ' || ride_record.arrival_city || ' a été annulée.';
    ELSE
      RETURN NEW;
    END IF;

    -- Créer la notification pour le passager
    INSERT INTO notifications (user_id, type, title, message, ride_id, booking_id)
    VALUES (
      NEW.passenger_id,
      notification_type,
      notification_title,
      notification_message,
      NEW.ride_id,
      NEW.id
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger pour gérer la confirmation d'une réservation
DROP TRIGGER IF EXISTS trigger_booking_confirmation ON bookings;
CREATE TRIGGER trigger_booking_confirmation
  AFTER UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION handle_booking_confirmation();

-- Trigger pour gérer l'annulation d'une réservation
DROP TRIGGER IF EXISTS trigger_booking_cancellation ON bookings;
CREATE TRIGGER trigger_booking_cancellation
  AFTER UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION handle_booking_cancellation();

-- Trigger pour notifier le chauffeur d'une nouvelle réservation
DROP TRIGGER IF EXISTS trigger_new_booking_notification ON bookings;
CREATE TRIGGER trigger_new_booking_notification
  AFTER INSERT ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION notify_driver_new_booking();

-- Trigger pour notifier le passager du changement de statut
DROP TRIGGER IF EXISTS trigger_booking_status_notification ON bookings;
CREATE TRIGGER trigger_booking_status_notification
  AFTER UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION notify_passenger_booking_status();
