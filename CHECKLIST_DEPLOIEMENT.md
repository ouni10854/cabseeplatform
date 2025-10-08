# ✅ Checklist de Déploiement Cabsee

Coche chaque étape au fur et à mesure :

## 📦 Phase 1 : Préparation
- [ ] J'ai téléchargé le projet depuis Bolt.new (bouton Download/Export)
- [ ] J'ai extrait le fichier ZIP sur mon ordinateur
- [ ] J'ai vérifié que le dossier contient bien les fichiers (src, dist, package.json, etc.)

## 🚀 Phase 2 : Déploiement Vercel
- [ ] Je me suis connecté à mon compte Vercel
- [ ] Je suis allé sur vercel.com/new
- [ ] J'ai glissé-déposé le dossier du projet sur Vercel
- [ ] Le déploiement a commencé automatiquement
- [ ] Le déploiement est terminé avec succès (statut "Ready")

## 🔑 Phase 3 : Variables d'environnement
- [ ] Je suis allé dans Settings → Environment Variables sur Vercel
- [ ] J'ai ajouté VITE_SUPABASE_URL avec la bonne valeur
- [ ] J'ai ajouté VITE_SUPABASE_ANON_KEY avec la bonne valeur
- [ ] J'ai sélectionné Production, Preview, et Development
- [ ] J'ai cliqué sur Save
- [ ] Je suis allé dans Deployments → ... → Redeploy
- [ ] Le redéploiement est terminé

## 🌍 Phase 4 : Configuration du domaine sur Vercel
- [ ] Je suis allé dans Settings → Domains
- [ ] J'ai ajouté cabsee.com
- [ ] J'ai ajouté www.cabsee.com
- [ ] Vercel m'a donné les paramètres DNS (je les ai notés)

## 🔧 Phase 5 : Configuration DNS sur Hostinger
- [ ] Je me suis connecté à mon compte Hostinger
- [ ] Je suis allé dans Domaines → cabsee.com → DNS/Serveurs de noms
- [ ] J'ai ajouté l'enregistrement A : @ → 76.76.21.21
- [ ] J'ai ajouté l'enregistrement CNAME : www → cname.vercel-dns.com.
- [ ] J'ai supprimé tous les anciens enregistrements A ou CNAME pointant vers Hostinger
- [ ] J'ai sauvegardé les modifications

## ⏱️ Phase 6 : Attente et vérification
- [ ] J'ai attendu 10-30 minutes pour la propagation DNS
- [ ] J'ai vérifié la propagation sur dnschecker.org
- [ ] J'ai testé www.cabsee.com dans mon navigateur
- [ ] J'ai vidé le cache de mon navigateur (Ctrl+Shift+R)
- [ ] Le nouveau site Cabsee s'affiche correctement

## ✅ Phase 7 : Tests finaux
- [ ] La page d'accueil s'affiche correctement
- [ ] Je peux naviguer vers /rides
- [ ] Je peux naviguer vers /auth
- [ ] Je peux créer un compte
- [ ] Je peux me connecter
- [ ] Je peux créer un trajet (si connecté comme conducteur)
- [ ] Je peux rechercher des trajets
- [ ] Le site est en HTTPS (cadenas dans la barre d'adresse)

## 🎉 Déploiement terminé !
- [ ] J'ai testé le site avec des amis/collègues
- [ ] Tout fonctionne correctement
- [ ] Je peux commencer à utiliser Cabsee en production

---

## 📝 Notes importantes

### Hostinger
- **À garder** : Le domaine cabsee.com et la gestion DNS
- **À supprimer** : L'ancien site web (fichiers HTML/PHP), l'hébergement web si non utilisé

### Mises à jour futures
Pour mettre à jour le site après le premier déploiement :
1. Télécharge la nouvelle version depuis Bolt.new
2. Glisse-dépose sur Vercel (nouveau déploiement)
3. Ou connecte Bolt.new à un repo GitHub et connecte GitHub à Vercel pour des déploiements automatiques

### Support
Si tu rencontres un problème, consulte :
- `GUIDE_RAPIDE.md` pour un guide court
- `DEPLOYMENT_GUIDE.md` pour le guide détaillé avec résolution de problèmes

---

**Date de déploiement** : _______________
**URL du site** : https://www.cabsee.com
**URL Vercel** : _______________
