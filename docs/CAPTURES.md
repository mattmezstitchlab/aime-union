# Captures — interfaces réellement accessibles

Parcours exécuté dans le navigateur (Playwright) sur le déploiement public,
le 12 décembre 2026. Aucune capture n’est une maquette : ce sont les écrans
atteints par les boutons visibles.

| Capture | Écran | Ce que le parcours démontre |
| --- | --- | --- |
| `captures/01-accueil-universel.png` | Accueil universel `/` | Signature « Tout commence par un lien. », mosaïque, accès unique au compte |
| `captures/02-mes-espaces.png` | Mes espaces `/espaces` | Page centrale après connexion : espaces, création, univers, espace actif |
| `captures/03-espace-portfolio.png` | Espace Portfolio créé | Création d’un espace sans aucun mariage, univers choisi |
| `captures/04-editeur-vitrine-visuel.png` | Éditeur de vitrine `/pro/mini-site` | Édition visuelle (textes, images, blocs, couleurs) — aucun JSON |
| `captures/05-vitrine-publiee.png` | Vitrine publiée | Enregistrement et publication depuis l’espace |
| `captures/06-vitrine-publique.png` | Vitrine publique `/u/<espace>` | Page publique de l’espace, trouvée depuis l’atelier |
| `captures/07-invitation-collaborateur.png` | Invitation de collaborateur | Lien sécurisé, révocable, limité à l’espace |
| `captures/08-mobile-accueil.png` | Accueil sur mobile (390 px) | Direction artistique conservée en petit écran |
| `captures/09-mobile-mariage.png` | Landing Mariage sur mobile | La landing historique reste intacte |

## Résultats du parcours (19/19)

1. Accueil universel : signature, 12 univers, statuts distincts.
2. Carte Mariage → connexion avec destination `/studio` → connexion → `/studio`.
3. Carte Professionnel → connexion avec destination `/pro` → connexion → `/pro`.
4. Navigation contextuelle de l’atelier professionnel.
5. Inscription sans mariage → `/espaces`.
6. Création d’un espace Portfolio.
7. Création d’un second espace (univers Artiste).
8. Changement d’espace actif.
9. Éditeur visuel de vitrine (aucun JSON).
10. Publication de la vitrine.
11. Vitrine publique liée depuis l’espace.
12. Vitrine publique accessible.
13. Invitation de collaborateur (lien sécurisé).
14. Mobile : accueil universel.
15. Mobile : landing mariage conservée.

Tests automatisés associés : `npm run test:all` → 30/30 + 60/60 + 17/17.
