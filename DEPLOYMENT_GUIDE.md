# 🚀 Guide de Déploiement Cabsee sur Vercel

## 📦 Méthode 1 : Déploiement depuis Bolt.new (RECOMMANDÉ)

### Étape 1 : Télécharger le projet depuis Bolt
1. Dans Bolt.new, clique sur le bouton **"Download"** ou **"Export"** en haut à droite
2. Cela va télécharger un fichier ZIP contenant tout ton projet
3. Extrais le fichier ZIP sur ton ordinateur

### Étape 2 : Déployer sur Vercel via l'interface web

#### Option A : Glisser-Déposer (Plus Simple)
1. Va sur [vercel.com/new](https://vercel.com/new)
2. Connecte-toi à ton compte Vercel
3. Clique sur l'onglet **"Deploy"**
4. **Glisse et dépose** le dossier du projet (pas le ZIP, le dossier extrait)
5. Vercel va automatiquement :
   - Détecter que c'est un projet Vite
   - Configurer la commande de build : `npm run build`
   - Configurer le dossier de sortie : `dist`

#### Option B : Via Vercel CLI
1. Ouvre un terminal dans le dossier du projet
2. Installe Vercel CLI :
   ```bash
   npm install -g vercel
   ```
3. Lance le déploiement :
   ```bash
   vercel
   ```
4. Suis les instructions :
   - Login avec ton compte Vercel
   - Confirme les paramètres du projet
   - Vercel va déployer automatiquement

### Étape 3 : Configurer les Variables d'Environnement
1. Va dans ton projet sur [vercel.com/dashboard](https://vercel.com/dashboard)
2. Clique sur ton projet "cabsee"
3. Va dans **Settings** → **Environment Variables**
4. Ajoute ces deux variables :
   ```
   VITE_SUPABASE_URL = https://0ec90b57d6e95fcbda19832f.supabase.co
   VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJib2x0IiwicmVmIjoiMGVjOTBiNTdkNmU5NWZjYmRhMTk4MzJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODE1NzQsImV4cCI6MTc1ODg4MTU3NH0.9I8-U0x86Ak8t2DGaIk0HfvTSLsAyzdnz-Nw00mMkKw
   ```
5. Assure-toi de les ajouter pour les environnements : **Production**, **Preview**, et **Development**
6. Clique sur **Save**

### Étape 4 : Redéployer avec les variables d'environnement
1. Va dans l'onglet **Deployments**
2. Clique sur les 3 points (**...**) du dernier déploiement
3. Clique sur **Redeploy**
4. Le site va se reconstruire avec les bonnes variables

---

## 🌐 Méthode 2 : Connecter le domaine cabsee.com

### Sur Vercel
1. Va dans ton projet Cabsee sur Vercel
2. Va dans **Settings** → **Domains**
3. Ajoute les deux domaines :
   - `cabsee.com`
   - `www.cabsee.com`
4. Vercel va te donner des instructions DNS à suivre

### Sur Hostinger
1. Connecte-toi à ton compte Hostinger
2. Va dans **Domaines** → Sélectionne **cabsee.com**
3. Clique sur **DNS / Serveurs de noms**
4. Configure les enregistrements DNS comme Vercel te l'indique :

#### Configuration DNS recommandée :
```
Type    Nom     Valeur              TTL
A       @       76.76.21.21         3600
CNAME   www     cname.vercel-dns.com.  3600
```

**OU** si Vercel te donne d'autres valeurs, utilise celles-ci à la place.

5. **Supprime** tous les anciens enregistrements A ou CNAME qui pointent vers Hostinger
6. Sauvegarde les modifications

### Attendre la propagation DNS
- La propagation DNS peut prendre de **5 minutes à 48 heures**
- En général, c'est actif en **10-30 minutes**
- Tu peux vérifier l'état avec : [dnschecker.org](https://dnschecker.org)

---

## ✅ Vérification finale

Une fois le déploiement terminé :

1. **Teste ton site** :
   - Va sur `https://www.cabsee.com`
   - Vérifie que le nouveau site React s'affiche
   - Teste la navigation entre les pages
   - Vérifie que tu peux créer un compte

2. **Vérifie HTTPS** :
   - Vercel active automatiquement SSL
   - Le cadenas doit apparaître dans la barre d'adresse

3. **Teste les fonctionnalités** :
   - Création de compte
   - Connexion
   - Recherche de trajets
   - Création de trajets

---

## 🔧 Configuration de Hostinger

### Ce que tu DOIS garder sur Hostinger :
- **Le domaine cabsee.com** (tu l'as acheté là)
- **Les paramètres DNS** (pour pointer vers Vercel)

### Ce que tu peux SUPPRIMER sur Hostinger :
- L'ancien site web (fichiers HTML/PHP)
- L'hébergement web si tu ne l'utilises plus
- Tu peux garder juste le domaine + DNS

---

## 🆘 Résolution de problèmes

### Le site ne s'affiche pas
1. Vérifie que les DNS sont bien configurés sur Hostinger
2. Attends 30 minutes pour la propagation
3. Vide le cache de ton navigateur (Ctrl+Shift+R)
4. Vérifie que le déploiement Vercel est en "Ready"

### "Your domain is properly configured, but you don't have a production deployment"
- C'est normal avant le premier déploiement
- Déploie le projet depuis Bolt (voir Étape 1-2)
- Le message disparaîtra une fois le projet déployé

### Erreurs de connexion à Supabase
- Vérifie que les variables d'environnement sont bien configurées
- Redéploie le projet après avoir ajouté les variables

### Le routing ne fonctionne pas (404 sur /rides, /auth, etc.)
- Vérifie que le fichier `vercel.json` est bien présent
- Il doit contenir la configuration de redirection pour React Router

---

## 📝 Résumé des étapes

1. ✅ Télécharger le projet depuis Bolt.new
2. ✅ Déployer sur Vercel (glisser-déposer ou CLI)
3. ✅ Configurer les variables d'environnement
4. ✅ Redéployer avec les variables
5. ✅ Ajouter le domaine sur Vercel
6. ✅ Configurer les DNS sur Hostinger
7. ✅ Attendre la propagation DNS
8. ✅ Tester le site

---

## 🎯 Prochaines étapes après déploiement

1. Teste toutes les fonctionnalités
2. Partage le lien avec des utilisateurs test
3. Configure Google Analytics si nécessaire
4. Configure un système de monitoring (Vercel Analytics)
5. Planifie les futures mises à jour

---

Bon déploiement ! 🚀
