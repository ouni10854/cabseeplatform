# 🏗️ Architecture de Déploiement Cabsee

## 📊 Schéma de l'Infrastructure

```
┌─────────────────────────────────────────────────────────────┐
│                    UTILISATEUR FINAL                         │
│              Tape : www.cabsee.com                          │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ 1. Requête DNS
                      ↓
┌─────────────────────────────────────────────────────────────┐
│                    HOSTINGER                                 │
│              (Registrar du domaine)                         │
│                                                              │
│  DNS Records:                                               │
│  - A     @     → 76.76.21.21                               │
│  - CNAME www   → cname.vercel-dns.com                      │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ 2. Redirection vers Vercel
                      ↓
┌─────────────────────────────────────────────────────────────┐
│                    VERCEL                                    │
│              (Hébergement du site)                          │
│                                                              │
│  ┌──────────────────────────────────────────┐              │
│  │  Application React (Vite)                │              │
│  │  - HomePage                              │              │
│  │  - RideResultsPage                       │              │
│  │  - DriverDashboard                       │              │
│  │  - AuthPage                              │              │
│  │  - ProfilePage                           │              │
│  └──────────────┬───────────────────────────┘              │
│                 │                                            │
│                 │ 3. Appels API                             │
│                 ↓                                            │
│  ┌──────────────────────────────────────────┐              │
│  │  Variables d'Environnement               │              │
│  │  - VITE_SUPABASE_URL                     │              │
│  │  - VITE_SUPABASE_ANON_KEY                │              │
│  └──────────────┬───────────────────────────┘              │
└─────────────────┼───────────────────────────────────────────┘
                  │
                  │ 4. Connexion Base de Données
                  ↓
┌─────────────────────────────────────────────────────────────┐
│                    SUPABASE                                  │
│              (Base de données PostgreSQL)                   │
│                                                              │
│  Tables:                                                    │
│  - users (authentification)                                 │
│  - rides (trajets)                                          │
│  - bookings (réservations)                                  │
│  - notifications                                            │
│                                                              │
│  Services:                                                  │
│  - Auth (supabase.auth)                                    │
│  - Database (supabase.from)                                │
│  - Real-time (subscriptions)                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Flux de Données

### 1. Chargement Initial de la Page

```
Utilisateur → DNS Hostinger → Vercel → Télécharge HTML/CSS/JS → Navigateur
```

### 2. Authentification Utilisateur

```
Formulaire de connexion → React State → Supabase Auth API → Supabase DB
                                          ↓
                    Token JWT stocké dans localStorage
```

### 3. Recherche de Trajets

```
Recherche → API Call → Supabase Query → Filtrage côté serveur → Résultats
```

### 4. Création de Trajet (Driver)

```
Formulaire → Validation → Supabase Insert → Notifications → Autres utilisateurs
```

### 5. Réservation de Trajet

```
Clic réservation → Supabase Insert (bookings) → Notification → Driver
```

---

## 🛠️ Technologies Utilisées

### Frontend (Hébergé sur Vercel)
- **Framework** : React 18
- **Build Tool** : Vite 5
- **Routing** : React Router DOM v7
- **Styling** : Tailwind CSS
- **Icons** : Lucide React
- **Language** : TypeScript

### Backend (Supabase)
- **Base de données** : PostgreSQL
- **Authentication** : Supabase Auth
- **API** : Supabase Client JS
- **Real-time** : Supabase Subscriptions

### Infrastructure
- **Hosting** : Vercel
- **Domain** : Hostinger (DNS uniquement)
- **SSL** : Automatique via Vercel
- **CDN** : Vercel Edge Network

---

## 🔒 Sécurité

### Row Level Security (RLS)
Toutes les tables Supabase ont des politiques RLS :
- Les utilisateurs ne peuvent voir que leurs propres données
- Les réservations sont protégées
- Les notifications sont personnalisées par utilisateur

### Variables d'Environnement
- Les clés API Supabase sont stockées côté Vercel
- Aucune clé sensible dans le code source
- ANON_KEY utilisée côté client (limitée)

### HTTPS
- Certificat SSL automatique via Vercel
- Redirection HTTP → HTTPS
- Secure cookies pour l'authentification

---

## 📦 Build et Déploiement

### Processus de Build

```
1. Vercel reçoit le code source
   ↓
2. npm install (installe les dépendances)
   ↓
3. npm run build (Vite build)
   ↓
4. Génération du dossier dist/
   ↓
5. Déploiement sur le CDN Vercel
   ↓
6. Site accessible via www.cabsee.com
```

### Taille du Build
- **HTML** : 0.48 kB (gzipped: 0.31 kB)
- **CSS** : 24.44 kB (gzipped: 4.91 kB)
- **JS** : 458.97 kB (gzipped: 123.90 kB)
- **Total** : ~484 kB (~125 kB gzipped)

---

## 🌍 Disponibilité Globale

### Vercel Edge Network
Le site est répliqué sur plusieurs datacenters :
- Europe (Paris, Londres, Frankfurt)
- Amérique (New York, San Francisco)
- Asie (Tokyo, Singapour)

### Temps de Chargement
- **First Contentful Paint** : < 1s
- **Time to Interactive** : < 2s
- **Lighthouse Score** : 90+

---

## 🔄 Workflow de Mise à Jour

### Déploiement Manuel
1. Modifier le code dans Bolt.new
2. Télécharger le projet
3. Glisser-déposer sur Vercel
4. Déploiement automatique (2-3 minutes)

### Déploiement via GitHub (futur)
1. Push le code sur GitHub
2. Vercel détecte automatiquement
3. Build et déploie automatiquement
4. Preview URLs pour les branches

---

## 📊 Monitoring et Analytics

### Vercel Analytics (optionnel)
- Nombre de visiteurs
- Pages les plus visitées
- Performance du site
- Taux de conversion

### Supabase Dashboard
- Nombre d'utilisateurs
- Requêtes à la base de données
- Utilisation du stockage
- Logs d'authentification

---

## 💰 Coûts Estimés

### Vercel
- **Plan Hobby** : Gratuit
  - Bande passante : 100 GB/mois
  - Builds : 100 heures/mois
  - Domaines personnalisés : illimités
  - SSL : inclus

### Supabase
- **Plan Free** : Gratuit
  - 500 MB base de données
  - 1 GB bande passante
  - 50 000 utilisateurs actifs/mois
  - 2 GB stockage fichiers

### Hostinger
- **Domaine** : ~15$/an
- **DNS** : Gratuit

**Total mensuel** : 0$ (avec plans gratuits) + ~1.25$/mois (domaine)

---

## 🚀 Scalabilité

### Si tu dépasses les limites gratuites :

#### Vercel Pro : 20$/mois
- Bande passante illimitée
- Plus de builds
- Support prioritaire

#### Supabase Pro : 25$/mois
- 8 GB base de données
- 50 GB bande passante
- 100 000 utilisateurs actifs
- Support email

---

## 🎯 Points Clés

1. **Séparation des responsabilités** :
   - Hostinger = Domaine + DNS
   - Vercel = Hébergement frontend
   - Supabase = Backend + Base de données

2. **Performance** :
   - CDN global (Vercel)
   - Optimisation automatique
   - Caching intelligent

3. **Sécurité** :
   - HTTPS automatique
   - RLS sur la base de données
   - Variables d'environnement sécurisées

4. **Coût** :
   - Plans gratuits suffisants pour démarrer
   - Scalable facilement si besoin

---

Cette architecture est robuste, scalable, et peu coûteuse. Parfaite pour un projet comme Cabsee ! 🚀
