# CardCollector

## En une phrase
Cards Collector est un jeu de collection de cartes de football : un album par compétition (Ligue des champions, Ligue Europa, Ligue Conférence, championnats, Euro, Coupe du Monde, CAN, Copa América, stades, héros/légendes, Ballon d'Or), une carte par joueur participant, avec stats et carrière. Le but : compléter les albums à 100 %, faire monter la rareté des cartes grâce aux doublons : design de base identique pour toutes, couleur qui évolue — Niveau 1 Recrue (1 exemplaire), 2 Titulaire (3), 3 Star (6), 4 Élite (10), 5 Légende (20), 6 GOAT (35), monter dans un classement et affronter d'autres joueurs en quiz et mini-jeux. Les cartes s'obtiennent en ouvrant des packs et en gagnant des mini-jeux. La marketplace et les enchères construites au POC sont retirées de l'accueil et de la navigation (décision Matteo 2026-12-18 : pas d'enchères sous cette forme, pas de prix en euros), code conservé en pause. La monnaie du jeu est le Coin 🪙 : 500 offerts à l'inscription, gagnés aux mini-jeux et duels, dépensés en packs à la boutique (200 Coins le pack Ligue des champions). L'achat de Coins en argent réel passe par Stripe Checkout (offres 1 000 Coins 4,99 € / 2 500 9,99 € / 6 000 19,99 € / 15 000 39,99 €), d'abord en MODE TEST : aucun vrai euro tant que Matteo n'a pas donné un feu vert séparé pour la bascule en réel, après décision sur les CGV, le remboursement et l'âge minimum. Les Coins achetés ne sont crédités que par le webhook Stripe signé, une seule fois par paiement.

Slogan de la maquette : « Collect. Analyse. Domine. »

## Identité visuelle (2026-12-18, inspirations Pinterest de Matteo)
Thème site noir et doré premium. Cartes par échelon : Recrue moderne géométrique, Titulaire renforcée, Star étoilée à ornements dorés, Icône premium avec signature stylisée, Légende à paillettes, GOAT holographique animé. Pack noir/doré à reflet holographique, la carte sort du sachet en glissant. Photos joueurs : TheSportsDB (images détourées, choix de Matteo), URLs en cache, silhouette en secours ; photos d'action TheSportsDB en fond des cartes (399/432, assombries/floutées, intensité selon niveau, détouré en premier plan) ; droits des photos tierces à vérifier avant lancement commercial. Logo centralisé dans `src/components/Logo.tsx`, à remplacer par le nouveau logo de Matteo. Accueil dashboard noir/doré inspiré d'un visuel de Matteo (2026-12-20) : sidebar d'icônes desktop, navigation basse mobile, carte héros album, colonne statistiques/duels, tuiles mini-jeux, dernière activité réelle. Refonte cartes/pack (2026-12-20, références renvoyées par Matteo) : base Recrue plein cadre façon Saliba/Nuno/PSG (cadre géométrique couleurs du club pour les 36 clubs, numéro latéral = numéro de carte, drapeau si nationalité connue, badge poste, nom en capitales), montée en rareté ornements dorés/étoiles/signature puis cadre doré ornemental paillettes stats réelles bandeau Premium Collection, GOAT holographique ; pack noir/doré diagonale holographique logo CC doré, ouverture déchirure + lumière dorée + carte qui sort du pack + flip ; surbrillance dorée des blocs interactifs au survol/toucher/clavier (cc-bloc/cc-bouton). Dos des cartes possédées retournable au clic dans l'album : identité, carrière, matchs/buts par ancien club et fait marquant quand les données réelles existent (TheSportsDB en cache, couverture partielle annoncée dans `src/lib/infos-joueurs.ts`), jamais de chiffres inventés.

## Utilisateurs
- Collectionneur : parcourt le catalogue, enchérît, achète (simulation au POC) et gère sa collection personnelle.

## Parcours principaux
### 1. Découvrir et acheter une carte
1. Arriver sur l'accueil : carte vedette, drops du jour, tendances.
2. Parcourir la marketplace et filtrer par rareté.
3. Ouvrir le détail d'une carte : statistiques, série, prix, provenance.
4. Acheter, puis finaliser dans le Vault / Checkout.
5. Retrouver la carte dans sa collection.
**C'est réussi quand :** un utilisateur connecté peut acheter une carte de bout en bout et la voir dans sa collection.

### 2. Enchérir
1. Repérer une enchère en cours et son temps restant.
2. Placer une offre supérieure à l'offre actuelle.
3. Voir immédiatement si l'on est le meilleur enchérisseur.
**C'est réussi quand :** l'offre est enregistrée en base et l'état de l'enchère est à jour.

### 3. Analyser le marché
1. Consulter les tendances et variations de prix.
2. Lire les rapports / analyses mis en avant.
**C'est réussi quand :** l'accueil affiche des indicateurs de marché cohérents avec le catalogue.

## Écrans
| Écran | Maquette | Rôle |
|---|---|---|
| Inscription | design/stitch_shopping_cart/sign_up_cardcollector_french_quick_access | Créer un compte |
| Connexion | design/stitch_shopping_cart/login_cardcollector_animated_jersey_carousel_4 | Se connecter |
| Accueil | design/stitch_shopping_cart/home_cardcollector_players_2 | Carte vedette, drops, tendances |
| Marketplace | design/stitch_shopping_cart/marketplace_cardcollector_players | Catalogue filtrable cartes et packs |
| Détail carte | design/stitch_shopping_cart/card_detail_neymar_jr. | Statistiques, prix, provenance, achat/enchère |
| Vault / Checkout | design/stitch_shopping_cart/vault_cardcollector_players | Récapitulatif et confirmation |

## Données
### Utilisateur
- nom, e-mail (unique), mot de passe haché, date de création
- liens : collection, enchères, commandes

### Carte
- joueur, club, poste, rareté, note globale, statistiques, numéro de série, prix, variation, image/visuel, statut
- liens : propriétaire éventuel, enchères

### Pack
- nom, rareté, prix, contenu promis

### Enchère
- carte, utilisateur, montant, date ; l'enchère courante est la plus haute

### Commande
- utilisateur, cartes, sous-total, assurance, frais, total, statut, date

## Règles métier
- Interface en français.
- POC : achats et enchères simulés, aucun paiement réel, aucune cryptomonnaie réelle.
- Une carte achetée rejoint la collection de l'acheteur et n'est plus achetable.
- Une enchère doit dépasser l'offre actuelle.
- Aucun secret dans Git : `.env` local et variables Vercel uniquement.

## Hors périmètre (volontairement)
- Paiement réel, cryptomonnaie, temps réel, e-mails, envoi de fichiers, IA.
- Team, Échange et Duel (mentionnés dans la navigation de la maquette, sans écrans).
- Application native iOS/Android (PWA envisageable plus tard).

Niveaux nommés et pack offert (2026-12-20) : les niveaux s'appellent Recrue/Titulaire/Star/Icône/Légende/GOAT (seuils et bonus inchangés), le joueur devient plus vivant par niveau (stade flouté et zoom en Titulaire/Star, halo doré en Icône, débordement du cadre en Légende, inclinaison 3D souris/doigt en GOAT, désactivée si prefers-reduced-motion ou carte retournée). Pack offert toutes les 12 h façon Pokémon TCG Pocket : stock max 2, compte à rebours accueil/album/boutique, serveur Mongo fait foi (collection packs_offerts), premier pack immédiat à la migration ; ordre de consommation offerts → bonus jeux/duels → packs achetés en Coins.
Ouverture : sachet noir mat et doré déchiré en deux morceaux dentelés, lumière dorée, tap sur la carte pour retourner puis passer à la suivante. Cartes : joueur en action, aucun numéro d'album affiché.

Pack global et logo (2026-12-22) : pack noir mat/doré d'après le concept validé par Matteo, détails de Noël remplacés par des ornements gravés foot/cartes (coutures de ballon, cartes en éventail, lignes de terrain, étoiles), déchirure/tap/pack 12 h inchangés. Logo : 1re proposition de Matteo (carte noire mate, CC doré entrelacé) choisie par Athéna, emblème extrait de sa planche (data URI dans Logo.tsx) dans nav, pack, dos de carte et favicon ; remplaçable par PNG transparent/vectoriel. Cartes célébration : aperçu non lié /apercu-celebration, photo plein cadre dominante comparée à l'actuel sur 6 joueurs ; TheSportsDB gratuit ne renvoie pas de fanart de célébration (probe échantillon), types d'image étiquetés honnêtement, aucune photo Pinterest copiée, généralisation 432 non faite.

Corrections design (2026-12-22) : dos de carte retourné sans face en miroir (visibility à mi-rotation + backface-visibility) et entièrement en français (postes/nationalités traduits). Cartes : photo célébration/émotion en première page plein cadre dans album et ouverture, aucune superposition ; couverture 43 célébrations fanart choisies visuellement / 364 pleins cadres / 25 silhouettes sur 432 (TheSportsDB gratuit, cache photos-celebration-ldc.ts) ; vraies célébrations partout = source licenciée à choisir (ex. Getty éditorial ~145 €/mois, usage commercial à négocier). Pack : noir mat texturé et doré foil façon concept validé, logo CC choisi, bandes serties dentelées, déchirure et tap inchangés.

Corrections ouverture/pack/cartes (2026-12-22 soir, après test packs de Matteo) : ouverture façon Pokémon TCG Pocket — bande supérieure sertie nette qui glisse vers le haut (plus aucune déchirure dentelée ni pics noirs), lumière dorée, pile de cartes qui sort face visible, un tap/clic = carte suivante en glissement, aucun dos ni flip pendant l'ouverture (dos stats conservé dans l'album, tout français, aucun miroir). Pack épuré : noir mat profond, doré premium sobre, aucun ornement chargé, double CC intégré au sachet (imprimé/gaufré dans la matière via mix-blend, pas de logo apposé ni rectangle visible), typographie CARD COLLECTOR. Cartes : abandon du plein cadre célébration généralisé, retour au design de base façon Saliba/Nuno Mendes (cadre géométrique couleurs club, joueur détouré premier plan, fond d'action derrière 399/432, nom bandeau bas, badge poste français, drapeau, niveaux Recrue→GOAT, aucun numéro d'album, montée premium selon niveau). Photos : complément Wikimedia Commons (licences libres, validation page joueur + visuelle) pour 12 joueurs sans photo TheSportsDB (Rodri, Yıldız, António Silva, Yılmaz, Hatzidiakos, Ait El Hadj, Leandro Andrade, Zoubir, Kady, Arad, Kevin Rodríguez, Kevin Medina, + Pedri/Højbjerg en photo principale) ; couverture 419/432, 13 silhouettes restantes sans source libre validée (Stanković, Kušej, Helmersen, Durán, Zarutskiy, Michail, Goldar, Pileas, Anderson, Bassouamina, Glazer, Edmilson, Jajá), homonymes écartés (MMA Anderson Silva, Jajá Coelho, Edmílson retraité). Route temporaire /api/admin-cadeau retirée de la production.

## Grande tranche 2026-12-22 soir (feu vert Matteo)
Confettis d'ouverture noirs et dorés, blancs et dorés + halo si une carte ★ Icône est dans le pack (prefers-reduced-motion respecté). Cartes Icônes : 20 légendes (Zidane, Ronaldo Nazário, Ronaldinho, Pelé, Maradona, Cruyff, Platini, Henry, Beckham, Maldini, Buffon, Xavi, Iniesta, Pirlo, Kaká, Shevchenko, Raul, Van Basten, Gullit, Eto'o), design blanc/doré badge ICÔNE, communes à tous les albums, 1 pack sur 25 côté serveur, position aléatoire parmi les 5, album dédié, +250 points au classement par Icône différente. Niveau 4 des doublons renommé Élite. Cartes : filigrane initiales supprimé, fond d'action fortement flouté sans visage répété. Effectifs complets première équipe 2025-26 des 36 clubs (Wikipedia EN révision fin 2025, pas la liste UEFA A/B officielle) : album LDC 986 cartes (432 d'origine aux identifiants inchangés + 554 nouveaux, photos TheSportsDB validées 446/554 nouveaux, 865/986 au total, poste/nationalité 554/554 nouveaux). Album Coachs : 36 entraîneurs en poste fin 2025, photos 35/36, parcours au dos, 1 pack sur 10, +100 points. Album LDC : grille de cases par club (couleurs, progression) puis page par équipe avec navigation précédente/suivante et retour grille.

