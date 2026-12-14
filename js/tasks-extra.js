/* Étapes ajoutées au rétroplanning après l'audit (validées par les mariés). Identifiants fixes : chaque téléphone ajoute les mêmes, sans doublon. Généré automatiquement. */
const EXTRA_TASKS = [
 {
  "id": "xodgfwy",
  "title": "Organiser l'EVJF / EVG",
  "cat": "Cortège",
  "months": 2,
  "why": "Sans date, l'EVJF/EVG tombe trop près du mariage ou se chevauche avec les essayages."
 },
 {
  "id": "x15aanzb",
  "title": "Se mettre d'accord sur la vision, les priorités et les 3 « non négociables » du couple",
  "cat": "Essentiel",
  "months": 16.0,
  "why": "Sert d'arbitre pour toutes les décisions de budget et de prestataires."
 },
 {
  "id": "xkmmxy4",
  "title": "Vérifier le calendrier : jours fériés, ponts, vacances scolaires, festivals locaux (Avignon, Chorégies, ferias), dates des proches clés",
  "cat": "Essentiel",
  "months": 15.0,
  "why": "En Provence l'été, les festivals saturent hébergements et routes ; un absent clé se rattrape mal."
 },
 {
  "id": "xdyztt9",
  "title": "Estimer le nombre d'invités avant de visiter les lieux",
  "cat": "Invités",
  "months": 14.5,
  "why": "La capacité du lieu (assis, dansant, couchage) dépend directement de ce chiffre."
 },
 {
  "id": "x1s2fti2",
  "title": "Vérifier sur place l'exposition au mistral, l'ombre, la couverture réseau, l'accès PMR et le stationnement du lieu",
  "cat": "Lieu & réception",
  "months": 13.5,
  "why": "Le mistral et la chaleur peuvent ruiner une cérémonie extérieure mal orientée."
 },
 {
  "id": "x16s8f80",
  "title": "Lire le contrat du lieu : prestataires imposés, droit de bouchon, heure de fin, limiteur de son, couchages, ménage, caution, annulation et report",
  "cat": "Lieu & réception",
  "months": 13.0,
  "why": "Ces clauses conditionnent le choix de tous les autres prestataires et le budget."
 },
 {
  "id": "xekdf47",
  "title": "Vérifier l'heure limite de musique et les règles de bruit du lieu (musique en intérieur après 22 h ou 1 h)",
  "cat": "Lieu & réception",
  "months": 13.0,
  "why": "Le tapage nocturne est présumé entre 22 h et 7 h ; certains lieux coupent le son."
 },
 {
  "id": "x1l4ukk",
  "title": "Valider le plan B pluie, mistral et canicule proposé par le lieu (salle, chapiteau, ombrage)",
  "cat": "Lieu & réception",
  "months": 13.0,
  "why": "Un mariage en plein air sans repli est le premier oubli cité par les wedding planners."
 },
 {
  "id": "xcz5lci",
  "title": "Contacter la paroisse, le temple, la synagogue ou la mosquée pour réserver la date et le lieu de culte",
  "cat": "Cérémonie",
  "months": 12.0,
  "why": "Les lieux de culte et officiants sont réservés très tôt les samedis d'été."
 },
 {
  "id": "xp8d5do",
  "title": "Réserver la nuit de noces et l'hébergement des mariés et de la famille proche",
  "cat": "Logistique",
  "months": 11.0,
  "why": "Les meilleures chambres du domaine ou des alentours partent en premier."
 },
 {
  "id": "xg8b6e1",
  "title": "Collecter les adresses postales, e-mails et téléphones de tous les invités",
  "cat": "Invités",
  "months": 11.0,
  "why": "Indispensable avant le save-the-date ; c'est l'étape la plus longue côté invités."
 },
 {
  "id": "xjd0n2i",
  "title": "Vérifier la validité des cartes d'identité et passeports des deux futurs époux",
  "cat": "Administratif",
  "months": 10.5,
  "why": "Pièce obligatoire du dossier mairie et du voyage ; délais de renouvellement de 2 à 3 mois au printemps."
 },
 {
  "id": "xnxl2q7",
  "title": "Choisir les demoiselles, garçons et enfants d'honneur",
  "cat": "Cortège",
  "months": 10.0,
  "why": "Ils doivent pouvoir réserver leurs dates, leur tenue et l'EVJF ou EVG."
 },
 {
  "id": "x1baal8v",
  "title": "Réserver la location de matériel si le lieu est vide : tables, chaises, vaisselle, nappage, éclairage",
  "cat": "Prestataires",
  "months": 10.0,
  "why": "Les loueurs sont saturés en été et le stock pour 150 personnes se réserve tôt."
 },
 {
  "id": "xacqnul",
  "title": "Vérifier passeports, visas et formalités d'entrée du voyage de noces",
  "cat": "Voyage de noces",
  "months": 9.0,
  "why": "Le module existe mais aucune échéance n'est posée ; un passeport demande des semaines."
 },
 {
  "id": "x1tldtcg",
  "title": "Réserver tôt le transporteur des navettes invités (aller et retours de nuit)",
  "cat": "Logistique",
  "months": 8.0,
  "why": "Autocars rares en saison, peu de taxis ou VTC la nuit à la campagne (l'échéance actuelle à 5 mois est trop tardive)."
 },
 {
  "id": "x1arwlwq",
  "title": "Choisir le caviste, le barman ou le bar à cocktails si le lieu l'autorise",
  "cat": "Prestataires",
  "months": 8.0,
  "why": "Le droit de bouchon et le service du bar pèsent fortement sur le budget."
 },
 {
  "id": "x1emw5fy",
  "title": "Poser les congés payés du voyage de noces",
  "cat": "Voyage de noces",
  "months": 8.0,
  "why": "Le congé mariage (4 jours) ne suffit pas pour partir en voyage."
 },
 {
  "id": "x1p9z6z5",
  "title": "Commencer un programme bien-être : sommeil, sport, soins de peau",
  "cat": "Tenues & beauté",
  "months": 8.0,
  "why": "Les effets sur la peau et la forme demandent plusieurs mois."
 },
 {
  "id": "x1qazkwj",
  "title": "Réserver des billets d'avion au nom qui figure sur le passeport le jour du départ",
  "cat": "Voyage de noces",
  "months": 7.0,
  "why": "Un billet au nom d'usage avec un passeport à l'ancien nom peut refuser l'embarquement."
 },
 {
  "id": "x19z71od",
  "title": "Vérifier les assurances RC professionnelles des prestataires et du loueur de chapiteau",
  "cat": "Prestataires",
  "months": 7.0,
  "why": "En cas d'accident sur place, la responsabilité des mariés peut être recherchée."
 },
 {
  "id": "xdj0do2",
  "title": "Créer un groupe de discussion avec les témoins et le cortège",
  "cat": "Cortège",
  "months": 7.0,
  "why": "Fluidifie la coordination de l'EVJF, des tenues et des missions."
 },
 {
  "id": "x189o7cl",
  "title": "Faire le point budget réel contre prévu à mi-parcours",
  "cat": "Budget",
  "months": 6.0,
  "why": "Les dépassements se corrigent mieux avant les dernières commandes."
 },
 {
  "id": "x1krcssa",
  "title": "Vérifier les règles du lieu sur la déco : bougies, confettis, fixations, pétales",
  "cat": "Déco & thème",
  "months": 6.0,
  "why": "Certains lieux interdisent flammes nues et confettis, ce qui change la décoration prévue."
 },
 {
  "id": "x1y30sb1",
  "title": "Choisir le maître de cérémonie ou le référent famille du jour J",
  "cat": "Cortège",
  "months": 6.0,
  "why": "Une personne doit être joignable par les prestataires à la place des mariés."
 },
 {
  "id": "xscmb89",
  "title": "Se renseigner sur les régimes matrimoniaux (communauté légale par défaut) et décider",
  "cat": "Administratif",
  "months": 6.0,
  "why": "Le contrat chez le notaire doit être signé avant le mariage ; la réflexion prend du temps."
 },
 {
  "id": "x1oi4yo",
  "title": "Réserver le traiteur ou l'animateur pour les enfants et les baby-sitters",
  "cat": "Invités",
  "months": 6.0,
  "why": "Avec des enfants de tous âges, une garde dédiée libère les parents."
 },
 {
  "id": "xh848z3",
  "title": "Commander les cartes de remerciement en même temps que les faire-part",
  "cat": "Déco & thème",
  "months": 5.5,
  "why": "Même graphisme, moins de frais, et elles sont prêtes dès le retour."
 },
 {
  "id": "x15u94oo",
  "title": "Rédiger le guide pratique des invités : accès, parking, hébergements, navettes, dress code, chaleur, programme",
  "cat": "Invités",
  "months": 5.0,
  "why": "Réduit les dizaines d'appels et de messages pendant les dernières semaines."
 },
 {
  "id": "xwfnduy",
  "title": "Prévoir dans le RSVP : régimes et allergies, besoin de navette, hébergement, âge des enfants",
  "cat": "Invités",
  "months": 5.0,
  "why": "Le traiteur et le transporteur ont besoin de ces données avant le nombre définitif."
 },
 {
  "id": "x1cx02q8",
  "title": "Fixer la date limite de réponse du RSVP (environ 6 semaines avant)",
  "cat": "Invités",
  "months": 4.5,
  "why": "Laisse le temps de relancer avant le chiffre définitif au traiteur et le plan de table."
 },
 {
  "id": "x4z70ck",
  "title": "Repérer les invités âgés, à mobilité réduite, enceintes ou fragiles à la chaleur",
  "cat": "Invités",
  "months": 4.5,
  "why": "Permet de prévoir places assises, ombre, navette et accès adaptés."
 },
 {
  "id": "x9d2091",
  "title": "Peser, affranchir et poster les faire-part (frais de port)",
  "cat": "Invités",
  "months": 4.2,
  "why": "Les faire-part épais coûtent plus cher ; c'est un poste souvent oublié."
 },
 {
  "id": "xv8ka58",
  "title": "Communiquer le dress code et les conseils chaleur : chaussures pour herbe ou graviers, chapeau, éventail",
  "cat": "Invités",
  "months": 4.0,
  "why": "Une tenue inadaptée à la canicule ou au terrain gâche la journée des invités."
 },
 {
  "id": "x1xmgceq",
  "title": "Choisir les accessoires de la mariée : voile, coiffe, chaussures, bijoux, lingerie",
  "cat": "Tenues & beauté",
  "months": 4.0,
  "why": "Ils doivent être prêts pour le premier essayage avec retouches."
 },
 {
  "id": "x1enlg2",
  "title": "Prévoir une deuxième tenue pour la soirée ou pour la mairie si elle a lieu un autre jour",
  "cat": "Tenues & beauté",
  "months": 4.0,
  "why": "Une robe à traîne ne se danse pas ; la mairie est parfois la veille."
 },
 {
  "id": "x1oygewc",
  "title": "Réserver coiffure et maquillage pour les mères et les témoins",
  "cat": "Tenues & beauté",
  "months": 4.0,
  "why": "Les créneaux du matin se remplissent vite et conditionnent le planning des préparatifs."
 },
 {
  "id": "xo4zuqs",
  "title": "Commander les alliances avec gravure et mesurer les tours de doigt (doigts plus gros par temps chaud)",
  "cat": "Essentiel",
  "months": 4.0,
  "why": "La fabrication et la gravure prennent 4 à 8 semaines."
 },
 {
  "id": "x1376n9v",
  "title": "Assurer les alliances et les bijoux (assurance habitation ou contrat dédié)",
  "cat": "Budget",
  "months": 4.0,
  "why": "Vol ou perte pendant le mariage arrivent plus souvent qu'on ne le croit."
 },
 {
  "id": "x1uekh87",
  "title": "Choisir les tenues des enfants d'honneur",
  "cat": "Cortège",
  "months": 4.0,
  "why": "Les tailles des enfants changent vite ; commander tard et essayer."
 },
 {
  "id": "x1f08ktl",
  "title": "Constituer le dossier religieux : déclarations d'intention, actes de baptême récents",
  "cat": "Cérémonie",
  "months": 4.0,
  "why": "La paroisse demande le dossier complet bien avant la date."
 },
 {
  "id": "x14mlb4o",
  "title": "Organiser un dîner ou un apéritif de bienvenue la veille pour les invités venus de loin",
  "cat": "Invités",
  "months": 4.0,
  "why": "Coutume répandue pour les mariages à destination ; il faut réserver un lieu."
 },
 {
  "id": "x1ll60d5",
  "title": "Prendre des cours de danse pour l'ouverture de bal",
  "cat": "Jour J",
  "months": 4.0,
  "why": "Quelques cours suffisent mais doivent commencer assez tôt."
 },
 {
  "id": "xmet7gl",
  "title": "Prévoir les toilettes en nombre suffisant et accessibles PMR",
  "cat": "Lieu & réception",
  "months": 4.0,
  "why": "Les files d'attente aux toilettes sont un grief classique des invités."
 },
 {
  "id": "x1j66gx9",
  "title": "Choisir le menu des enfants et le menu des prestataires",
  "cat": "Lieu & réception",
  "months": 3.0,
  "why": "Les prestataires travaillent 12 heures et doivent pouvoir manger."
 },
 {
  "id": "xwd6zll",
  "title": "Choisir les vins et boissons et calculer les quantités (eau, glaçons, softs en grande quantité l'été)",
  "cat": "Lieu & réception",
  "months": 3.0,
  "why": "Manquer d'eau ou de glace en pleine canicule est un risque sanitaire."
 },
 {
  "id": "xcm8icd",
  "title": "Choisir les lectures et les intervenants de la cérémonie et leur demander",
  "cat": "Cérémonie",
  "months": 3.0,
  "why": "Les intervenants ont besoin de temps pour écrire et répéter."
 },
 {
  "id": "x180ij16",
  "title": "Rédiger le déroulé de la cérémonie avec l'officiant",
  "cat": "Cérémonie",
  "months": 3.0,
  "why": "Le déroulé fixe la musique, les intervenants et la durée de la cérémonie."
 },
 {
  "id": "x1umrdfl",
  "title": "Préparer la cérémonie à la mairie : élu choisi, lecture, musique, nombre de places, règles (riz, confettis, photos)",
  "cat": "Cérémonie",
  "months": 3.0,
  "why": "Chaque mairie a ses règles ; la salle des mariages est souvent limitée."
 },
 {
  "id": "x2sumog",
  "title": "Commander le livre d'or et l'urne",
  "cat": "Déco & thème",
  "months": 3.0,
  "why": "Les modèles personnalisés demandent plusieurs semaines."
 },
 {
  "id": "xx10bii",
  "title": "Choisir le bouquet, les boutonnières et les corsages des mères avec le fleuriste",
  "cat": "Déco & thème",
  "months": 3.0,
  "why": "Les fleurs doivent tenir à la chaleur ; certaines variétés fanent en une heure."
 },
 {
  "id": "x1ju48g3",
  "title": "Prévoir l'anti-chaleur : ombrage, eau à volonté, éventails, ombrelles, brumisateurs, horaires décalés",
  "cat": "Lieu & réception",
  "months": 3.0,
  "why": "En Provence l'été, la cérémonie et le vin d'honneur au soleil exposent au coup de chaleur."
 },
 {
  "id": "x8z7tyw",
  "title": "Faire une visite technique du lieu avec le traiteur, le DJ et le photographe",
  "cat": "Prestataires",
  "months": 3.0,
  "why": "Repérage des accès, des prises, de la cuisine et des lieux de photo."
 },
 {
  "id": "x11o0808",
  "title": "Organiser l'EVJF et l'EVG (date idéale 1 à 3 mois avant)",
  "cat": "Cortège",
  "months": 2.5,
  "why": "Seul le module existe ; sans échéance, il est souvent calé trop près du mariage."
 },
 {
  "id": "x54hvh0",
  "title": "Prévoir les objets rituels : porte-alliances, coussin, sable, bougie, ruban",
  "cat": "Cérémonie",
  "months": 2.0,
  "why": "Petits objets facilement oubliés et indispensables au déroulé."
 },
 {
  "id": "x1hzllfx",
  "title": "Préparer la sortie de cérémonie : pétales, lavande, bulles (riz et confettis interdits dans certains lieux)",
  "cat": "Cérémonie",
  "months": 2.0,
  "why": "Moment photo phare qui dépend des règles du lieu."
 },
 {
  "id": "x1avmc0n",
  "title": "Faire le plan d'implantation du lieu : tables, piste, buffet, bar, DJ, photobooth, coin enfants, sanitaires",
  "cat": "Lieu & réception",
  "months": 2.0,
  "why": "Le traiteur et le loueur en ont besoin pour l'installation."
 },
 {
  "id": "xtzkdyd",
  "title": "Acheter les cadeaux des parents, des témoins, du cortège et de l'officiant",
  "cat": "Cortège",
  "months": 2.0,
  "why": "La personnalisation (gravure, broderie) prend plusieurs semaines."
 },
 {
  "id": "x1e0qp1z",
  "title": "Demander les discours, fixer leur ordre et leur durée maximale (3 à 5 minutes)",
  "cat": "Jour J",
  "months": 2.0,
  "why": "Sans cadrage, les discours débordent et décalent le dîner."
 },
 {
  "id": "x4om4s",
  "title": "Rédiger le livret de cérémonie (et le faire valider par le prêtre ou l'officiant)",
  "cat": "Déco & thème",
  "months": 1.5,
  "why": "Doit être imprimé à temps et validé pour une cérémonie religieuse."
 },
 {
  "id": "xkkbt48",
  "title": "Préparer menus, numéros de table, plan de table affiché, panneau de bienvenue et signalétique",
  "cat": "Déco & thème",
  "months": 1.5,
  "why": "La papeterie du jour J est souvent bouclée dans l'urgence."
 },
 {
  "id": "xmkgxbo",
  "title": "Prévoir le fléchage depuis la route et le parking",
  "cat": "Logistique",
  "months": 1.5,
  "why": "Les domaines provençaux sont souvent mal indiqués et sans réseau GPS fiable."
 },
 {
  "id": "x4yrbp0",
  "title": "Vérifier la date de libération des chambres bloquées et relancer les invités",
  "cat": "Logistique",
  "months": 1.5,
  "why": "Les chambres non réservées repartent à la vente à la date convenue."
 },
 {
  "id": "x13r3wwj",
  "title": "Faire la déclaration SACEM si le lieu ou le DJ ne s'en charge pas",
  "cat": "Administratif",
  "months": 1.2,
  "why": "La diffusion de musique dans un lieu loué peut être soumise à déclaration."
 },
 {
  "id": "xy2olzc",
  "title": "Préparer le discours des mariés (remerciements)",
  "cat": "Jour J",
  "months": 1.0,
  "why": "Le seul discours que les mariés ne peuvent pas déléguer."
 },
 {
  "id": "x1h0bnji",
  "title": "Briefer le photographe : liste de photos, personnes clés, horaires, coucher du soleil",
  "cat": "Prestataires",
  "months": 1.0,
  "why": "Sans liste, des photos de famille importantes manquent."
 },
 {
  "id": "x17rzkpp",
  "title": "Briefer le DJ : déroulé, playlist, liste des titres interdits, annonces, micros pour les discours",
  "cat": "Prestataires",
  "months": 1.0,
  "why": "Le DJ rythme la soirée et doit connaître chaque temps fort."
 },
 {
  "id": "x5fpv1e",
  "title": "Prévoir les repas des prestataires et les communiquer au traiteur",
  "cat": "Prestataires",
  "months": 1.0,
  "why": "Compter photographe, vidéaste, DJ et coordinateur dans les couverts."
 },
 {
  "id": "x14jprnz",
  "title": "Vérifier les heures supplémentaires possibles et leur coût (lieu, DJ, photographe)",
  "cat": "Budget",
  "months": 1.0,
  "why": "Une soirée qui se prolonge coûte cher si rien n'est prévu."
 },
 {
  "id": "x8iq8wd",
  "title": "Désigner un responsable des photos de groupe",
  "cat": "Cortège",
  "months": 1.0,
  "why": "Rassembler 15 groupes de famille sans une personne dédiée prend une heure."
 },
 {
  "id": "xysrle0",
  "title": "Désigner la personne qui gère enveloppes, urne, cadeaux et paiements le jour J",
  "cat": "Cortège",
  "months": 1.0,
  "why": "Les urnes de mariage sont une cible fréquente de vols."
 },
 {
  "id": "x8qvhg7",
  "title": "Désigner l'équipe d'installation et de démontage (veille, fin de soirée, lendemain)",
  "cat": "Cortège",
  "months": 1.0,
  "why": "Le lieu doit souvent être rendu propre le lendemain à heure fixe."
 },
 {
  "id": "xt3fp1o",
  "title": "Planifier l'installation et le démontage : qui installe quoi, accès au lieu la veille, heure de restitution",
  "cat": "Logistique",
  "months": 1.0,
  "why": "Le lieu impose des horaires d'accès et de restitution."
 },
 {
  "id": "x19hdve9",
  "title": "Prévoir la sécurité de la soirée : capitaine de soirée, éthylotests, hébergement sur place",
  "cat": "Logistique",
  "months": 1.0,
  "why": "Routes de campagne et alcool : le premier risque grave d'un mariage."
 },
 {
  "id": "x88uxma",
  "title": "Prévoir un espace calme et ombragé pour les personnes âgées et un coin sieste pour les enfants",
  "cat": "Invités",
  "months": 1.0,
  "why": "Une soirée de 12 heures épuise les plus fragiles."
 },
 {
  "id": "xf48phg",
  "title": "Écrire une lettre ou prévoir un petit cadeau pour l'autre",
  "cat": "Essentiel",
  "months": 1.0,
  "why": "Moment intime qui compte beaucoup le matin du mariage."
 },
 {
  "id": "xe7i76",
  "title": "Réunion de calage final avec le lieu et le coordinateur (timing, mise en place)",
  "cat": "Lieu & réception",
  "months": 0.7,
  "why": "Dernière occasion de corriger les incompatibilités entre prestataires."
 },
 {
  "id": "x153u9cf",
  "title": "Apprendre à une demoiselle d'honneur à relever la traîne pendant le dernier essayage",
  "cat": "Tenues & beauté",
  "months": 0.6,
  "why": "Sinon personne ne sait le faire au moment de danser."
 },
 {
  "id": "x1gvo8ed",
  "title": "Récupérer et vérifier les alliances (taille, gravure)",
  "cat": "Essentiel",
  "months": 0.5,
  "why": "Une erreur de gravure ou de taille se corrige encore."
 },
 {
  "id": "x1cjjbrv",
  "title": "Prévoir le placement à la cérémonie : premiers rangs famille, chaises PMR à l'ombre",
  "cat": "Cérémonie",
  "months": 0.5,
  "why": "Évite les vexations familiales et protège les plus fragiles."
 },
 {
  "id": "xryp3kj",
  "title": "Imprimer les marque-places après le plan de table définitif",
  "cat": "Déco & thème",
  "months": 0.5,
  "why": "Les derniers désistements changent toujours le plan."
 },
 {
  "id": "xk1x5gf",
  "title": "Définir les pourboires et les cadeaux des prestataires",
  "cat": "Budget",
  "months": 0.5,
  "why": "Les enveloppes doivent être prêtes et confiées à quelqu'un."
 },
 {
  "id": "x10n96sj",
  "title": "Préparer les sacs de bienvenue des invités hébergés",
  "cat": "Invités",
  "months": 0.5,
  "why": "À déposer dans les chambres avant leur arrivée."
 },
 {
  "id": "xkpe6u2",
  "title": "Prévoir répulsifs et diffuseurs anti-moustiques (moustique tigre)",
  "cat": "Lieu & réception",
  "months": 0.5,
  "why": "En Provence, les moustiques gâchent les soirées en extérieur."
 },
 {
  "id": "x1ybnklw",
  "title": "Dernier rendez-vous coupe et couleur, puis dentiste ou blanchiment",
  "cat": "Tenues & beauté",
  "months": 0.4,
  "why": "Une coupe faite trop tard ou une couleur ratée ne se rattrape pas."
 },
 {
  "id": "xi8ihfj",
  "title": "Remettre à chaque référent la liste des contacts des prestataires",
  "cat": "Cortège",
  "months": 0.25,
  "why": "Les mariés ne doivent pas répondre au téléphone le jour J."
 },
 {
  "id": "xnlmte7",
  "title": "Envoyer les dernières infos pratiques aux invités (horaires, navettes, météo, adresse)",
  "cat": "Invités",
  "months": 0.25,
  "why": "Les invités relisent le message de la veille, pas le faire-part."
 },
 {
  "id": "xweekri",
  "title": "Repérer la pharmacie de garde, l'hôpital, un défibrillateur et préparer une trousse de premiers secours",
  "cat": "Logistique",
  "months": 0.25,
  "why": "Coup de chaleur, piqûre de guêpe ou malaise arrivent souvent."
 },
 {
  "id": "xw3p48n",
  "title": "Prévoir le petit-déjeuner et les repas des préparatifs",
  "cat": "Jour J",
  "months": 0.2,
  "why": "Les mariés oublient de manger jusqu'au dîner."
 },
 {
  "id": "x4manwr",
  "title": "Prévoir une tenue confortable pour les préparatifs (chemise boutonnée)",
  "cat": "Tenues & beauté",
  "months": 0.2,
  "why": "Évite de défaire coiffure et maquillage en se changeant."
 },
 {
  "id": "x1u8a5hu",
  "title": "Préparer le sac de la nuit de noces et la tenue du lendemain",
  "cat": "Jour J",
  "months": 0.15,
  "why": "Oublié dans l'agitation, on se retrouve sans affaires au réveil."
 },
 {
  "id": "x1q81ax2",
  "title": "Manucure, pédicure, épilation, barbier",
  "cat": "Tenues & beauté",
  "months": 0.1,
  "why": "Les mains et les alliances sont photographiées de près."
 },
 {
  "id": "x1i79nqw",
  "title": "Retirer les espèces pour les soldes et les pourboires",
  "cat": "Budget",
  "months": 0.1,
  "why": "Certains prestataires sont payés en espèces ou en chèque le jour J."
 },
 {
  "id": "x10080x0",
  "title": "Repasser ou défroisser à la vapeur toutes les tenues",
  "cat": "Tenues & beauté",
  "months": 0.07,
  "why": "Les plis du transport sont très visibles en photo."
 },
 {
  "id": "x14w2iru",
  "title": "Installer la déco, les tables et la signalétique avec l'équipe désignée",
  "cat": "Déco & thème",
  "months": 0.03,
  "why": "Le matin du mariage n'y suffit jamais."
 },
 {
  "id": "x1pon94e",
  "title": "Déposer au lieu livre d'or, urne, papeterie, kit de secours et objets rituels",
  "cat": "Jour J",
  "months": 0.03,
  "why": "Ces objets sont les plus souvent oubliés à la maison."
 },
 {
  "id": "x12nob63",
  "title": "Confier alliances, enveloppes de paiement et pourboires aux personnes désignées",
  "cat": "Budget",
  "months": 0.03,
  "why": "Les mariés n'ont pas de poches le jour J."
 },
 {
  "id": "x1e0f31o",
  "title": "Rassembler les pièces d'identité des époux pour la mairie et rappeler aux témoins d'apporter l'original de la leur",
  "cat": "Administratif",
  "months": 0.03,
  "why": "Sans pièce d'identité originale, la mairie peut refuser de célébrer."
 },
 {
  "id": "x1ldv4s3",
  "title": "Vérifier la météo et activer si besoin le plan B",
  "cat": "Jour J",
  "months": 0.03,
  "why": "La décision de repli se prend la veille, pas sous la pluie."
 },
 {
  "id": "x1qkyjph",
  "title": "Préparer et vérifier le document attestant du mariage civil pour l'officiant religieux",
  "cat": "Cérémonie",
  "months": 0.03,
  "why": "Un ministre du culte ne peut pas célébrer sans preuve du mariage civil."
 },
 {
  "id": "x5ejqqv",
  "title": "Dîner léger, beaucoup d'eau et coucher tôt",
  "cat": "Tenues & beauté",
  "months": 0.03,
  "why": "La fatigue et la déshydratation se voient sur les photos."
 },
 {
  "id": "x1jkxcvj",
  "title": "Prendre un vrai petit-déjeuner et boire de l'eau régulièrement",
  "cat": "Jour J",
  "months": 0.0,
  "why": "Les malaises de mariés sont fréquents en pleine chaleur."
 },
 {
  "id": "x1lo3b18",
  "title": "Remettre les alliances au témoin ou au porteur",
  "cat": "Jour J",
  "months": 0.0,
  "why": "Les alliances oubliées sont un classique."
 },
 {
  "id": "xo9tebv",
  "title": "Récupérer le livret de famille à la mairie et le confier à quelqu'un",
  "cat": "Administratif",
  "months": 0.0,
  "why": "Document officiel facilement égaré dans la journée."
 },
 {
  "id": "x1c2o7mk",
  "title": "Remettre l'attestation de mariage civil à l'officiant religieux",
  "cat": "Cérémonie",
  "months": 0.0,
  "why": "Condition légale de la cérémonie religieuse."
 },
 {
  "id": "x1u2zfme",
  "title": "S'accorder 10 minutes seuls à deux après la cérémonie",
  "cat": "Jour J",
  "months": 0.0,
  "why": "Les mariés disent souvent ne s'être pas vus de la journée."
 },
 {
  "id": "xs2g23s",
  "title": "Faire les photos de couple à l'heure dorée avant le coucher du soleil",
  "cat": "Jour J",
  "months": 0.0,
  "why": "La lumière de fin de journée est la plus belle en Provence."
 },
 {
  "id": "x1bfjqei",
  "title": "Passer saluer chaque table",
  "cat": "Jour J",
  "months": 0.0,
  "why": "Avec 150 invités, sinon certains repartent sans avoir parlé aux mariés."
 },
 {
  "id": "x1pyoy8q",
  "title": "Sécuriser l'urne et les cadeaux (fermée à clé, confiée à quelqu'un)",
  "cat": "Jour J",
  "months": 0.0,
  "why": "Les vols d'urne pendant les mariages sont fréquents."
 },
 {
  "id": "xu4xwkc",
  "title": "Faire un dernier tour du lieu en fin de soirée pour les objets oubliés",
  "cat": "Jour J",
  "months": 0.0,
  "why": "Tenues, cadeaux, déco louée et effets personnels restent souvent sur place."
 },
 {
  "id": "x41r8g",
  "title": "Restituer le lieu : ménage, état des lieux, récupérer les déchets et la déco",
  "cat": "Après",
  "months": -0.05,
  "why": "La caution du lieu en dépend."
 },
 {
  "id": "x1evosar",
  "title": "Faire sécher ou conserver le bouquet",
  "cat": "Après",
  "months": -0.1,
  "why": "À faire dans les 48 heures, sinon il est perdu."
 },
 {
  "id": "xcv03rr",
  "title": "Collecter les photos des invités (album partagé ou QR code)",
  "cat": "Après",
  "months": -0.3,
  "why": "Les invités oublient vite d'envoyer leurs photos."
 },
 {
  "id": "x1sql445",
  "title": "Vérifier les mentions du livret de famille et faire des copies",
  "cat": "Après",
  "months": -0.3,
  "why": "Une erreur se corrige plus facilement tout de suite."
 },
 {
  "id": "x1czqtt0",
  "title": "Récupérer les cautions (lieu, matériel, costumes)",
  "cat": "Après",
  "months": -0.5,
  "why": "Les cautions non réclamées sont parfois perdues."
 },
 {
  "id": "xr6txer",
  "title": "Payer les derniers soldes et faire le bilan final du budget",
  "cat": "Budget",
  "months": -0.5,
  "why": "Certains prestataires facturent les heures supplémentaires après coup."
 },
 {
  "id": "xlou9ec",
  "title": "Faire inscrire ou récupérer le certificat de mariage religieux",
  "cat": "Après",
  "months": -1.0,
  "why": "Il sera demandé pour un baptême ou d'autres sacrements."
 },
 {
  "id": "x55u34u",
  "title": "Déclarer le changement de situation sur impots.gouv dans les 60 jours (prélèvement à la source)",
  "cat": "Après",
  "months": -1.5,
  "why": "Le délai pour ajuster le taux du foyer est fixé à 60 jours."
 },
 {
  "id": "x114ntcf",
  "title": "Clôturer la liste de mariage et la cagnotte et convertir les bons",
  "cat": "Après",
  "months": -2.0,
  "why": "Les bons et avoirs ont souvent une date d'expiration."
 },
 {
  "id": "xf0ee8r",
  "title": "Archiver contrats, factures et garanties",
  "cat": "Après",
  "months": -2.0,
  "why": "Utile en cas de litige ou de garantie (alliances, tenues)."
 },
 {
  "id": "x8c5soa",
  "title": "Sauvegarder les photos et la vidéo en trois exemplaires dont un hors ligne",
  "cat": "Après",
  "months": -3.0,
  "why": "Les liens de téléchargement des photographes expirent."
 },
 {
  "id": "x1l77me4",
  "title": "Mettre à jour bénéficiaires d'assurance-vie, testament et étudier la donation au dernier vivant",
  "cat": "Après",
  "months": -3.0,
  "why": "Le mariage ne suffit pas à protéger complètement le conjoint."
 },
 {
  "id": "xxo8izl",
  "title": "Revendre ou donner la déco et les tenues",
  "cat": "Après",
  "months": -3.0,
  "why": "Permet de récupérer une partie du budget."
 },
 {
  "id": "xitzuug",
  "title": "Choisir et commander l'album photo et les tirages pour les parents",
  "cat": "Après",
  "months": -4.0,
  "why": "Souvent repoussé pendant des années si on ne le planifie pas."
 }
];
const TASK_ADJUST = [
 {
  "title": "Bloquer des hébergements pour les invités",
  "from": 9,
  "to": 12,
  "why": "En Provence l'été, hôtels et gîtes proches sont complets 9 mois avant."
 },
 {
  "title": "Prévoir le transport (voiture, navettes)",
  "from": 5,
  "to": 8,
  "why": "Les autocaristes et navettes de nuit sont réservés tôt en haute saison."
 }
];
