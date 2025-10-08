# Guide Complet: Configuration de Vercel pour Cabsee

Ce guide vous explique comment configurer et déployer votre application Cabsee sur Vercel.

## Vue d'Ensemble

Vercel est votre plateforme d'hébergement qui:
- Héberge votre site web gratuitement
- Se connecte à votre repository GitHub
- Redéploie automatiquement à chaque modification
- Fournit une URL publique pour accéder à votre site

## Situation Actuelle

Votre site est déjà déployé sur Vercel et connecté à GitHub. Vous avez juste besoin de configurer les variables d'environnement pour connecter Supabase.

## Étape 1: Accéder à Votre Projet Vercel

1. Allez sur **https://vercel.com**
2. Connectez-vous avec le même compte que vous avez utilisé pour déployer
3. Vous devriez voir votre projet dans la liste
4. Cliquez sur le nom de votre projet

## Étape 2: Ajouter les Variables d'Environnement

C'est l'étape CRUCIALE pour connecter votre site à Supabase!

### 2.1: Accéder aux Paramètres

1. Dans votre projet, cliquez sur l'onglet **Settings** (en haut)
2. Dans le menu de gauche, cliquez sur **Environment Variables**

### 2.2: Ajouter VITE_SUPABASE_URL

1. Cliquez sur **Add New**
2. Dans le champ **Key (Name)**, tapez exactement:
   ```
   VITE_SUPABASE_URL
   ```

3. Dans le champ **Value**, collez votre URL Supabase:
   - Si vous utilisez le projet existant:
     ```
     https://elsxfbskxgyrdfuojngx.supabase.co
     ```
   - Si vous avez créé un nouveau projet, utilisez votre nouvelle URL

4. Dans **Environments**, cochez TOUTES les cases:
   - ✅ Production
   - ✅ Preview
   - ✅ Development

5. Cliquez sur **Save**

### 2.3: Ajouter VITE_SUPABASE_ANON_KEY

1. Cliquez à nouveau sur **Add New**
2. Dans le champ **Key (Name)**, tapez exactement:
   ```
   VITE_SUPABASE_ANON_KEY
   ```

3. Dans le champ **Value**, collez votre clé Supabase:
   - Si vous utilisez le projet existant:
     ```
     eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVsc3hmYnNreGd5cmRmdW9qbmd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk1ODgwMDksImV4cCI6MjA3NTE2NDAwOX0.7SRHrwiIAJUnEGdZsiu3bFNObOqtQx5u6Ip2fgGo9vg
     ```
   - Si vous avez créé un nouveau projet, utilisez votre nouvelle clé

4. Dans **Environments**, cochez TOUTES les cases:
   - ✅ Production
   - ✅ Preview
   - ✅ Development

5. Cliquez sur **Save**

### 2.4: Vérifier les Variables

Après avoir ajouté les deux variables, vous devriez voir:

```
VITE_SUPABASE_URL          Production, Preview, Development
VITE_SUPABASE_ANON_KEY     Production, Preview, Development
```

## Étape 3: Redéployer le Site

Maintenant que les variables sont configurées, il faut redéployer pour qu'elles soient prises en compte.

### Option A: Redéploiement Automatique via GitHub (Recommandé)

1. Allez sur votre repository GitHub
2. Faites un petit changement (par exemple, modifiez le README)
3. Commit et push ce changement
4. Vercel détectera automatiquement le changement et redéploiera

### Option B: Redéploiement Manuel depuis Vercel

1. Dans votre projet Vercel, cliquez sur l'onglet **Deployments**
2. Trouvez le dernier déploiement (tout en haut)
3. Cliquez sur les trois points ⋮ à droite
4. Cliquez sur **Redeploy**
5. Dans la popup, cliquez sur **Redeploy** à nouveau

### Option C: Redéploiement Forcé

Si les options précédentes ne fonctionnent pas:

