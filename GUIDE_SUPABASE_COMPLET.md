# Guide Complet: Configuration de Supabase pour Cabsee

Ce guide vous explique comment connecter votre application Cabsee à une base de données Supabase.

## Bonne Nouvelle!

**Votre base de données est déjà configurée et contient 10 trajets de test!**

La base de données actuelle contient:
- 10 trajets actifs entre différentes villes du Sénégal
- 4 profils utilisateurs (chauffeurs et passagers)
- Tables complètes: rides, bookings, profiles, notifications
- Politiques de sécurité (RLS) configurées
- Fonctions automatiques pour les notifications

## Les Clés API Actuelles

Votre projet utilise actuellement ces identifiants Supabase:

```
URL du projet: https://elsxfbskxgyrdfuojngx.supabase.co
Clé Anon: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVsc3hmYnNreGd5cmRmdW9qbmd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk1ODgwMDksImV4cCI6MjA3NTE2NDAwOX0.7SRHrwiIAJUnEGdZsiu3bFNObOqtQx5u6Ip2fgGo9vg
```

## Étape 1: Accéder au Dashboard Supabase

1. Allez sur **https://supabase.com**
2. Connectez-vous avec le compte qui a créé ce projet
3. Vous devriez voir le projet: **elsxfbskxgyrdfuojngx**

## Étape 2: Vérifier les Tables (Optionnel)

Pour voir vos données:

1. Dans le menu de gauche, cliquez sur **Table Editor**
2. Vous verrez 4 tables:
   - **profiles**: Les utilisateurs (chauffeurs et passagers)
   - **rides**: Les trajets disponibles
   - **bookings**: Les réservations
   - **notifications**: Les notifications système

3. Cliquez sur **rides** pour voir les 10 trajets de test

## Étape 3: Voir les Trajets de Test

Les trajets actuellement dans la base de données:

1. **Dakar → Bayakh** (2000 FCFA) - 3 places disponibles
2. **Dakar → Saint-Louis** (8000 FCFA) - 3 places disponibles
3. **Dakar → AIBD** (29000 FCFA) - 4 places disponibles
4. **Dakar → Kaolack** (10000 FCFA) - 4 places disponibles
5. **Dakar → Kaolack** (9000 FCFA) - 1 place disponible
6. **Thiès → Dakar** (3000 FCFA) - 4 places disponibles
7. **Dakar → Mbour** (4500 FCFA) - 3 places disponibles
8. **Saint-Louis → Dakar** (8000 FCFA) - 2 places disponibles
9. **Kaolack → Tambacounda** (12000 FCFA) - 3 places disponibles
10. **Ziguinchor → Dakar** (15000 FCFA) - 3 places disponibles

## Étape 4: Créer Votre Propre Projet Supabase (Si Nécessaire)

Si vous voulez créer un NOUVEAU projet Supabase avec vos propres données:

### 4.1: Créer un Compte

1. Allez sur **https://supabase.com**
2. Cliquez sur **Start your project**
3. Inscrivez-vous avec votre email ou GitHub
4. Validez votre email

### 4.2: Créer un Nouveau Projet

