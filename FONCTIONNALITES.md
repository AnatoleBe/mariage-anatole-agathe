# Feuille de route — idées de fonctionnalités

Synthèse de deux recherches (décembre 2026) sur les meilleures applis de mariage : Zola, The Knot, Mariages.net, Joy, Bridebook, Aisle Planner, Planning Pod, HoneyBook, Coordon, Marry Planner, Wedding Planning Pro, modèles Notion, retours d'utilisateurs…
Toutes les idées sont réalisables dans l'appli actuelle (site statique + Firebase gratuit, sans service payant).

Légende : valeur ★ à ★★★ · effort S (petit) / M (moyen) / L (gros)

## Déjà en place
Rétroplanning à statuts et commentaires, invités (enfants rattachés aux parents), budget, comparateur de lieux, prestataires, cortège, plan de table visuel, déco et palette, programme et mode Jour J, météo, notes, modules personnalisés (12 modèles), profils mariés / famille, synchro temps réel, export agenda.

## Priorité 1 — le « wedding planner » dans la poche
| Idée | Inspiration | Valeur | Effort |
|---|---|---|---|
| **Point hebdo du dimanche** : un écran « les 7 prochains jours » (retards, échéances, paiements, réponses manquantes, décisions à prendre) avec « marquer revu » | Rituel des planners pros, Aisle Planner | ★★★ | S |
| **Le prochain petit pas** : à l'ouverture, une seule action recommandée | Apps premium | ★★★ | S |
| **Questionnaire de démarrage** (style, priorités, ambiance) qui personnalise la palette, masque les tâches non concernées et adapte les conseils | The Knot Style Quiz, HoneyBook | ★★★ | M |
| **Rappels natifs** : alarmes J-7 / J-1 dans l'export agenda + badge sur l'icône | WeddingHappy, Planning Pod | ★★★ | S |
| **Dépendances entre tâches** (réponses closes → plan de table → chiffre final au traiteur) | Aisle Planner, tableurs | ★★ | M |
| **Journal des décisions** (quoi, qui, quand, options écartées) | Notion, Zola | ★★ | S |
| **Qui décide quoi** + liste « on s'en fiche » | Zola « Split the Decisions », r/weddingplanning | ★★ | S |
| **Équilibre de la charge** : tâches et décisions par personne | Zola | ★★ | S |

## Priorité 2 — prestataires et argent
| Idée | Inspiration | Valeur | Effort |
|---|---|---|---|
| **Coffre à documents** : liens vers devis, contrats, factures + clauses clés (acompte remboursable, annulation, heures sup) | Coordon | ★★★ | S |
| **Comparateur de devis** par catégorie (3 traiteurs côte à côte, coût par invité, inclus / exclus) | Plan Wedding | ★★★ | M |
| **Détecteur de coûts oubliés** (droit de bouchon, SACEM, déplacements, service, vaisselle…) | EverWed | ★★★ | S |
| **Prévu / devis / réel par ligne** avec écart coloré | Tableurs de budget | ★★ | S |
| **Simulateur de scénarios** (120 vs 150 invités, coût par invité) | Recherche précédente | ★★★ | S |
| **Enveloppes du jour J** : soldes, pourboires, qui remet quoi et quand, visibles dans le mode Jour J | Planners pros | ★★ | S |
| **Installation / démontage** : arrivée de chaque prestataire, restitution du matériel | Aisle Planner | ★★ | S |

## Priorité 3 — invités et plan de table
| Idée | Inspiration | Valeur | Effort |
|---|---|---|---|
| **Site invités + réponse en ligne par foyer** (prévu plus tard) | Joy, Zola | ★★★ | L |
| **Relances** : liste « à relancer » avec messages SMS / WhatsApp prérédigés | Joy | ★★★ | S |
| **Plan de table auto-suggéré** (cortège d'abord, puis groupes et côtés, incompatibilités respectées) | Marrigo, Zola | ★★ | M |
| **Variantes de plan** (pluie, 120 / 150 invités) | Wedding Seat | ★ | S |
| **Plan de salle sur photo du lieu** (tables, piste, buffet) | Aisle Planner Layouts | ★★ | L |
| **Placement à la cérémonie et ordre d'entrée du cortège** | Wedding Planning Pro | ★★ | M |
| **Calculateurs** : boissons, parts de gâteau, chaises, menus enfants | Wedding Planning Pro | ★★ | S |

## Priorité 4 — jour J et après
| Idée | Inspiration | Valeur | Effort |
|---|---|---|---|
| **Plan B météo automatique** : si la pluie dépasse 40 % à J-10, une check-list de repli s'active | Prolongement de la météo | ★★★ | S |
| **Discours et vœux** : textes, ordre de passage, chronomètre de répétition | Zola, Notion | ★★ | S |
| **QR code vers l'album photo partagé** (Google Photos), imprimable | Joy « Moments » | ★★ | S |
| **Remerciements guidés** : modèle de message par cadeau + progression | Joy, Zola | ★★ | S |
| **Instantanés de sauvegarde** et bilan après mariage (budget final, avis prestataires, souvenirs) | Bridebook | ★★★ | S |

## Les petits détails qui font « waouh »
1. **Célébrations rares** : confettis seulement aux grandes étapes (lieu réservé, dossier mairie déposé, 100ᵉ « oui »).
2. **Présence du partenaire** : « Agathe vient de valider le traiteur ❤️ » en temps réel.
3. **Cartes compte à rebours** J-100, J-30 à partager, aux couleurs du mariage.
4. **Capsule temporelle** : une lettre de chacun, qui ne s'ouvre que le matin du mariage.
5. **Le prochain petit pas** affiché à l'ouverture.

## Bonnes pratiques à garder
- Barre du bas à 5 onglets, bouton « + » contextuel, recherche globale (tâches, invités, prestataires).
- Démarrage en 3-4 questions, chaque étape peut être passée.
- Écrans vides utiles : à quoi sert l'écran + une action.
- « Annuler » plutôt que des confirmations bloquantes ; indicateur de synchro toujours visible.
- Palette du mariage appliquée avec contrôle du contraste (déjà fait) ; mode sombre à prévoir.

## Limites techniques à connaître
- **Photos et fichiers** : le stockage de fichiers Firebase demande désormais l'offre payante → on stocke des liens (Google Drive, Google Photos).
- **Notifications programmées** : elles exigent un serveur → on passe par les alarmes du calendrier (.ics) et un récapitulatif à l'ouverture.