1. Dans l'onglet **Deployments**
2. Cliquez sur le dernier déploiement
3. Cliquez sur **...** (trois points) en haut à droite
4. Sélectionnez **Redeploy**
5. Cochez **Use existing Build Cache** (décoché)
6. Cliquez sur **Redeploy**

## Étape 4: Attendre le Déploiement

1. Le déploiement prend généralement 1-2 minutes
2. Vous verrez une barre de progression avec les étapes:
   - Building
   - Deploying
   - Ready

3. Une fois terminé, vous verrez le statut **Ready** avec une coche verte ✓

## Étape 5: Vérifier que Tout Fonctionne

### 5.1: Accéder à Votre Site

1. Dans l'onglet **Deployments**, cliquez sur le dernier déploiement
2. Vous verrez un bouton **Visit** - cliquez dessus
3. Votre site s'ouvre dans un nouvel onglet

### 5.2: Vérifications à Faire

Sur la page d'accueil:

✅ **Les trajets s'affichent-ils?**
- Vous devriez voir les 10 trajets de test dans la section "Trajets récents"
- Si vous voyez "Aucun trajet disponible", il y a un problème de connexion

✅ **La recherche fonctionne-t-elle?**
- Essayez de chercher "Dakar" → "Thiès"
- Vous devriez voir des résultats

✅ **L'inscription fonctionne-t-elle?**
- Cliquez sur "Se connecter" ou "S'inscrire"
- Essayez de créer un compte test
- Vous devriez pouvoir vous inscrire sans erreur

✅ **Le tableau de bord chauffeur est-il accessible?**
- Une fois connecté, allez sur la page chauffeur
- Vous devriez pouvoir créer un trajet

## Étape 6: Obtenir Votre URL Publique

Votre site a maintenant une URL publique que vous pouvez partager!

### URL Principale

Dans votre projet Vercel, en haut, vous voyez:
```
https://votre-projet.vercel.app
```

C'est l'URL que vous pouvez partager avec tout le monde!

### Domaine Personnalisé (Optionnel)

Si vous voulez un domaine comme `cabsee.com`:

1. Achetez un nom de domaine (sur Namecheap, GoDaddy, etc.)
2. Dans Vercel, allez dans **Settings** → **Domains**
3. Cliquez sur **Add**
4. Suivez les instructions pour connecter votre domaine

## Dépannage

### Problème 1: Les trajets ne s'affichent pas

**Solutions:**

1. Vérifiez que les variables d'environnement sont bien configurées:
   - Allez dans Settings → Environment Variables
   - Vérifiez que `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` existent
   - Vérifiez qu'elles sont appliquées à "Production"

2. Redéployez le site après avoir ajouté les variables

3. Vérifiez dans Supabase que les trajets existent:
   - Allez sur supabase.com → votre projet → Table Editor → rides
   - Vous devriez voir des trajets avec status = 'active'

### Problème 2: Erreur "Failed to fetch"

**Solutions:**

1. Vérifiez que l'URL Supabase est correcte (pas d'espace, pas de slash à la fin)
2. Vérifiez que la clé anon est complète (elle est très longue!)
3. Vérifiez que votre projet Supabase n'est pas en pause (allez sur le dashboard)

### Problème 3: Le site affiche une page blanche

**Solutions:**

1. Allez dans l'onglet **Deployments** → cliquez sur le dernier déploiement
2. Cliquez sur **View Function Logs** ou **Runtime Logs**
3. Cherchez les messages d'erreur
4. Si vous voyez une erreur de build, vérifiez que le projet compile localement avec `npm run build`

### Problème 4: Les changements ne sont pas visibles

**Solutions:**

1. Videz le cache de votre navigateur (Ctrl+Shift+R ou Cmd+Shift+R)
2. Essayez en navigation privée
3. Vérifiez que le déploiement est bien terminé (statut "Ready")
4. Attendez 1-2 minutes, Vercel propage les changements