Corrections confettis/logo club (2026-12-23, feu vert Matteo) : confettis d'ouverture en fontaine vers le haut depuis le haut du pack puis retombée (noirs/dorés basique, blancs/dorés + halo si carte Icône, nouvelle salve vers le haut à l'apparition de l'Icône, prefers-reduced-motion respecté). Logo du club en grand fond de carte derrière le joueur à ~50 % de transparence : badges TheSportsDB strBadge récupérés et inspectés visuellement en planche, 36/36 clubs LDC + Santos/Manchester United/Milan AC (cache src/lib/logos-clubs.ts) ; Icônes = club de légende (20/20), Coachs = équipe actuelle (36/36, corrections Fred Grim→Ajax, Carcedo→Pafos FC, Gurbanov→Qarabağ). Droits des logos de clubs à vérifier avant lancement commercial.

Ouverture TCG Pocket + aperçu nouveau design (2026-12-23, feu vert Matteo, vidéo Pinterest analysée) : « Trace la ligne pour ouvrir », ligne dorée lumineuse à tracer au doigt/souris (tap en secours, clavier), haut du pack qui s'envole, rayons dorés, confettis fontaine vers le haut (noirs/dorés, blancs/dorés si Icône), pack qui descend, pile qui émerge, carte centrée inclinée sur fond dégradé couleur du club, chevrons latéraux, tap pivot 3D vers la suivante, étincelles, badge NEW ovale rose haut-gauche chevauchant le coin puis s'estompant si carte nouvelle (serveur : première obtention, champ nouveau), niveau pop bas-gauche, récap 5 cartes avec badges NEW. Carte Icône : arrive dos visible sur fond spécial, retournement lent au tap, confettis blancs/dorés + halo, inspection inclinaison doigt/souris avec reflet holographique, tap pour continuer. prefers-reduced-motion respecté. Démo sans pack consommé sur /apercu-celebration (Icône en dernière position). Nouveau design de carte en APERÇU seulement (pas généralisé), d'après références Matteo Nuno Mendes doré / Saliba doré : cadre géométrique couleurs club coins coupés panneaux anguleux, drapeau hexagone haut centre, numéro de maillot à gauche, logo club petit à droite, double image portrait thumb derrière + cutout devant, poste trapèze codes LB/CB/ST/RW/CAM, prénom + NOM. Échantillon : Nuno Mendes 25 LB, Saliba 2 CB, Haaland 9 ST, Mbappé 10 ST, Yamal 10 RW (numéros vérifiés, Mbappé/Yamal n°10 depuis 2025-26), Zidane 5 CAM Icône ; côte à côte avec design actuel. Généralisation 986 : numéros de maillot + codes de poste à récupérer pour tous, double image selon photos disponibles (121 silhouettes), à faire petit à petit après validation Matteo.

