# Lot compte et création — non déployé
- Appliquer db/migrations/002_event_poster_category.sql sur une branche Neon de test avant de tester les parcours. Ne pas appliquer en production avant validation.
- Compte : inscription par mot de passe, accès /account, retour à /auth alors connecté => /account, fermeture/réouverture PWA, expiration, déconnexion, retour /organizer/new après authentification.
- Événement : choisir une affiche depuis la galerie, compression JPEG, retrait, catégorie sport/match, champs date et heure, erreur sans perte de saisie, publication avec/sans image, accès public à l'affiche, catalogue.
- Aucune preuve de propriété par adresse email non vérifiée : ne pas relier les anciennes réservations anonymes à un compte.
- Images limitées à 350 Ko et stockées dans une table dédiée pour ce premier lot; évoluer vers object storage avant croissance importante.
- Vercel: internal-* ne déclenche pas les déploiements. main reste inchangée. Réactiver les previews si nécessaire après validation.
- Les billets payants et l'association sécurisée des billets achetés en invité sont hors de ce lot.

- Interface applicative : aucun footer marketing sur les pages; barre mobile fixe, contenu non masqué par celle-ci, en-tête compact et respect des zones sûres en PWA; vérifier aussi le module embarqué sans navigation.
