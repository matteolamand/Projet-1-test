# Décisions techniques

## 2026-12-18 Stack applicative
- **Choix :** Next.js + TypeScript, application web responsive unique.
- **Pourquoi :** cadre courant et bien documenté, pages et logique serveur au même endroit, déploiement naturel sur Vercel.
- **Alternative écartée :** front et back séparés, plus lourds à maintenir seul après le cours.

## 2026-12-18 Styles et thème
- **Choix :** Tailwind CSS et un fichier de thème unique reprenant les design tokens de la maquette Ether Pitch (fond sombre `#121414`, primaire `#00D1A0`, Lexend / Manrope / Space Grotesk).
- **Pourquoi :** reproduire la maquette de façon cohérente, sans valeurs en dur écran par écran.
- **Alternative écartée :** CSS ad hoc par écran.

## 2026-12-18 Base de données
- **Choix :** MongoDB Atlas.
- **Pourquoi :** cluster déjà disponible chez le propriétaire ; format souple adapté à un catalogue de cartes évolutif.
- **Alternative écartée :** PostgreSQL, qui exigerait de brancher un nouveau service.

## 2026-12-18 Authentification
- **Choix :** e-mail + mot de passe haché, gérés par l'application.
- **Pourquoi :** la collection est personnelle ; aucun compte externe supplémentaire pour le POC.
- **Alternative écartée :** service externe type Clerk pour le POC.

## 2026-12-18 Périmètre POC
- **Choix :** achats et enchères simulés, interface en français, un seul rôle collectionneur, catalogue de départ intégré.
- **Pourquoi :** prouver le parcours principal de bout en bout avant paiement réel, temps réel ou IA.
- **Alternative écartée :** brancher paiement/crypto dès le jour 1.

## 2026-12-18 Hébergement et code
- **Choix :** GitHub pour le code, Vercel pour la mise en ligne à chaque push.
- **Pourquoi :** déjà connectés et vérifiés.
- **Alternative écartée :** hébergement manuel.