## Maintenance et Mises à Jour

### Comment Mettre à Jour le Site?

Chaque fois que vous modifiez votre code sur GitHub:

1. Commitez et poussez vos changements sur GitHub
2. Vercel détecte automatiquement les changements
3. Un nouveau déploiement démarre automatiquement
4. En 1-2 minutes, votre site est mis à jour!

### Comment Voir l'Historique des Déploiements?

1. Allez dans l'onglet **Deployments**
2. Vous voyez tous vos déploiements avec:
   - La date et l'heure
   - Le commit GitHub associé
   - Le statut (Ready, Error, etc.)
   - Un bouton pour visiter cette version

### Comment Revenir à une Version Précédente?

Si un déploiement casse quelque chose:

1. Allez dans **Deployments**
2. Trouvez un déploiement qui fonctionnait
3. Cliquez sur **...** → **Promote to Production**
4. Votre site revient instantanément à cette version!

## Limites du Plan Gratuit Vercel

Le plan gratuit offre:
- ✅ Bande passante illimitée
- ✅ 100 GB/mois de build time
- ✅ Déploiements illimités
- ✅ HTTPS automatique
- ✅ Domaines personnalisés
- ✅ Intégration GitHub automatique

C'est largement suffisant pour commencer et même pour avoir des milliers d'utilisateurs!

## Bonnes Pratiques

### 1. Testez Toujours en Local

Avant de pousser sur GitHub:
```bash
npm run build
npm run preview
```

Si ça fonctionne localement, ça fonctionnera sur Vercel!

### 2. Utilisez les Branches Preview

Pour tester des fonctionnalités:
1. Créez une branche sur GitHub
2. Poussez vos changements sur cette branche
3. Vercel crée automatiquement une URL de preview
4. Testez sur cette URL avant de merger dans main

### 3. Surveillez les Logs

Si quelque chose ne fonctionne pas:
1. Allez dans Deployments → dernier déploiement
2. Regardez les logs (Build Logs, Function Logs)
3. Cherchez les messages d'erreur en rouge

### 4. Configurez les Variables Correctement

- ❌ Ne commitez JAMAIS les clés API sur GitHub
- ✅ Utilisez toujours les Environment Variables de Vercel
- ✅ Appliquez les variables à tous les environnements

## Questions Fréquentes

### Q1: Combien coûte Vercel?
Le plan gratuit est suffisant pour la plupart des projets. Les plans payants commencent à 20$/mois si vous avez besoin de plus de ressources.

### Q2: Mon URL est trop longue, puis-je la changer?
Oui! Dans Settings → General → Project Name, vous pouvez renommer votre projet. L'URL deviendra `nouveau-nom.vercel.app`.

### Q3: Puis-je avoir plusieurs versions en ligne?
Oui! Chaque commit sur une branche GitHub crée une URL de preview unique. Vous pouvez avoir autant de previews que vous voulez.

### Q4: Comment voir les visiteurs de mon site?
Dans l'onglet **Analytics** (si activé), vous pouvez voir les statistiques de visites.

### Q5: Le site est-il sécurisé?
Oui! Vercel fournit automatiquement:
- HTTPS (certificat SSL gratuit)
- Protection DDoS
- Firewall
- Headers de sécurité

## Prochaines Étapes

Maintenant que votre site est en ligne:

1. ✅ Testez toutes les fonctionnalités
2. ✅ Partagez l'URL avec vos premiers utilisateurs
3. ✅ Collectez les retours
4. ✅ Améliorez progressivement

## Support

Si vous rencontrez des problèmes:
1. Consultez la documentation Vercel: https://vercel.com/docs
2. Vérifiez les logs de déploiement dans l'onglet Deployments
3. Contactez le support Vercel (bouton Help en bas à droite)

---

**Félicitations!** 🎉 Votre application Cabsee est maintenant en ligne et fonctionnelle!

Votre URL: `https://votre-projet.vercel.app`
