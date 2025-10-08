/*
  # Rendre l'email et la date optionnels

  ## Modifications

  1. **Table profiles**
    - Rendre le téléphone optionnel (déjà nullable)
    - L'email est déjà optionnel car stocké dans auth.users

  2. **Table rides**
    - Rendre departure_date nullable pour les trajets réguliers
    - Les trajets quotidiens et hebdomadaires n'ont pas besoin de date spécifique
    - La date reste obligatoire uniquement pour les trajets ponctuels

  ## Logique
  - Pour les trajets ponctuels: date obligatoire
  - Pour les trajets réguliers (quotidien, hebdomadaire, occasionnel): date optionnelle
  - Les chauffeurs peuvent mettre à jour le statut (active/completed) pour gérer la disponibilité
*/

-- Modifier la colonne departure_date pour la rendre nullable
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'rides' AND column_name = 'departure_date' AND is_nullable = 'NO'
  ) THEN
    ALTER TABLE rides ALTER COLUMN departure_date DROP NOT NULL;
  END IF;
END $$;

-- Ajouter un index partiel pour les trajets avec date
CREATE INDEX IF NOT EXISTS idx_rides_departure_date_not_null 
  ON rides(departure_date) 
  WHERE departure_date IS NOT NULL;

-- Mettre à jour la contrainte pour valider la logique des trajets
ALTER TABLE rides DROP CONSTRAINT IF EXISTS recurring_type_check;

ALTER TABLE rides ADD CONSTRAINT recurring_type_check CHECK (
  (is_recurring = true AND ride_type IN ('quotidien', 'hebdomadaire', 'occasionnel')) OR
  (is_recurring = false AND ride_type = 'ponctuel' AND departure_date IS NOT NULL)
);
