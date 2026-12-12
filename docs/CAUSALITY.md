# Causalité — relations et représentations autorisées

## Principe

Une donnée n’est jamais dupliquée : elle est **dérivée** à la lecture par les
représentations autorisées. Une modification d’une donnée se répercute donc
automatiquement sur les vues qui en dépendent, sans synchronisation manuelle.

```
Identité (weddings)
   ├─(derived)→ Couverture du mini-site (date · lieu · ville)
   ├─(derived)→ Section RSVP (date limite, texte de réponse)
   ├─(derived)→ Pied de page du mini-site
   ├─(derived)→ Modèles de communication (save the date, invitation, relance…)
   └─(derived)→ Compte à rebours du tableau de bord

Participants (guests)
   ├─(explicit)→ Réponse RSVP (jeton personnel, une ligne modifiée à la fois)
   ├─(aggregated)→ Taux de réponse, personnes confirmées
   ├─(aggregated)→ Menus des convives (repas, allergies)
   ├─(aggregated)→ Convives sans table
   └─(explicit)→ Plan de table (table_id)

Programme (schedule_items) ─(derived)→ Section Programme du mini-site
Budget (budget_items)      ─(aggregated)→ Totaux et progressions du tableau de bord
Tâches (tasks)            ─(derived)→ Échéances et progression
Médias (media)            ─(explicit)→ Couverture et galerie
Publication (published)   ─(explicit)→ Visibilité du mini-site
```

## Règle de dérivation

`deriveSectionContent(wedding, sectionKey, content)` (dans `src/lib/universe.ts`) :

1. **Copie** du contenu saisi ;
2. **Complétion** des champs vides par la valeur dérivée de l’identité ;
3. **Priorité du couple** : un champ rempli manuellement n’est jamais écrasé.

Exemple : le couple change la date du mariage → la couverture, le pied de page, le
texte de la section RSVP et les six modèles de communication sont mis à jour
automatiquement. Il n’y a rien à resynchroniser.

## Matrice des représentations autorisées

| Source | Représentation autorisée | Mode | Qui peut la lire |
| --- | --- | --- | --- |
| Identité | Mini-site (couverture, pied de page, contact) | derived | public si publié, sinon les mariés |
| Identité | Communication (6 modèles) | derived | les mariés |
| Identité | Tableau de bord (compte à rebours) | derived | les mariés |
| RSVP | Statistiques agrégées du mini-site | aggregated | public (chiffres seuls) |
| RSVP | Tableau de bord, menus, plan de table | aggregated | les mariés |
| RSVP | Fiche participant | explicit | le participant concerné (jeton), les mariés |
| Programme | Section Programme | derived | public si publié |
| Budget | Tableau de bord | aggregated | les mariés |
| Tâches | Tableau de bord | derived | les mariés |
| Médias | Couverture / galerie | explicit | public si publié, sinon les mariés |
| Messages | Livre d’or (studio) | explicit | les mariés (jamais public) |

## Règles de sécurité induites

- Le mini-site **publié** est public ; le **brouillon** renvoie 404 hors du couple.
- Les **statistiques** publiques ne contiennent ni nom, ni e-mail, ni allergie.
- Les **réponses** ne sont modifiables que via le jeton personnel de l’invité.
- Le nombre de personnes est **plafonné** par l’invitation.
- Les **médias** d’un brouillon sont réservés au couple.

Ces règles sont vérifiées par `scripts/test-aime-one.mjs` (section « Causalité »
et section « Sécurité »).
