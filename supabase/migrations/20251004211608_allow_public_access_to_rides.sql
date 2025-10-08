/*
  # Permettre l'accès public aux trajets actifs
  
  1. Modifications
    - Supprimer l'ancienne politique qui limite l'accès aux utilisateurs authentifiés
    - Créer une nouvelle politique permettant à tous (y compris les visiteurs non connectés) de voir les trajets actifs
  
  2. Sécurité
    - Les visiteurs peuvent uniquement VOIR les trajets actifs
    - Toutes les autres opérations (création, modification, suppression) restent limitées aux utilisateurs authentifiés
*/

-- Supprimer l'ancienne politique restrictive
DROP POLICY IF EXISTS "Anyone can view active rides" ON rides;

-- Créer une nouvelle politique permettant l'accès public en lecture seule
CREATE POLICY "Public can view active rides"
  ON rides FOR SELECT
  TO anon, authenticated
  USING (status = 'active');