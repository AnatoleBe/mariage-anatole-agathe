# 💍 Mariage d'Anatole & Agathe Bergeron — application d'organisation

👉 **Ouvrir l'appli : https://anatolebe.github.io/mariage-anatole-agathe/**

Application web au format téléphone (installable sur l'écran d'accueil) pour piloter **toute** l'organisation du mariage, partagée en temps réel entre les mariés et la famille.

Aucune installation, aucun build : de simples fichiers HTML/CSS/JS hébergés gratuitement sur **GitHub Pages**. La synchronisation temps réel passe par **Firebase Realtime Database** (gratuit pour cet usage).

## Modules

| Module | Ce qu'il permet |
|---|---|
| **Accueil** | Compte à rebours, avancement global, KPIs (étapes, invités, budget, prestataires, cortège, déco), prochaines étapes, paiements à venir, conseil du moment, lieux avec lien GPS |
| **Rétroplanning** | 65 étapes pré-remplies de J-15 mois à l'après-mariage (mairie, actes de naissance, bans, notaire, congé mariage, démarches après), statuts *À faire / En cours / En attente / À valider / Validé / Non concerné*, date calculée ou précise, retard signalé, responsable, thèmes libres, export vers l'agenda du téléphone (.ics) |
| **Invités** | Côté, groupe/foyer, âge, réponse (un tap pour changer), événements (cérémonie, vin d'honneur, dîner, brunch), régimes, coordonnées, suivi save-the-date / faire-part / cadeaux / remerciements, export CSV |
| **Budget** | Budget total, engagé / payé / reste à payer, comparaison avec la répartition conseillée, échéancier, financement (qui paie quoi) |
| **Lieux** | Fiches lieux (capacité, prix, couchages, plan B, traiteur, fin de soirée), notes de chacun des mariés sur 7 critères, tableau comparatif, questions à poser en visite, « Réserver ce lieu » |
| **Prestataires** | Comparaison des devis, statut (repéré → soldé), coup de cœur, RDV, acompte / solde / date limite des couverts, lien du contrat, « Ajouter au budget » en un clic, prestataires essentiels encore à réserver |
| **Témoins & cortège** | Rôles, coordonnées, missions pré-remplies selon le rôle, avancement des missions |
| **Plan de table** | Tables rondes, rectangulaires ou d'honneur dessinées avec leurs chaises, placement en deux touches, échange de places, incompatibilités signalées, impression |
| **Déco & thème** | Thème, palette de couleurs, moodboard, liste d'achats / DIY / location par zone avec coût |
| **Jour J** | Programme heure par heure pré-rempli, partage, impression, contacts utiles |
| **Mode Jour J** | Horloge en direct, « Maintenant » / « Ensuite » avec compte à rebours, feuille de route par personne (filtrée sur « Qui s'en occupe »), appels rapides, kit de secours. Fonctionne sans réseau |
| **Météo du lieu** | Avant J-16 : la météo habituelle à cette date sur les 5 dernières années ; à partir de J-16 : prévision détaillée (12h, 15h, 18h, 21h), fiable dès J-7, avec alertes pluie / chaleur. Données gratuites Open-Meteo, ville déduite de l'adresse de réception |
| **Commentaires** | Fil de discussion sur chaque tâche et chaque élément de module, badge 💬 des messages non lus, « Derniers échanges » sur l'accueil |
| **Notes & idées** | Vœux, discours, playlist, inspirations |
| **Modules personnalisés** | Créez vos propres modules ou partez de 11 modèles (dossier mairie, EVJF/EVG, cérémonie religieuse ou laïque, brunch, logistique invités, voyage de noces, liste de mariage, animations, playlist, photos de groupe). Chaque module intégré peut être masqué |
| **Infos & partage** | Date, lieux, budget, synchronisation, liens d'accès mariés / famille, modules masqués pour la famille, éléments « surprise », aperçu famille, sauvegarde |

L'appli prend automatiquement les couleurs de la palette choisie dans « Déco & thème ».

## 1. Mettre l'appli en ligne avec GitHub Pages

1. Créez un dépôt sur GitHub (ex. `notre-mariage`) et envoyez-y ces fichiers.
2. Dans le dépôt : **Settings → Pages → Source : Deploy from a branch → `main` / root**.
3. Après une minute, l'appli est disponible sur `https://<votre-pseudo>.github.io/notre-mariage/`.
4. Sur le téléphone : ouvrez ce lien puis **Partager → Sur l'écran d'accueil** (iPhone) ou **⋮ → Installer l'application** (Android).

## 2. Activer le partage en temps réel (Firebase, gratuit)

Sans cette étape, l'appli fonctionne mais les données restent sur chaque téléphone.

1. Allez sur <https://console.firebase.google.com> → **Créer un projet** (Google Analytics inutile).
2. Menu **Build → Realtime Database → Créer une base** (région Europe), démarrer en **mode verrouillé**.
3. Onglet **Règles**, collez puis publiez :

   ```json
   {
     "rules": {
       ".read": false,
       ".write": false,
       "weddings": {
         "$code": {
           ".read": "$code.length >= 12",
           ".write": "$code.length >= 12"
         }
       },
       "backups": {
         "$code": {
           ".read": "$code.length >= 12",
           ".write": "$code.length >= 12"
         }
       }
     }
   }
   ```

4. Copiez l'URL de la base (ex. `https://notre-mariage-default-rtdb.europe-west1.firebasedatabase.app`).
5. Dans l'appli : **Plus → Infos & partage**, collez l'URL et choisissez un **code secret long** (12 caractères minimum, ex. `anna-tom-2027-k8f2x9`), puis **Activer la synchro**.
6. Touchez **Envoyer le lien d'accès** et envoyez-le à votre partenaire : en l'ouvrant, son téléphone est connecté au même mariage. Le point vert en haut à droite indique que tout est synchronisé.

> 🔐 Le code secret fait office de mot de passe : ne le publiez pas (il n'est **jamais** stocké dans le dépôt GitHub, uniquement sur vos téléphones). Pour une sécurité renforcée, on pourra ajouter une connexion par compte Google dans une prochaine version.

## Fonctionnement technique

- `index.html` + `css/style.css` + `js/data.js` (référentiels, rétroplanning, conseils) + `js/store.js` (stockage local + synchro) + `js/app.js` (écrans).
- Les données sont toujours enregistrées sur le téléphone (fonctionne hors ligne) ; avec Firebase, chaque modification est envoyée **élément par élément**, ce qui évite que deux personnes s'écrasent en modifiant des choses différentes en même temps. Les modifications faites hors ligne sont renvoyées au retour du réseau.
- Tester en local : `python -m http.server 8000` puis <http://localhost:8000>.
