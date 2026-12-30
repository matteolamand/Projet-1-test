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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