1. Cliquez sur **New Project**
2. Remplissez les informations:
   - **Name**: cabsee-production (ou un autre nom)
   - **Database Password**: Créez un mot de passe fort et NOTEZ-LE!
   - **Region**: Choisissez **West EU (Ireland)** (plus proche de l'Afrique)
   - **Pricing Plan**: Choisissez **Free** (gratuit)

3. Cliquez sur **Create new project**
4. Attendez 2-3 minutes que le projet s'initialise

### 4.3: Récupérer les Clés API

1. Une fois le projet créé, allez dans **Settings** (icône d'engrenage)
2. Dans le menu, cliquez sur **API**
3. Vous verrez deux sections importantes:

   **Project URL** (URL du projet):
   ```
   https://votre-projet-id.supabase.co
   ```

   **API Keys** (Clés API):
   - **anon public**: Cette clé commence par `eyJ...`

4. Copiez ces deux valeurs, vous en aurez besoin!

### 4.4: Créer les Tables (Migrations SQL)

1. Dans le menu de gauche, cliquez sur **SQL Editor**
2. Cliquez sur **New query**
3. Copiez et collez CHAQUE fichier SQL de votre dossier `supabase/migrations/` dans l'ordre:

   **ORDRE IMPORTANT:**
   - `20250826010814_soft_coast.sql`
   - `20250827234859_foggy_sun.sql`
   - `20251004152133_update_schema_for_auth_and_recurring_rides_v2.sql`
   - `20251004153816_fix_auth_policies_for_signup.sql`
   - `20251004161642_make_email_and_date_optional.sql`
   - `20251004194034_add_description_and_price_type_to_rides.sql`
   - `20251004202008_add_missing_columns_and_create_notifications.sql`
   - `20251004202048_create_booking_triggers_and_functions.sql`
   - `20251004211608_allow_public_access_to_rides.sql`

4. Pour chaque fichier:
   - Copiez tout le contenu
   - Collez dans l'éditeur SQL
   - Cliquez sur **Run** (ou appuyez sur Ctrl+Enter)
   - Attendez le message de succès
   - Passez au fichier suivant

### 4.5: Ajouter des Données de Test

Si vous avez créé un nouveau projet, utilisez ce script pour ajouter des trajets de test:

```sql
-- D'abord, créer des profils de chauffeurs de test
INSERT INTO profiles (id, first_name, last_name, user_type, phone)
VALUES
  (gen_random_uuid(), 'Moussa', 'Diop', 'driver', '+221771234567'),
  (gen_random_uuid(), 'Fatou', 'Sall', 'driver', '+221772345678'),
  (gen_random_uuid(), 'Amadou', 'Ba', 'driver', '+221773456789')
ON CONFLICT (id) DO NOTHING;

-- Récupérer les IDs des chauffeurs créés
-- Remplacez 'DRIVER_ID_1' par l'un des IDs retournés ci-dessus
SELECT id, first_name, last_name FROM profiles WHERE user_type = 'driver' LIMIT 3;

-- Ensuite, ajoutez vos trajets en remplaçant les DRIVER_ID
INSERT INTO rides (
  driver_id,
  departure_city,
  arrival_city,
  departure_date,
  departure_time,
  price_per_seat,
  available_seats,
  total_seats,
  ride_type,
  status,
  description
) VALUES
  ('DRIVER_ID_1', 'Dakar', 'Thiès', CURRENT_DATE + 1, '08:00', 3000, 4, 4, 'ponctuel', 'active', 'Trajet matinal confortable'),
  ('DRIVER_ID_2', 'Dakar', 'Saint-Louis', CURRENT_DATE + 2, '09:00', 8000, 3, 4, 'ponctuel', 'active', 'Véhicule climatisé'),
  ('DRIVER_ID_3', 'Thiès', 'Kaolack', CURRENT_DATE + 1, '14:00', 5000, 4, 4, 'ponctuel', 'active', 'Départ après-midi');
```

## Étape 5: Mettre à Jour Votre Fichier .env Local

Si vous avez créé un nouveau projet Supabase, mettez à jour le fichier `.env`:

1. Ouvrez le fichier `.env` à la racine de votre projet
2. Remplacez les valeurs existantes:

```env
VITE_SUPABASE_URL=https://votre-nouveau-projet-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ... (votre nouvelle clé)
```

3. Sauvegardez le fichier

## Étape 6: Tester en Local (Optionnel)

Pour vérifier que tout fonctionne sur votre machine:

```bash
npm install
npm run dev
```

Ouvrez votre navigateur sur `http://localhost:5173` et vérifiez que:
- Les trajets s'affichent sur la page d'accueil
- Vous pouvez vous inscrire
- Vous pouvez vous connecter
- La recherche fonctionne

## Questions Fréquentes

### Q1: Où trouver mon mot de passe de base de données?
Le mot de passe a été défini lors de la création du projet. Si vous l'avez perdu, vous pouvez le réinitialiser dans Settings > Database > Database password.

### Q2: Combien coûte Supabase?
Le plan gratuit offre:
- 500 MB de stockage base de données
- 1 GB de stockage fichiers
- 2 GB de bande passante
- 50,000 utilisateurs actifs mensuels

C'est largement suffisant pour commencer!

### Q3: Puis-je voir mes données en temps réel?
Oui! Dans le Table Editor, vous voyez toutes vos données en temps réel. Vous pouvez également modifier, ajouter ou supprimer des lignes directement depuis l'interface.

### Q4: Comment sécuriser ma base de données?
Les politiques RLS (Row Level Security) sont déjà configurées dans les migrations. Elles garantissent que:
- Les utilisateurs ne peuvent voir que leurs propres données
- Seuls les chauffeurs peuvent créer des trajets
- Les réservations sont protégées

### Q5: Que faire si j'ai une erreur?
Vérifiez dans l'ordre:
1. Les clés API sont correctes dans le fichier .env
2. Toutes les migrations ont été exécutées avec succès
3. Le projet Supabase est bien actif (pas en pause)
4. Vous avez une connexion internet

## Support

Si vous rencontrez des problèmes:
1. Consultez la documentation Supabase: https://supabase.com/docs
2. Vérifiez les logs dans le dashboard Supabase (Logs dans le menu)
3. Contactez le support Supabase (icône chat en bas à droite)

## Prochaine Étape

Une fois Supabase configuré, passez au guide Vercel:
📄 **Voir: GUIDE_VERCEL_COMPLET.md**
