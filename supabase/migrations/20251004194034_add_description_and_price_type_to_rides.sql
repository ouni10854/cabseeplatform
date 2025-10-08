/*
  # Ajouter description et type de prix aux trajets

  ## Modifications

  1. **Nouvelles colonnes dans la table rides**
    - `description` (text, nullable) - Permet aux chauffeurs d'ajouter des notes comme "sur demande", "flexible", etc.
    - `price_type` (text, default 'par_place') - Type de tarification: 'par_place' ou 'par_voiture'
  
  2. **Suppression de contraintes restrictives**
    - Supprimer la contrainte `recurring_type_check` qui force une date pour les trajets ponctuels
  
  3. **Nouvelles contraintes flexibles**
    - Ajouter une contrainte qui valide que `price_type` est soit 'par_place' soit 'par_voiture'
    - Permettre à tous les types de trajets d'avoir une date et heure optionnelles
  
  4. **Index pour performance**
    - Ajouter un index sur `price_type` pour optimiser les requêtes par type de prix
  
  ## Logique métier
  - Les trajets ponctuels, quotidiens, hebdomadaires et occasionnels peuvent tous avoir des dates et heures optionnelles
  - Le chauffeur peut ajouter une description pour clarifier la disponibilité (ex: "sur demande", "flexible", "à confirmer")
  - Le prix peut être "par place" (chaque passager paie) ou "par voiture" (prix total pour réserver toute la voiture)
*/

-- Supprimer la contrainte existante qui force une date pour les trajets ponctuels
ALTER TABLE rides DROP CONSTRAINT IF EXISTS recurring_type_check;

-- Ajouter la colonne description
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'rides' AND column_name = 'description'
  ) THEN
    ALTER TABLE rides ADD COLUMN description text;
  END IF;
END $$;

-- Ajouter la colonne price_type avec valeur par défaut
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'rides' AND column_name = 'price_type'
  ) THEN
    ALTER TABLE rides ADD COLUMN price_type text DEFAULT 'par_place' NOT NULL;
  END IF;
END $$;

-- Mettre à jour les rides existants pour avoir le price_type par défaut
UPDATE rides SET price_type = 'par_place' WHERE price_type IS NULL;

-- Ajouter une contrainte pour valider le price_type
ALTER TABLE rides DROP CONSTRAINT IF EXISTS price_type_check;
ALTER TABLE rides ADD CONSTRAINT price_type_check CHECK (
  price_type IN ('par_place', 'par_voiture')
);

-- Rendre departure_time nullable aussi pour plus de flexibilité
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'rides' AND column_name = 'departure_time' AND is_nullable = 'NO'
  ) THEN
    ALTER TABLE rides ALTER COLUMN departure_time DROP NOT NULL;
  END IF;
END $$;

-- Ajouter des index pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS idx_rides_price_type ON rides(price_type);
CREATE INDEX IF NOT EXISTS idx_rides_description ON rides(description) WHERE description IS NOT NULL;

-- Ajouter une nouvelle contrainte pour valider la logique des types de trajets (plus flexible)
ALTER TABLE rides DROP CONSTRAINT IF EXISTS ride_type_check;
ALTER TABLE rides ADD CONSTRAINT ride_type_check CHECK (
  ride_type IN ('ponctuel', 'quotidien', 'hebdomadaire', 'occasionnel')
);