Aperçu fidèle Nuno/Saliba (2026-12-23, correction Matteo) : échantillon réduit aux deux références, portrait cutout très grand derrière + render action en pied devant, cadre anguleux métal doré, pays hexagone, numéro maillot gauche, logo club droite, poste trapèze sur nom ; aucune image référence copiée, généralisation en attente validation.

Nouveau design généralisé + mode focus + vitrine niveaux (2026-12-23, feu vert Matteo) : le design fidèle Nuno Mendes/Saliba devient la face de toutes les cartes (album LDC/Icônes/Coachs, ouverture, récap) via CarteNouveauDesign (CarteAlbum délègue) : cadre géométrique couleurs du club, portrait/photo d'action derrière + détouré devant quand les deux photos existent (une seule photo = devant seulement, pas de visage doublé), pays hexagone haut centre, numéro de maillot à gauche quand connu (cache src/lib/numeros-maillot.ts, couverture 979/986 LDC + 20/20 Icônes, aucun numéro inventé, fallback sans numéro pour les 7 restants), logo club petit à droite, poste en code trapèze au-dessus du nom, prénom + NOM. Niveaux : 1 Recrue doré/club, 2 Titulaire bleu + étoiles, 3 Star violet + signature stylisée (l'écriture vue sur Yamal, dès 6 exemplaires), 4 Élite noir/or + halo, 5 Légende or + paillettes/trophée/stats connues, 6 GOAT holographique + inclinaison 3D. Mode focus album : premier tap sur une carte possédée = plein écran fond assombri, deuxième tap = retournement dos infos français sans miroir, tap dos = retour face, croix haut-droite + bouton retour + Échap + tap fond pour fermer. Vitrine niveaux 1→6 sur Lamine Yamal dans /apercu-celebration avec seuils et explication signature.

