# Roadmap

## Reprendre le projet
- Lancer en local : `npm install` puis `npm run dev`
- Variables `.env` : voir `.env.example`
- Dire à l'agent : « Lis AGENTS.md, SPEC.md et ROADMAP.md, puis attaque la prochaine étape. »

## POC (jour 1)
- [x] Étape 0 : outils vérifiés (Node, Git, GitHub, Vercel, MongoDB Atlas)
- [x] Étape 1 : maquette Stitch récupérée dans `design/`
- [x] Étape 2 : application expliquée et validée (« c'est bien mon app »)
- [x] Étape 3 : stack validée (Next.js, TypeScript, Tailwind, MongoDB Atlas, Vercel)
- [x] Étape 4 : fondations et premier déploiement Vercel (https://cardcollector-theta.vercel.app)
- [x] Étape 4 (suite) : code poussé sur GitHub (matteolamand/Projet-1-test, branche main)
- [x] Parcours 1 : découvrir et acheter une carte de bout en bout (accueil, marketplace, détail, vault, collection)
- [x] Parcours 2 : enchérir (live auctions, compte à rebours, mes enchères, gain vers la collection)
- [ ] Parcours 3 : tendances de marché sur l'accueil
- [x] Comptes utilisateurs (inscription / connexion, stockage local au POC)
- [x] MongoDB Atlas branché en production (MONGODB_URI dans Vercel, utilisateur dédié cardcollector-app)
- [x] Comptes, commandes, collections et enchères migrés dans MongoDB (auth serveur, sessions, offres persistantes)
- [x] Déployé en ligne sur Vercel
- [x] Passerelle automatique GitHub → Vercel : chaque push sur `main` déploie en production

## V1
- [ ] Ouverture de packs
- [ ] Recherche et filtres avancés
- [ ] Profil collectionneur et valeur de collection
- [ ] PWA installable

## Plus tard
- [ ] Paiement réel
- [ ] Temps réel pour les enchères
- [ ] E-mails transactionnels
- [ ] Team, Échange, Duel
- [ ] Application native
