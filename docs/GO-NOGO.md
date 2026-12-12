# Rapport GO / NO GO — UNION 4.0

Décision par environnement. Les statuts ne sont modulés que sur des fonctions
**réellement testées** : aucune fonctionnalité n’est annoncée opérationnelle
sans test exécuté.

---

## 1. Démonstration publique — **GO**

Objectif : montrer les douze univers, leurs interfaces et le rendu éditorial sans
exposer de données personnelles ni créer de comptes réels.

| Élément | Statut | Preuve |
| --- | --- | --- |
| Accueil universel, 12 univers, 12 visuels | ✅ opérationnel | recette navigateur 23/23 |
| Pages d’exploration d’univers (`/univers/:id`) | ✅ opérationnel | recette 23/23 |
| Landing Mariage | ✅ opérationnel | non-régression vérifiée |
| Mini-site public (données de démonstration fictives) | ✅ opérationnel | bandeau « mode démonstration » |
| Atelier professionnel, éditeur de vitrine visuel | ✅ opérationnel | recette 23/23 (création → édition → publication → vitrine publique) |
| Inscription / connexion réelles | ⛔ **désactivées** | avis affiché quand l’API n’est pas configurée |
| RSVP, messages, espaces, permissions | ⛔ **non connectés** | dépendent de la base |

Conditions : aucune donnée réelle, aucune inscription réelle, services externes
désactivés.

## 2. Préproduction — **GO sous conditions**

Objectif : éprouver l’application complète sur une base dédiée.

| Élément | Statut | Preuve |
| --- | --- | --- |
| Authentification (e-mail, mot de passe, Google natif) | ✅ testé | `verify:security` §1 |
| Invitations (espace, prestataire, conjoint) | ✅ testé | `verify:security` §2 · recette §13 |
| Permissions par espace | ✅ testé | `verify:security` §3 · recette §12 |
| Isolation comptes / espaces / organisations | ✅ testé | `verify:security` §4–5 |
| Brouillons protégés | ✅ testé | `verify:security` §4 |
| Publications : visibilité par défaut privée/espace | ✅ testé | `verify:security` §6 |
| Médias : brouillon réservé au couple | ✅ testé | `verify:security` §7 |
| Sauvegarde / restauration | ✅ exécutable | `verify:security` §8 |
| Secrets & variables | ✅ contrôlés | `check:release` · `verify:security` §9 |
| **RLS activée sur la base** | ⚠️ **à faire** | constat préproduction : les migrations doivent être appliquées sur la base de préproduction (`0001` → `0005`) et la vérification « la clé publique ne lit rien » doit passer |
| E-mail transactionnel (SMTP) | ⚠️ **à configurer** | sans SMTP, confirmations et récupérations ne sont pas délivrées — UNION le signale au lieu de le simuler |
| Passerelle de paiement / billetterie / dons | ⛔ **désactivée** | aucun module de paiement, ticket ou don n’est présent ni activé |

Conditions bloquantes avant préproduction publique :

1. appliquer les migrations et activer la RLS ;
2. définir `SUPABASE_SERVICE_ROLE_KEY` comme secret serveur ;
3. configurer le SMTP (ou acter que l’e-mail reste non connecté).

## 3. Production commerciale — **NO GO à ce stade**

Aucune des conditions suivantes n’est remplie ; elles constituent le plan de sortie
de NO GO.

| Prérequis | État |
| --- | --- |
| Base de production Supabase dédiée, migrations appliquées, RLS active et vérifiée | ⛔ |
| Secrets serveur (clé service role) configurés et jamais exposés | ⛔ |
| E-mail transactionnel + confirmations + récupération | ⛔ |
| Hébergement indépendant (Cloudflare Pages ou équivalent) + domaine propre | ⛔ |
| Sauvegardes quotidiennes chiffrées + procédure de restauration testée | ⛔ |
| Connexion AIME ONE testée de bout en bout | ⛔ (contrat préparé, non testé) |
| Univers au-delà de Mariage / Professionnel / Portfolio | ⛔ (configuration livrée, instruments non validés) |
| Prestations de paiement, billetterie ou dons | ⛔ (hors périmètre, non activées) |

Les univers **Artiste, Association, Culture, Territoire, Entreprise, Tourisme,
Événement, Personnel, Personnalisé** restent **« en préparation »** : leur
configuration d’atelier, leur modèle de vitrine et leurs collections sont livrés,
mais leurs instruments propres n’ont pas été validés fonction par fonction.

---

## 4. Récapitulatif des tests exécutés

| Suite | Résultat |
| --- | --- |
| AIME ONE (architecture, causalité, manifeste) | 30/30 |
| Recette fonctionnelle & sécurité | 66/66 |
| Cloudflare Pages Functions (9 routes) | 17/17 |
| Vérification de sécurité détaillée | 26/27 (+ 1 constat préproduction) |
| Contrôles de release (dépôt, build, hébergement, secrets) | 24/24 |
| Recette navigateur (12 univers, desktop/tablette/mobile) | 23/23 |
| **Total** | **186/188** — 1 constat préproduction (RLS), 1 avertissement hors périmètre |

## 5. Fonctions opérationnelles / expérimentales / non connectées

| Catégorie | Éléments |
| --- | --- |
| **Opérationnel** | Authentification, espaces multiples, activités, organisations, relations & acceptations, permissions par espace, vitrines universelles éditables, RSVP sécurisé, plan de table, programme, budget, tâches, conducteur Jour J, communication, messages, migrations & RLS, sauvegarde/restauration, CI, hébergement |
| **Expérimental** | Connexion AIME ONE (bouton « + » — contrat documenté, non testé), univers « en préparation », mode démonstration |
| **Non connecté** | E-mail transactionnel, SMS/WhatsApp, paiements, billetterie, dons, marketplace, PDF, agenda externe, analytique |

Aucun service non connecté n’est simulé : l’interface l’indique et l’action est
désactivée.