- Cartes : drapeau, numéro de maillot, logo club et poste dans des hexagones à 6 côtés bordure métallique selon le niveau (2026-12-24). Pack modélisé en 3D (épaisseur 32px, tranches, reflets, ombre), rotation droite-gauche au drag avec retour élastique avant l'ouverture ligne dorée ; flèches clavier, prefers-reduced-motion respecté.
- Cadre fidèle image Nuno Mendes (2026-12-24, correction Matteo) : suppression des hexagones séparés, le cadre porte les infos dans le même ordre — drapeau trapèze allongé haut centre intégré à la bordure, numéro grand blanc panneau latéral gauche, logo club panneau latéral droit, poste trapèze bas au-dessus du nom, bandeau bas et panneaux couleurs du club, diagonales géométriques, contour métal du niveau (doré référence). Généralisé album/ouverture/récap/focus/vitrine/Icônes/Coachs via le même composant.
Refonte cadre fidèle + tons clubs (2026-12-24) : le cadre de carte est refait de A à Z d'après les références Nuno Mendes/Saliba de Matteo (photos différentes acceptées) — panneaux latéraux segmentés aux tons réels de chaque club (palette cadre/cadre2 dans src/lib/couleurs-clubs.ts, 36 clubs : PSG bleu marine, Arsenal rouge vif + marine, Bayern cramoisi, Liverpool bordeaux…), diagonales métal multiples aux coins, fines rayures verticales, drapeau plein cadre en trapèze haut, numéro gauche, logo droite, poste trapèze au-dessus du nom, bordure métal selon niveau sans écraser la couleur du club.

