# AI : AIME ONE — ME : UNION — contrat de connexion

> **Statut : préparé, non activé.** L’intégration n’existe pas encore : aucun
> échange de données n’a lieu entre UNION et AIME ONE. Ce document décrit le
> contrat à respecter le jour où la connexion sera ouverte.

---

## 1. Deux studios, une seule personne

| | AI — AIME ONE | ME — UNION |
| --- | --- | --- |
| Rôle | Studio universel : moteur, instruments, collections | Atelier : espaces, projets, univers |
| Instruments | moteur + effets | configuration d’instruments par univers |
| Propriétaire | équipe moteur | chaque espace |

**UNION ne crée pas de second Studio.** L’utilisateur possesse un compte UNION ;
son identité (`identities`) est la clef de correspondance. Le bouton « + » de
l’atelier professionnel est le point d’entrée prévu pour essayer un instrument
AIME ONE **dans le contexte du projet actif** (espace, univers, échéances).

## 2. Contrat de connexion (proposé)

```jsonc
{
  "version": "0.1",
  "issuer": "union",
  "audience": "aime-one",
  "subject": "<identities.id>",
  "context": {
    "workspace_id": 123,        // espace actif
    "universe": "portefeuille", // univers de l’espace
    "project_id": 456,          // projet actif (optionnel)
    "scopes": ["instrument:try", "instrument:read"]
  },
  "expires_in": 900             // jeton court, 15 minutes
}
```

- **Échange de jeton** : UNION délègue via le flux OAuth 2.0 (authorization code + PKCE).
  AIME ONE renvoie un jeton d’accès court portant `subject` et `context`.
- **Audience** : `aime-one` ; **émetteur** : `union`. Pas de jeton partagé entre
  applications.
- **Portée** : `instrument:try` (essai), `instrument:read` (lecture de l’instrument).
  Aucune portée d’écriture sur les données d.UNION.
- **Confidentialité** : le contexte transmis est **minimal** — jamais de données
  d’invités, d’allergies, de contrats ni de montants.
- **Révocation** : une révocation de session invalide immédiatement les jetons
  émis ; l’espace peut refuser toute délégation.

## 3. Ce que l’utilisateur doit voir

- Le bouton « + » est visible depuis n’importe quel espace.
- Le panneau indique clairement : *intégration en préparation — non activée*.
- Aucun instrument AIME ONE n’est simulé : pas de faux résultat, pas de double
  Studio dans UNION.

## 4. Conditions d’activation

1. Le contrat JSON ci-dessus est figé et versionné.
2. Les ports d’accès AIME ONE sont testés de bout en bout (authentification,
   révocation, expiration, cloisonnement par espace).
3. Les tests d’intégration sont verts dans la CI avant toute mise en production.
4. La politique de confidentialité de l’application mentionne l’échange de jetons
   et les données concernées.

Tant que ces quatre conditions ne sont pas réunies, l’interface indique
« intégration en préparation » — et rien n’est prétendu comme fonctionnel.
