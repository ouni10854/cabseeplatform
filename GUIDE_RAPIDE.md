# 🚀 Guide Rapide - Déployer Cabsee en 5 minutes

## 📥 Étape 1 : Télécharger depuis Bolt
1. Dans Bolt.new, clique sur **"Download"** ou **"Export"** en haut à droite
2. Extrais le fichier ZIP sur ton ordinateur

## 🌐 Étape 2 : Déployer sur Vercel
1. Va sur [vercel.com/new](https://vercel.com/new)
2. **Glisse et dépose** le dossier du projet
3. Vercel détecte automatiquement la configuration ✅

## 🔑 Étape 3 : Ajouter les variables d'environnement
1. Sur Vercel, va dans **Settings** → **Environment Variables**
2. Ajoute :
   ```
   VITE_SUPABASE_URL = https://0ec90b57d6e95fcbda19832f.supabase.co
   VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJib2x0IiwicmVmIjoiMGVjOTBiNTdkNmU5NWZjYmRhMTk4MzJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODE1NzQsImV4cCI6MTc1ODg4MTU3NH0.9I8-U0x86Ak8t2DGaIk0HfvTSLsAyzdnz-Nw00mMkKw
   ```
3. **Redéploie** le projet (Deployments → ... → Redeploy)

## 🌍 Étape 4 : Connecter le domaine
1. Sur Vercel : **Settings** → **Domains**
2. Ajoute `cabsee.com` et `www.cabsee.com`
3. Vercel te donne les paramètres DNS

## 🔧 Étape 5 : Configurer DNS sur Hostinger
1. Va sur Hostinger → **Domaines** → **cabsee.com** → **DNS**
2. Ajoute ces enregistrements :
   ```
   Type    Nom     Valeur                    TTL
   A       @       76.76.21.21               3600
   CNAME   www     cname.vercel-dns.com.     3600
   ```
3. **Supprime** les anciens enregistrements qui pointent vers Hostinger
4. Sauvegarde

## ⏱️ Étape 6 : Attendre (10-30 minutes)
- La propagation DNS prend quelques minutes
- Vérifie sur [dnschecker.org](https://dnschecker.org)

## ✅ C'est tout !
Ton site sera accessible sur **www.cabsee.com** 🎉

---

## ❓ Questions Fréquentes

### Dois-je garder Hostinger ?
Oui, pour le **domaine** et les **DNS**. Tu peux supprimer l'ancien site web.

### Le site n'affiche rien ?
- Vide le cache : Ctrl+Shift+R
- Attends 30 minutes
- Vérifie que les DNS sont bien configurés

### "No production deployment" ?
Normal avant le premier déploiement. Fais glisser ton projet sur Vercel.

---

**Besoin d'aide ?** Consulte le fichier `DEPLOYMENT_GUIDE.md` pour plus de détails.
