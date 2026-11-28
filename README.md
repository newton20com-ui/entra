# ENTRA — V0.2
Billetterie Next.js + Neon. Première tranche : découverte, comptes organisateurs, publication, réservations gratuites, QR, contrôle des entrées et lien embarqué. Aucun paiement réel.

## Démarrage
Node 22+. Copier .env.example vers .env.local, renseigner les secrets depuis Neon (connexion au projet entra, branche development). Générer NEON_AUTH_COOKIE_SECRET via openssl rand -base64 32.
npm install
npm run dev

Le schéma ticketing est déjà créé sur Neon pour le projet de développement. Ne pas utiliser les identifiants administrateur en production : créer un rôle applicatif restreint. Configurer les origines Neon Auth et SMTP avant production.
Les billets sont affichés après réservation; conserver le lien/QR. Livraison email, récupération des billets, remboursement, paiement, équipe, scanner caméra, stockage d'affiches et limitation de débit restent à développer. Pas de vente réelle avant tests de charge et audit de sécurité. Le widget utilise un iframe, et l'achat peut ouvrir une nouvelle page selon le site hôte.
