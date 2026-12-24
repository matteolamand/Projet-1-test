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
- [x] Albums par compétition : page Albums, album Ligue des champions (36 clubs, 432 cartes, effectifs principaux à enrichir), packs de 5 cartes, progression par album et par club
- [x] Design des cartes (document de Matteo) : design de base identique, couleur qui évolue avec les doublons — Niveau 1 Recrue 1+, 2 Titulaire 3+, 3 Star 6+, 4 Icône 10+, 5 Légende 20+, 6 GOAT 35+ (palette noir/vert #2d4d31/crème #fadfb5/bleu #122e76/violet #4F1C51), bonus classement 0/20/50/100/250/500
- [x] Carte complète : cadre couleur du palier, panneau crème, bandeaux noir (numéro/palier) et vert foncé (nom/club/poste), grande zone photo (silhouette + initiales en attendant des photos licenciées, champ `photo` prêt à brancher), dos de carte logo CC
- [x] Ouverture de pack animée façon sachet Panini : déchirure, cartes une par une en grand avec retournement 3D, brillance selon palier, tout révéler, récap du pack
- [x] Comptes utilisateurs (inscription / connexion, stockage local au POC)
- [x] MongoDB Atlas branché en production (MONGODB_URI dans Vercel, utilisateur dédié cardcollector-app)
- [x] Comptes, commandes, collections et enchères migrés dans MongoDB (auth serveur, sessions, offres persistantes)
- [x] Déployé en ligne sur Vercel
- [x] Passerelle automatique GitHub → Vercel : chaque push sur `main` déploie en production

## V1
- [x] Mini-jeu « Qui suis-je ? » : 5 manches, indices progressifs, packs bonus dès 300 points, meilleur score en base
- [x] Thème site noir et doré premium (inspirations Pinterest de Matteo), cartes par échelon : Verte géométrique, Bleue renforcée, Violette étoilée ornements dorés, Noire signature, Dorée paillettes trophée, GOAT holographique ; pack noir/doré holographique façon Neymar, carte qui sort du sachet ; logo centralisé dans src/components/Logo.tsx en attendant le nouveau logo de Matteo
- [x] Dos des cartes retournable au clic (album, cartes possédées) : identité, carrière chronologique, matchs/buts par ancien club quand la source les fournit, fait marquant ; données TheSportsDB en cache dans src/lib/infos-joueurs.ts, couverture améliorée : identité 422/432, carrière 370/432, matchs/buts 247/432, fait marquant 139/432, taille 195/432 (avant : 305/276/185/43) ; pas de stats de saison (non fournies par la source gratuite), aucun chiffre inventé
- [x] Photos joueurs TheSportsDB (choix de Matteo après /comparaison-photos) branchées sur l'album LDC, URLs en cache dans src/lib/photos-ldc.ts, silhouette en secours, couverture 404/432 après audit des homonymes (avant : 349/432)
- [x] Vraies photos d'action en fond des cartes (2026-12-20) : strThumb TheSportsDB plein cadre assombri/flouté, joueur détouré en premier plan façon Saliba/Nuno Mendes, intensité croissante Recrue → GOAT, cache src/lib/photos-action-ldc.ts (variante /medium, lazy), couverture 399/432, fond stade en secours
- [ ] Albums Ligue Europa, Ligue Conférence, championnats, Euro, Coupe du Monde
- [x] Classement des collectionneurs : points par carte, bonus de palier, album complété, meilleur score de jeu
- [x] Mini-jeu Morpion foot : grille club × nationalité contre l'ordinateur, pack bonus en cas de victoire
- [x] Mini-jeu 4 indices 1 joueur : club, nationalité, poste, fait marquant, packs bonus dès 300 points
- [x] Quiz éclair solo : 10 questions chronométrées, bonus de rapidité, packs bonus dès 600 points
- [x] Duels quiz asynchrones entre collectionneurs : mêmes 5 questions, pack bonus au vainqueur, historique
- [x] Monnaie du jeu « Coins » 🪙 : 500 de bienvenue, gagnés aux mini-jeux (score/5 ou /10, morpion 60/30/10) et duels (80/30/20), historique en base
- [x] Boutique /boutique : pack Ligue des champions à 200 Coins (packs achetés sans péremption), offres de Coins Stripe (1 000/4,99 €, 2 500/9,99 €, 6 000/19,99 €, 15 000/39,99 €) en mode test, webhook signé idempotent
- [x] Refonte design cartes/pack/surbrillance (références Matteo 2026-12-20) : base plein cadre couleurs club 36/36, numéro latéral, drapeau/poste selon données, échelons premium or/paillettes/holographique, pack noir/doré diagonale holographique logo CC, ouverture déchirure + lumière dorée + carte qui sort + flip, surbrillance dorée des blocs au survol/toucher
- [x] Accueil dashboard façon jeu (inspiration Matteo 2026-12-20) : sidebar d'icônes desktop + navigation basse mobile app-wide, carte héros album LDC avec photo joueur et progression, colonne droite duels + statistiques (anneau de progression, Coins, packs, rang), mini-jeux en grandes tuiles, bandeau dernière activité réelle
- [x] Nouvel accueil tableau de bord collectionneur (solde, progression album, packs, duels, rang) ; enchères/marketplace retirés de l'accueil et de la navigation (code conservé, en pause)
- [ ] Recherche et filtres avancés
- [ ] Profil collectionneur et valeur de collection
- [ ] PWA installable

## Plus tard
- [ ] Bascule Stripe en argent réel : feu vert séparé de Matteo + CGV/remboursement/âge minimum à décider (mode test branché, clés test à poser dans Vercel)
- [ ] Temps réel pour les enchères
- [ ] E-mails transactionnels
- [ ] Team, Échange, Duel
- [ ] Application native

- [x] Niveaux nommés Recrue/Titulaire/Star/Icône/Légende/GOAT, joueurs plus vivants par niveau (stade flouté, halo, débordement, inclinaison 3D GOAT), pack offert toutes les 12 h stock max 2 avec compte à rebours (remplace les 10 packs gratuits/jour)
- [x] Déchirure réaliste du pack noir mat/doré, joueurs en action (lignes de vitesse, fantôme de mouvement), numéro d'album retiré des cartes, tap sur la carte pour passer à la suivante
- [x] Pack global noir mat/doré sans Noël (2026-12-22, concept validé par Matteo) : bandes serties, cadre doré chanfreiné, ornements gravés foot/cartes (coutures ballon, cartes en éventail, lignes terrain, étoiles), CC entrelacé ; logo choisi par Athéna parmi les 6 propositions de Matteo (1er : carte noire mate, CC doré entrelacé), emblème extrait de sa planche dans data URI dans Logo.tsx, intégré nav/pack/dos/favicon, remplaçable par un PNG transparent/vectoriel
- [x] Cartes célébration généralisées album + ouverture (2026-12-22, correction Matteo) : photo en première page plein cadre, aucune superposition détouré+fond, aucun numéro d'album ; probe TheSportsDB complète 432 cartes (lookupplayer : fanart présent pour 53, homonymes douteux écartés), 43 célébrations/émotions choisies visuellement parmi strFanart1-4, 364 autres pleins cadres strThumb (action/émotion/portrait selon joueur, type non prétendu), 25 silhouettes ; cache src/lib/photos-celebration-ldc.ts. Wikimedia Commons sondé (quasi rien d'utilisable en célébration signature), Pinterest = inspiration seulement, aucune photo protégée copiée. Pour de vraies célébrations partout : source licenciée type Getty Images (éditorial dès ~145 €/mois en abonnement annuel 10 téléchargements/mois selon prix publics relevés, API sur accord ; usage commercial du jeu à négocier) ou équivalent, droits à vérifier avant commercial
- [x] Corrections dos de carte + pack professionnel (2026-12-22) : flip 3D fiabilisé (visibility basculée à mi-rotation en plus de backface-visibility, plus aucune face en miroir sur Safari, album et ouverture), tout le texte carte/dos en français (table postes/nationalités src/lib/traductions.ts : Left Wing → Ailier gauche, The Netherlands → Pays-Bas…), pack d'ouverture retravaillé façon concept (noir mat texturé, doré foil, logo CC choisi grand et net, CARD COLLECTOR espacé, bandes serties dentelées, ombre au sol), déchirure/lumière/tap conservés
- [x] Corrections ouverture TCG Pocket + pack épuré CC intégré + retour cartes de base + photos 419/432 (2026-12-22 soir) : bande supérieure nette qui glisse (pics/dentelure supprimés), pile face visible, un tap = suivante, pack noir mat/doré sans ornements au double CC fondu dans la matière, cartes façon Saliba/Nuno (détouré + fond action + couleurs club), complément photos Wikimedia validé visuellement (+12 joueurs, 13 silhouettes restantes nommées dans SPEC), route temporaire admin-cadeau retirée
- [x] Grande tranche confettis/Icônes/effectifs/coachs/page par équipe (2026-12-22 soir, feu vert Matteo) : confettis noirs et dorés à l'ouverture, blancs et dorés + halo si carte Icône ; cartes ★ Icônes (20 légendes, blanc/doré, 1 pack sur 25, position aléatoire, album dédié, +250 pts classement) communes à tous les packs ; niveau 4 renommé Élite pour éviter la confusion ; filigrane lettres et image doublée supprimés des cartes (fond action fortement flouté) ; effectifs complets première équipe 2025-26 des 36 clubs : 432 → 986 cartes LDC (+554, identifiants d'origine stables, photos nouveaux 446/554, total photos 865/986), packs tirent dans l'effectif complet ; album 🧠 Coachs (36 entraîneurs, photos 35/36, 1 pack sur 10, +100 pts) ; album LDC en grille de cases par club puis page par équipe (effectif rangé, navigation précédente/suivante, retour grille)
- [x] Confettis fontaine vers le haut + logo du club en fond de carte (2026-12-23, feu vert Matteo) : confettis jaillissant du haut du pack vers le haut puis retombée (noirs/dorés, blancs/dorés + halo si Icône), logo du club en grand derrière le joueur à ~50 % de transparence (badges TheSportsDB inspectés visuellement 39/39 : 36 clubs LDC + Santos/Manchester United/Milan AC ; Icônes club de légende 20/20, Coachs équipe actuelle 36/36, cache src/lib/logos-clubs.ts)
- [x] Ouverture TCG Pocket + badge NEW + aperçu nouveau design (2026-12-23) : ligne dorée à tracer au doigt/souris (tap/clavier en secours), haut du pack qui s'envole, rayons, confettis fontaine, pile qui émerge, fond couleur du club par carte, chevrons, tap pivot 3D, étincelles, badge NEW haut-gauche si première obtention (serveur), niveau pop bas-gauche, Icône dos visible → retournement lent → inspection inclinaison holographique, récap 5 cartes ; démo sans pack consommé sur /apercu-celebration. Nouveau design carte en échantillon seulement (Nuno 25 LB doré, Saliba 2 CB doré, Haaland 9, Mbappé 10, Yamal 10, Zidane 5 Icône) : cadre géométrique club, drapeau hexagone, numéro maillot, logo droite, double image portrait+cutout, poste trapèze, prénom+NOM ; généralisation 986 en attente validation Matteo (numéros/postes à récupérer, 121 silhouettes)
- [x] Aperçu fidèle Nuno Mendes/Saliba (2026-12-23) : deux cartes en grand sur /apercu-celebration, portrait géant + action en pied (render TheSportsDB), cadre métal anguleux, pays/numéro/logo/poste/nom comme références ; généralisation petit à petit après validation Matteo
- [x] Nouveau design généralisé + mode focus + vitrine niveaux (2026-12-23, feu vert Matteo) : face fidèle Nuno/Saliba dans album LDC/Icônes/Coachs, ouverture et récap (cadre club, double image quand 2 photos, pays hexagone, numéro de maillot quand connu, logo droite, poste trapèze, prénom+NOM) ; niveaux visuels 1 Recrue doré, 2 Titulaire bleu/étoiles, 3 Star violet/signature, 4 Élite noir-or/halo, 5 Légende or/paillettes/trophée/stats, 6 GOAT holo/inclinaison ; mode focus album (tap = plein écran, 2e tap = dos infos, croix/retour/Échap) ; vitrine Yamal niveaux 1→6 sur /apercu-celebration

