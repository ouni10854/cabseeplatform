# 🔧 Commandes Vercel CLI (Méthode Alternative)

Si tu préfères déployer en ligne de commande au lieu de glisser-déposer.

## 📦 Installation

```bash
npm install -g vercel
```

## 🔑 Connexion à Vercel

```bash
vercel login
```

Cela ouvrira ton navigateur pour te connecter.

## 🚀 Premier Déploiement

Dans le dossier du projet téléchargé depuis Bolt :

```bash
vercel
```

Suis les instructions :
- Link to existing project? → **No**
- What's your project's name? → **cabsee**
- In which directory is your code located? → **./** (par défaut)
- Want to modify the settings? → **No**

Vercel va :
1. Détecter que c'est un projet Vite
2. Lancer `npm run build`
3. Déployer le dossier `dist`
4. Te donner une URL de preview

## 🌍 Déploiement en Production

```bash
vercel --prod
```

Cela déploie directement en production (sur ton domaine si configuré).

## 🔑 Ajouter les Variables d'Environnement via CLI

```bash
vercel env add VITE_SUPABASE_URL production
```
Puis colle : `https://0ec90b57d6e95fcbda19832f.supabase.co`

```bash
vercel env add VITE_SUPABASE_ANON_KEY production
```
Puis colle : `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJib2x0IiwicmVmIjoiMGVjOTBiNTdkNmU5NWZjYmRhMTk4MzJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODE1NzQsImV4cCI6MTc1ODg4MTU3NH0.9I8-U0x86Ak8t2DGaIk0HfvTSLsAyzdnz-Nw00mMkKw`

Puis redéploie :
```bash
vercel --prod
```

## 🌐 Ajouter un Domaine via CLI

```bash
vercel domains add cabsee.com
vercel domains add www.cabsee.com
```

## 📋 Autres Commandes Utiles

### Voir tous tes projets
```bash
vercel ls
```

### Voir les déploiements d'un projet
```bash
vercel ls cabsee
```

### Voir les logs en temps réel
```bash
vercel logs cabsee
```

### Supprimer un déploiement
```bash
vercel rm [deployment-url]
```

### Voir les variables d'environnement
```bash
vercel env ls
```

### Ouvrir le projet dans le navigateur
```bash
vercel open
```

## 🔄 Workflow Recommandé avec CLI

### Pour tester avant de déployer :
```bash
npm run build
npm run preview
```

### Pour déployer en preview (test) :
```bash
vercel
```

### Pour déployer en production :
```bash
vercel --prod
```

## 💡 Avantages de la CLI

- Déploiement rapide depuis le terminal
- Automatisation possible avec des scripts
- Contrôle total sur les déploiements
- Idéal si tu es à l'aise avec la ligne de commande

## 📝 Script de Déploiement Automatique

Tu peux créer un fichier `deploy.sh` :

```bash
#!/bin/bash

echo "🚀 Déploiement de Cabsee..."

# Build le projet
echo "📦 Build en cours..."
npm run build

# Déploie en production
echo "🌍 Déploiement sur Vercel..."
vercel --prod --yes

echo "✅ Déploiement terminé !"
```

Rends-le exécutable :
```bash
chmod +x deploy.sh
```

Puis utilise-le :
```bash
./deploy.sh
```

---

## 🆚 CLI vs Glisser-Déposer : Quelle méthode choisir ?

| Critère | Glisser-Déposer | CLI |
|---------|----------------|-----|
| Simplicité | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Rapidité | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Automatisation | ⭐ | ⭐⭐⭐⭐⭐ |
| Courbe d'apprentissage | Facile | Moyenne |
| Recommandé pour | Débutants | Développeurs |

**Ma recommandation** : Commence avec glisser-déposer, passe à la CLI quand tu es à l'aise.

---

Bon déploiement ! 🚀