Doré partout (2026-12-24, feu vert Matteo) : tout argenté des cartes remplacé par doré (bordure, diagonales, rayures panneaux, trapèzes, Niveau 1 Recrue, Saliba aperçu) ; autres niveaux inchangés bleu/violet/noir-or/or/holographique.

Design partout + paliers + pack foil (2026-12-24, feu vert Matteo) : design Nuno/Saliba identique sur toutes les cartes (même composant album/ouverture/récap/focus/vitrine/Icônes/Coachs), bordure dorée pailletée sur les côtés de toutes les cartes. Six paliers fortement différenciés, couleurs gardées : 1 Recrue bordure dorée pailletée, 2 Titulaire gemmes bleues aux coins + étoiles, 3 Star diamants violets incrustés sur les côtés + signature + reflet animé sur la bordure, 4 Élite diamants or + halo, 5 Légende paillettes denses + diamants + trophée/stats, 6 GOAT diamants holographiques + inclinaison ; vitrine Yamal légendée par effet. Pack refait en sachet foil façon booster réel (exemple Matteo) noir mat/doré : sertissages striés haut et bas, pastille « 5 cartes par pack », film brillant froissé avec reflets, bords dorés, plaque titre ovale dorée, logo CC intégré, épaisseur 3D 42px, rotation droite-gauche au drag avec retour élastique. Ouverture façon vidéo Pokémon : ligne dorée à tracer, étincelles noir/doré et rayons de lumière jaillissant en haut, confettis fontaine, badge NEW, Icône blanc/doré.