- [x] Hexagones 6 côtés (drapeau/numéro/club/poste) + pack 3D rotatif au drag, retour élastique (2026-12-24, feu vert Matteo)
- [x] Cadre fidèle image Nuno Mendes (2026-12-24) : drapeau trapèze haut, numéro panneau gauche, logo panneau droit, poste trapèze sur nom, couleurs club + diagonales + bordure métal ; hexagones séparés retirés, généralisé partout
- [x] Refonte cadre de A à Z fidèle références + tons réels des clubs (2026-12-24, feu vert Matteo) : panneaux latéraux segmentés (gauche ton principal, droite ton secondaire), diagonales métal multiples aux coins, fines rayures verticales en bas des panneaux, drapeau plein cadre dans le trapèze haut, badge niveau retiré de la face (métal = niveau), numéro 2 chiffres non rogné ; palette cadre/cadre2 pour les 36 clubs (PSG bleu marine, Arsenal rouge vif + panneaux marine, Bayern rouge cramoisi distinct du bordeaux Liverpool, Man City bleu ciel…), métal du niveau conservé sans écraser la couleur du club ; aperçu tons Haaland/Musiala ajouté sur /apercu-celebration, généralisé partout via le même composant. Photos inchangées (acceptées différentes par Matteo)
- [x] Doré partout (2026-12-24) : argenté des cartes remplacé par doré (Recrue, Saliba, cadre/diagonales/rayures/trapèzes), autres niveaux inchangés
- [x] Design partout + paliers différenciés + pack foil (2026-12-24, feu vert Matteo) : bordure dorée pailletée côtés sur toutes les cartes ; paliers 1→6 effets bordure progressifs (paillettes dorées, gemmes bleues, diamants violets + reflet animé, diamants or + halo, paillettes denses + trophée, diamants holographiques), vitrine Yamal légendée ; pack sachet foil noir mat/doré sertissages striés haut/bas, film brillant reflets, bords dorés, plaque titre, épaisseur 42px rotation drag ; ouverture étincelles/rayons noir-doré jaillissant en haut + confettis fontaine + NEW + Icône
