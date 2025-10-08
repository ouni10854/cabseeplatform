# Cabsee - Plateforme de Covoiturage au Sénégal

Cabsee est une application web moderne de covoiturage conçue pour connecter les chauffeurs et les passagers à travers le Sénégal.

## 🚀 Démarrage Rapide

**IMPORTANT: Commencez par lire le fichier `COMMENCER_ICI.md`**

Ce fichier contient toutes les instructions essentielles pour mettre votre site en ligne en 5 minutes.

## 📚 Documentation Disponible

### Guides Principaux

1. **[COMMENCER_ICI.md](./COMMENCER_ICI.md)** ⭐ START HERE
   - Guide de démarrage rapide
   - Actions nécessaires pour mettre en ligne
   - Checklist de vérification

2. **[GUIDE_SUPABASE_COMPLET.md](./GUIDE_SUPABASE_COMPLET.md)**
   - Configuration complète de Supabase
   - Création de compte et projet
   - Application des migrations
   - Gestion des données

3. **[GUIDE_VERCEL_COMPLET.md](./GUIDE_VERCEL_COMPLET.md)**
   - Configuration complète de Vercel
   - Variables d'environnement
   - Redéploiement
   - Dépannage

4. **[INFORMATIONS_IMPORTANTES.md](./INFORMATIONS_IMPORTANTES.md)**
   - Toutes les informations techniques
   - Clés API et connexions
   - Structure du projet
   - Technologies utilisées

## 🎯 Statut Actuel

- ✅ **Application**: Complètement développée et testée
- ✅ **Base de données**: Configurée avec 10 trajets de test
- ✅ **Migrations SQL**: Toutes appliquées
- ✅ **Sécurité**: Politiques RLS configurées
- ⚠️ **Déploiement**: Configuration Vercel requise
- ⏳ **En ligne**: Après configuration des variables d'environnement

## 🛠️ Technologies

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth)
- **Déploiement**: Vercel
- **Routing**: React Router 7
- **Build Tool**: Vite

## 💡 Fonctionnalités

### Pour les Passagers
- Recherche de trajets par ville, date et nombre de passagers
- Réservation de places
- Gestion des réservations
- Profil utilisateur
- Notifications

### Pour les Chauffeurs
- Création de trajets (ponctuels ou récurrents)
- Gestion des trajets
- Acceptation/Rejet des réservations
- Tableau de bord
- Notifications

## 🚦 Actions Requises

Pour que votre site fonctionne en production:

1. **Configurer les variables d'environnement sur Vercel**
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

2. **Redéployer le site sur Vercel**

3. **Vérifier que tout fonctionne**

**Détails complets dans [COMMENCER_ICI.md](./COMMENCER_ICI.md)**

## 🔑 Informations de Connexion

### Supabase
```
URL: https://elsxfbskxgyrdfuojngx.supabase.co
Projet: elsxfbskxgyrdfuojngx
Dashboard: https://supabase.com/dashboard/project/elsxfbskxgyrdfuojngx
```

### Trajets de Test
La base de données contient **10 trajets actifs** entre différentes villes du Sénégal:
- Dakar, Thiès, Saint-Louis, Kaolack, Mbour, Tambacounda, Ziguinchor, AIBD

## 💻 Développement Local

```bash
# Installer les dépendances
npm install

# Lancer en développement
npm run dev

# Build de production
npm run build

# Prévisualiser le build
npm run preview
```

## 📝 Structure du Projet

```
project/
├── src/
│   ├── components/     # Composants réutilisables
│   ├── pages/          # Pages de l'application
│   ├── context/        # Contextes React (Auth, Notifications)
│   ├── services/       # Services API
│   ├── config/         # Configuration (Supabase)
│   └── types/          # Types TypeScript
├── supabase/
│   └── migrations/     # Migrations SQL (9 fichiers)
├── .env               # Variables locales
└── guides/            # Documentation complète
```

## 🐛 Dépannage

### Les trajets ne s'affichent pas?
→ Vérifiez les variables d'environnement sur Vercel

### Page blanche?
→ Consultez les logs de déploiement dans Vercel

### Erreur de connexion?
→ Vérifiez que le projet Supabase est actif

**Plus de détails dans [GUIDE_VERCEL_COMPLET.md](./GUIDE_VERCEL_COMPLET.md)**

## 📞 Support

- **Supabase**: https://supabase.com/docs
- **Vercel**: https://vercel.com/docs
- **React**: https://react.dev

## 📄 Licence

Ce projet est privé et destiné à un usage personnel.

## 🎉 Prêt à Lancer?

Lisez [COMMENCER_ICI.md](./COMMENCER_ICI.md) et suivez les étapes simples pour mettre votre site en ligne!

---

**Version**: 1.0.0
**Dernière mise à jour**: Octobre 2025
**Statut**: Production Ready (après configuration Vercel)
