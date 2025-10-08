/*
  # Correction des politiques d'authentification pour l'inscription

  ## Problème résolu
  L'erreur "Anonymous sign-ins are disabled" se produit car les politiques RLS 
  exigent que l'utilisateur soit authentifié pour insérer un profil, mais lors 
  du signup, Supabase crée d'abord l'utilisateur puis tente de créer le profil.

  ## Solution
  1. Modifier la politique d'insertion de profils pour permettre aux nouveaux 
     utilisateurs d'insérer leur propre profil pendant le processus de signup
  2. S'assurer que l'utilisateur peut uniquement créer un profil pour son propre ID

  ## Modifications
  - Suppression de l'ancienne politique "Users can insert own profile"
  - Création d'une nouvelle politique plus permissive pour le signup initial
  - La politique vérifie toujours que auth.uid() = id pour la sécurité
*/

-- Supprimer l'ancienne politique d'insertion
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Créer une nouvelle politique pour permettre l'insertion pendant le signup
-- Cette politique permet à un utilisateur nouvellement créé d'insérer son profil
CREATE POLICY "Users can insert own profile during signup"
  ON profiles FOR INSERT
  TO public
  WITH CHECK (auth.uid() = id);

-- S'assurer que la politique de lecture existe pour les utilisateurs authentifiés
DROP POLICY IF EXISTS "Users can view all profiles" ON profiles;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

-- Politique de mise à jour (déjà existante mais on la recrée pour être sûr)
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
