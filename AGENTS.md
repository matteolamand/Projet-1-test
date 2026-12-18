# Consignes pour les agents

## Projet
Lire `SPEC.md` (ce qu'est l'app) et `ROADMAP.md` (où on en est) avant toute tâche.
Le protocole de démarrage est dans le message KICKOFF du propriétaire : suivre les étapes dans l'ordre, s'arrêter aux STOP et attendre sa validation.

## Stack
- Next.js + TypeScript (App Router), application web responsive
- Tailwind CSS, thème unique dans `src/app/globals.css`
- MongoDB Atlas (utilisateurs, cartes, enchères, commandes)
- Authentification e-mail + mot de passe haché
- GitHub pour le code, Vercel pour le déploiement

## Commandes
- Installer : `npm install`
- Lancer en local : `npm run dev`
- Tester / vérifier : `npm run build` et `npm run lint`

## Règles
- La maquette dans `design/` est la référence visuelle, pas du code à copier.
- Toutes les couleurs, polices et espacements viennent du fichier de thème : jamais de valeur en dur.
- Responsive obligatoire : mobile et desktop, pas d'interaction réservée au survol.
- Aucun secret dans Git : tout passe par `.env`, documenté dans `.env.example`.
- Une fonctionnalité = un commit clair, poussé sur GitHub.
- Toute nouvelle fonctionnalité met à jour `SPEC.md` et `ROADMAP.md`.
- Expliquer simplement chaque choix technique : le propriétaire du projet apprend.
- Poser les questions par petits groupes (3 maximum) et lister explicitement les décisions prises par défaut.
