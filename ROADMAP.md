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
- [ ] Parcours 3 : tendances de marché sur l'accueil (en pause, recadrage collection)
- [x] Recadrage 2026-12-18 : le cœur est la collection par compétition + mini-jeux (document de Matteo dans design/Copie_de_Cards_collector.pdf)
- [x] Albums par compétition : page Albums, album Ligue des champions (36 clubs, 432 cartes, effectifs principaux à enrichir), packs de 5 cartes, paliers de rareté par doublons, progression par album et par club
- [x] Comptes utilisateurs (inscription / connexion, stockage local au POC)
- [x] MongoDB Atlas branché en production (MONGODB_URI dans Vercel, utilisateur dédié cardcollector-app)
- [x] Comptes, commandes, collections et enchères migrés dans MongoDB (auth serveur, sessions, offres persistantes)
- [x] Déployé en ligne sur Vercel
- [x] Passerelle automatique GitHub → Vercel : chaque push sur `main` déploie en production

## V1
- [x] Mini-jeu « Qui suis-je ? » : 5 manches, indices progressifs, packs bonus dès 300 points, meilleur score en base
- [ ] Albums Ligue Europa, Ligue Conférence, championnats, Euro, Coupe du Monde
- [x] Classement des collectionneurs : points par carte, bonus de palier, album complété, meilleur score de jeu
- [x] Mini-jeu Morpion foot : grille club × nationalité contre l'ordinateur, pack bonus en cas de victoire
- [x] Mini-jeu 4 indices 1 joueur : club, nationalité, poste, fait marquant, packs bonus dès 300 points
- [x] Quiz éclair solo : 10 questions chronométrées, bonus de rapidité, packs bonus dès 600 points
- [x] Duels quiz asynchrones entre collectionneurs : mêmes 5 questions, pack bonus au vainqueur, historique
- [ ] Pièces gagnées en jeu pour acheter des packs
- [ ] Recherche et filtres avancés
- [ ] Profil collectionneur et valeur de collection
- [ ] PWA installable

## Plus tard
- [ ] Paiement réel
- [ ] Temps réel pour les enchères
- [ ] E-mails transactionnels
- [ ] Team, Échange, Duel
- [ ] Application native
