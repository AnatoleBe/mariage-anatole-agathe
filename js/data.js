/* Données de référence et valeurs par défaut — pensées comme un wedding planner */

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const REF = {
  taskCats: ['Essentiel', 'Budget', 'Lieu & réception', 'Prestataires', 'Invités', 'Cortège', 'Tenues & beauté',
    'Déco & thème', 'Cérémonie', 'Administratif', 'Logistique', 'Voyage de noces', 'Jour J', 'Après'],

  periods: [
    { min: 12, label: '12 mois et plus' },
    { min: 9, label: '9 à 12 mois avant' },
    { min: 6, label: '6 à 9 mois avant' },
    { min: 3, label: '3 à 6 mois avant' },
    { min: 1, label: '1 à 3 mois avant' },
    { min: 0.26, label: 'Le dernier mois' },
    { min: 0.05, label: 'La dernière semaine' },
    { min: 0.01, label: 'La veille' },
    { min: 0, label: 'Jour J' },
    { min: -Infinity, label: 'Après le mariage' },
  ],

  /* Répartition conseillée du budget (en %) */
  budgetCats: [
    { name: 'Lieu de réception', pct: 18 },
    { name: 'Traiteur & boissons', pct: 29 },
    { name: 'Photo & vidéo', pct: 10 },
    { name: 'Tenues & beauté', pct: 8 },
    { name: 'Fleurs & déco', pct: 8 },
    { name: 'Musique & animation', pct: 6 },
    { name: 'Alliances & bijoux', pct: 4 },
    { name: 'Gâteau & desserts', pct: 3 },
    { name: 'Papeterie', pct: 2 },
    { name: 'Transport', pct: 2 },
    { name: 'Hébergement', pct: 2 },
    { name: 'Cadeaux invités', pct: 2 },
    { name: 'Cérémonie & administratif', pct: 1 },
    { name: 'Imprévus', pct: 5 },
    { name: 'Voyage de noces', pct: 0 },
    { name: 'Location matériel & mobilier', pct: 0 },
    { name: 'Chapiteau, sanitaires & électricité', pct: 0 },
    { name: 'Wedding planner / coordination', pct: 0 },
    { name: 'Officiant & cérémonie', pct: 0 },
    { name: 'Enfants (animation, baby-sitting)', pct: 0 },
    { name: 'Cadeaux cortège & parents', pct: 0 },
    { name: 'Pourboires & repas prestataires', pct: 0 },
    { name: 'Frais administratifs (notaire, traductions)', pct: 0 },
    { name: 'Assurances', pct: 0 },
    { name: 'Bien-être & beauté avant le mariage', pct: 0 },
    { name: 'Frais d\'envoi', pct: 0 },
    { name: 'Week-end (dîner de bienvenue, brunch)', pct: 0 },
    { name: 'Sécurité & autorisations (SACEM…)', pct: 0 },
  ],

  vendorCats: ['Lieu de réception', 'Traiteur', 'Photographe', 'Vidéaste', 'DJ / Musiciens', 'Fleuriste', 'Robe',
    'Costume', 'Coiffure & maquillage', 'Alliances', 'Pâtissier', 'Faire-part / papeterie', 'Officiant',
    'Location matériel', 'Décoration', 'Transport', 'Hébergement', 'Animation', 'Wedding planner', 'Coordinateur jour J', 'Chapiteau & structures',
    'Sanitaires mobiles', 'Sonorisation & éclairage', 'Bar, barman & caviste', 'Autocar & navettes', 'Baby-sitting & animation enfants', 'Photobooth',
    'Calligraphe', 'Artificier', 'Notaire', 'Traducteur assermenté', 'Barbier', 'Voiturier & sécurité', 'Autre'],

  vendorToBudget: {
    'Lieu de réception': 'Lieu de réception', 'Traiteur': 'Traiteur & boissons', 'Photographe': 'Photo & vidéo',
    'Vidéaste': 'Photo & vidéo', 'DJ / Musiciens': 'Musique & animation', 'Fleuriste': 'Fleurs & déco',
    'Robe': 'Tenues & beauté', 'Costume': 'Tenues & beauté', 'Coiffure & maquillage': 'Tenues & beauté',
    'Alliances': 'Alliances & bijoux', 'Pâtissier': 'Gâteau & desserts', 'Faire-part / papeterie': 'Papeterie',
    'Officiant': 'Cérémonie & administratif', 'Location matériel': 'Fleurs & déco', 'Décoration': 'Fleurs & déco',
    'Transport': 'Transport', 'Hébergement': 'Hébergement', 'Animation': 'Musique & animation',
    'Wedding planner': 'Wedding planner / coordination', 'Coordinateur jour J': 'Wedding planner / coordination',
    'Chapiteau & structures': 'Chapiteau, sanitaires & électricité', 'Sanitaires mobiles': 'Chapiteau, sanitaires & électricité',
    'Sonorisation & éclairage': 'Musique & animation', 'Bar, barman & caviste': 'Traiteur & boissons', 'Autocar & navettes': 'Transport',
    'Baby-sitting & animation enfants': 'Enfants (animation, baby-sitting)', 'Photobooth': 'Musique & animation', 'Calligraphe': 'Papeterie',
    'Artificier': 'Sécurité & autorisations (SACEM…)', 'Notaire': 'Frais administratifs (notaire, traductions)',
    'Traducteur assermenté': 'Frais administratifs (notaire, traductions)', 'Barbier': 'Tenues & beauté', 'Voiturier & sécurité': 'Sécurité & autorisations (SACEM…)',
    'Autre': 'Imprévus',
  },

  vendorStatus: [
    ['idea', 'Repéré'], ['contacted', 'Contacté'], ['quote', 'Devis reçu'], ['meeting', 'RDV prévu'],
    ['booked', 'Réservé'], ['deposit', 'Acompte versé'], ['paid', 'Soldé'], ['rejected', 'Écarté'],
  ],

  roles: ['Témoin', 'Coordinateur jour J', 'Demoiselle d\'honneur', 'Garçon d\'honneur', 'Enfant d\'honneur', 'Officiant',
    'Maître de cérémonie', 'Parent', 'Autre'],

  roleMissions: {
    'Témoin': ['Signer le registre à la mairie', 'Organiser l\'EVJF / EVG', 'Préparer un discours',
      'Coordonner les animations avec le DJ', 'Garder les alliances', 'Être le contact des prestataires le jour J'],
    'Demoiselle d\'honneur': ['Aider aux préparatifs du matin', 'Gérer le kit de secours', 'Aider avec la robe et la traîne'],
    'Garçon d\'honneur': ['Accueillir et placer les invités', 'Aider à l\'installation de la déco'],
    'Enfant d\'honneur': ['Porter les alliances', 'Lancer les pétales'],
    'Officiant': ['Écrire la cérémonie avec les mariés', 'Répétition de la cérémonie', 'Recevoir l\'attestation de mariage civil'],
    'Coordinateur jour J': ['Être le référent des prestataires', 'Tenir le programme minute par minute', 'Gérer le plan B météo', 'Superviser installation et démontage'],
    'Maître de cérémonie': ['Tenir le timing de la soirée', 'Annoncer les temps forts'],
  },

  guestTypes: ['Adulte', 'Enfant', 'Bébé'],
  meals: ['', 'Viande', 'Poisson', 'Végétarien', 'Vegan', 'Menu enfant', 'Sans repas (bébé)'],
  shuttles: ['', 'Aller + retour 1h', 'Aller + retour 2h', 'Aller + retour 4h', 'Aller seulement', 'Retour 1h', 'Retour 2h', 'Retour 4h', 'Pas besoin'],
  seatFlags: ['Mobilité réduite (PMR)', 'Près de la sortie', 'Loin des enceintes', 'Près de la piste', 'Chaise haute'],
  guestEvents: ['Cérémonie', 'Vin d\'honneur', 'Dîner', 'Brunch'],
  diets: ['Aucun', 'Végétarien', 'Vegan', 'Sans gluten', 'Sans lactose', 'Halal', 'Casher', 'Allergie (voir notes)'],
  rsvp: [['pending', 'En attente'], ['yes', 'Confirmé'], ['no', 'Décliné']],

  decoZones: ['Cérémonie', 'Vin d\'honneur', 'Salle de réception', 'Tables', 'Extérieur', 'Papeterie', 'Cadeaux invités', 'Autre'],
  decoStatus: [['idea', 'Idée'], ['tobuy', 'À acheter'], ['ordered', 'Commandé'], ['bought', 'Acheté'],
    ['diy', 'DIY à faire'], ['done', 'Prêt'], ['rent', 'À louer']],

  noteTags: ['Idée', 'Inspiration', 'À discuter', 'Discours & vœux', 'Musique', 'Surprise', 'Autre'],

  /* Statuts d'une tâche (et des éléments des modules personnalisés) */
  taskStatus: [['todo', 'À faire'], ['doing', 'En cours'], ['waiting', 'En attente d\'un tiers'], ['review', 'À valider'],
    ['done', 'Validé'], ['skip', 'Non concerné']],

  /* Modèles de modules personnalisés — un clic pour démarrer avec la check-list d'un wedding planner */
  moduleTemplates: [
    { name: 'Dossier mairie', emoji: '🏛️', desc: 'Pièces à fournir et démarches du mariage civil.', items: [
      'Choisir la commune (domicile ou résidence d\'un des époux ou d\'un parent)', 'Réserver la date auprès de la mairie',
      'Retirer la liste des pièces à fournir', 'Acte de naissance de moins de 3 mois — époux 1', 'Acte de naissance de moins de 3 mois — époux 2',
      'Justificatifs de domicile (pas de facture mobile ni RIB)', 'Pièces d\'identité des époux', 'Infos et pièces d\'identité des témoins (2 à 4)',
      'Certificat du notaire (si contrat de mariage)', 'Déposer le dossier complet', 'Audition préalable', 'Publication des bans (10 jours)',
      'Récupérer le livret de famille'] },
    { name: 'EVJF / EVG', emoji: '🥂', desc: 'Organisé par les témoins et la famille.', vis: 'family', items: [
      'Fixer la date', 'Lister les invités', 'Choisir les activités', 'Réserver l\'hébergement', 'Ouvrir une cagnotte', 'Préparer les surprises et les jeux'] },
    { name: 'Cérémonie religieuse', emoji: '⛪', desc: 'Préparation, documents et déroulé.', items: [
      'S\'inscrire à la paroisse (6 à 12 mois avant)', 'Rencontrer le prêtre / l\'officiant', 'Préparation au mariage (rencontres)',
      'Actes de baptême récents', 'Choisir les lectures et les chants', 'Rédiger le livret de messe', 'Musiciens / chorale', 'Quête et offrande'] },
    { name: 'Cérémonie laïque', emoji: '🕊️', desc: 'Déroulé, intervenants et rituel.', items: [
      'Choisir l\'officiant', 'Écrire le déroulé', 'Choisir les intervenants et leurs textes', 'Choisir un rituel symbolique',
      'Musiques d\'entrée et de sortie', 'Installation : chaises, arche, sonorisation', 'Répétition'] },
    { name: 'Brunch du lendemain', emoji: '🥐', desc: 'Le lendemain du mariage.', items: [
      'Choisir le lieu', 'Menu / traiteur', 'Liste des invités au brunch', 'Déco simple', 'Navettes ou covoiturage'] },
    { name: 'Logistique invités', emoji: '🚐', desc: 'Hébergements, navettes, retours de nuit.', items: [
      'Lister les hébergements proches', 'Bloquer des chambres', 'Organiser une navette aller', 'Organiser les retours de nuit',
      'Partager les infos pratiques aux invités'] },
    { name: 'Voyage de noces', emoji: '✈️', desc: 'Destination, réservations, formalités.', items: [
      'Choisir la destination', 'Vérifier passeports et visas', 'Réserver les vols', 'Réserver les hébergements',
      'Assurance voyage', 'Vaccins / santé', 'Cagnotte voyage de noces'] },
    { name: 'Liste de mariage', emoji: '🎁', desc: 'Cadeaux et cagnotte.', items: [
      'Choisir la plateforme ou la cagnotte', 'Lister les souhaits', 'Partager le lien aux invités', 'Suivre les cadeaux reçus', 'Envoyer les remerciements'] },
    { name: 'Animations & jeux', emoji: '🎲', desc: 'Moments forts et surprises.', items: [
      'Livre d\'or', 'Photobooth', 'Jeux du vin d\'honneur', 'Ordre des discours', 'Surprise des témoins', 'Animation enfants'] },
    { name: 'Playlist', emoji: '🎵', desc: 'Les musiques clés à transmettre au DJ.', items: [
      'Entrée à la mairie', 'Entrée de la cérémonie', 'Sortie de la cérémonie', 'Vin d\'honneur', 'Entrée dans la salle',
      'Ouverture du bal', 'Arrivée du gâteau', 'Musiques à ne pas passer'] },
    { name: 'Kit de secours jour J', emoji: '🧰', desc: 'La trousse à confier à un témoin.', items: [
      'Épingles à nourrice et kit couture', 'Mouchoirs', 'Pansements anti-ampoules', 'Paracétamol', 'Déodorant et parfum',
      'Retouches maquillage', 'Ballerines de rechange', 'Chargeur et batterie externe', 'Parapluies', 'Eau et collation',
      'Scotch double face et ciseaux', 'Briquet / allumettes', 'Enveloppes de paiement des prestataires'] },
    { name: 'Photos de groupe', emoji: '📸', desc: 'La liste à remettre au photographe.', items: [
      'Mariés + parents', 'Mariés + frères et sœurs', 'Famille côté 1', 'Famille côté 2', 'Témoins', 'Amis', 'Photo de tous les invités'] },
  ],

  /* Visibilité d'un élément selon le profil (mariés / famille) */
  visibility: [['all', 'Tout le monde'], ['couple', 'Les mariés uniquement'], ['family', 'La famille uniquement (surprise)']],

  /* Modules que les mariés peuvent masquer à la famille */
  hideable: [['budget', 'Budget'], ['venues', 'Lieux'], ['vendors', 'Prestataires'], ['guests', 'Invités'], ['tables', 'Plan de table'], ['notes', 'Notes & idées']],

  tableShapes: [['round', 'Ronde'], ['rect', 'Rectangulaire'], ['honor', 'Table d\'honneur (un seul côté)']],

  /* Comparateur de lieux */
  venueStatus: [['toVisit', 'À visiter'], ['visited', 'Visité'], ['fav', 'Favori'], ['option', 'Option posée'],
    ['booked', 'Réservé'], ['rejected', 'Écarté']],
  /* Appréciation d'un lieu (reprend les couleurs de votre fichier Excel) */
  venueFeel: [['love', 'On aime beaucoup'], ['like', 'On aime'], ['miss1', 'Il manque 1 critère'], ['miss2', 'Il manque 2 critères'], ['', 'Pas encore d\'avis']],
  departments: [['84', 'Vaucluse'], ['30', 'Gard'], ['13', 'Bouches-du-Rhône'], ['07', 'Ardèche']],
  venueCriteria: ['Cadre & coup de cœur', 'Capacité', 'Budget', 'Accès & parking', 'Hébergement', 'Plan B pluie', 'Liberté (traiteur, horaires)'],
  catering: ['', 'Libre', 'Liste imposée', 'Traiteur imposé', 'Inclus dans le lieu'],
  venueQuestions: [
    'La date est-elle disponible ? Peut-on poser une option, combien de temps ?',
    'Capacité assise pour le dîner et debout pour le vin d\'honneur ?',
    'Que comprend le prix (tables, chaises, nappes, vaisselle, ménage) ?',
    'Traiteur libre ou imposé ? Droit de bouchon ?',
    'Heure de fin de soirée, contraintes de bruit, limiteur de son ?',
    'Quel plan B en cas de pluie ?',
    'Combien de couchages sur place ou à proximité ?',
    'Accès dès la veille pour installer la déco ? Rangement le lendemain ?',
    'Parking, accès PMR, navettes possibles ?',
    'Conditions d\'acompte, d\'annulation et de caution ?',
  ],

  tips: [
    { min: 12, text: 'Commencez par les 3 piliers : date, budget et nombre d\'invités. Tout le reste en découle.' },
    { min: 9, text: 'Les meilleurs prestataires (photographe, traiteur, DJ) se réservent 12 à 18 mois à l\'avance. Ne tardez pas.' },
    { min: 6, text: 'Envoyez vos save-the-date maintenant, surtout si des invités doivent voyager.' },
    { min: 3, text: 'Pensez au dossier de mariage en mairie : il se dépose généralement 2 à 3 mois avant la date.' },
    { min: 1, text: 'Relancez les invités sans réponse et commencez le plan de table dès que vous avez 80 % des réponses.' },
    { min: 0.26, text: 'Envoyez le programme du jour J à tous les prestataires et aux témoins. Désignez un contact unique.' },
    { min: 0.01, text: 'Préparez les enveloppes de paiement et le kit de secours. Et dormez !' },
    { min: 0, text: 'Aujourd\'hui, on profite. Tout est prêt, déléguez tout le reste.' },
    { min: -Infinity, text: 'Pensez aux remerciements dans le mois qui suit et récupérez les photos.' },
  ],
};

const DEFAULT_TASKS = [
  // [titre, catégorie, mois avant]
  ['Fixer la date et la saison', 'Essentiel', 15],
  ['Définir le budget global et qui participe', 'Budget', 15],
  ['Établir une première liste d\'invités', 'Invités', 14],
  ['Choisir le style et le thème du mariage', 'Déco & thème', 14],
  ['Visiter et réserver le lieu de réception', 'Lieu & réception', 13],
  ['Choisir le type de cérémonie (civile, religieuse, laïque)', 'Cérémonie', 13],
  ['Choisir la commune du mariage civil et réserver la date en mairie', 'Administratif', 12],
  ['Souscrire une assurance annulation / vérifier la RC du lieu', 'Budget', 10],
  ['Demander aux témoins', 'Cortège', 12],
  ['Réserver le traiteur', 'Prestataires', 12],
  ['Réserver le photographe', 'Prestataires', 12],
  ['Réserver le vidéaste', 'Prestataires', 11],
  ['Réserver DJ / musiciens', 'Prestataires', 11],
  ['Envoyer les save-the-date', 'Invités', 10],
  ['Trouver l\'officiant (cérémonie laïque / religieuse)', 'Cérémonie', 10],
  ['Commencer la recherche de la robe', 'Tenues & beauté', 10],
  ['Créer le site / la liste de mariage', 'Invités', 9],
  ['Réserver le fleuriste', 'Prestataires', 9],
  ['Bloquer des hébergements pour les invités', 'Logistique', 12],
  ['Commander la robe', 'Tenues & beauté', 8],
  ['Débuter la préparation au mariage religieux', 'Cérémonie', 8],
  ['Choisir les tenues du cortège', 'Cortège', 7],
  ['Réserver le voyage de noces', 'Voyage de noces', 7],
  ['Choisir les faire-part', 'Déco & thème', 6],
  ['Choisir le costume', 'Tenues & beauté', 6],
  ['Réserver coiffure & maquillage', 'Tenues & beauté', 6],
  ['Choisir les alliances', 'Essentiel', 5],
  ['Prévoir le transport (voiture, navettes)', 'Logistique', 8],
  ['Envoyer les faire-part', 'Invités', 4],
  ['Commander le gâteau / la pièce montée', 'Prestataires', 4],
  ['RDV notaire pour le contrat de mariage (si souhaité)', 'Administratif', 4],
  ['Demander le congé mariage à l\'employeur (4 jours)', 'Administratif', 4],
  ['Collecter les infos et pièces d\'identité des témoins', 'Administratif', 3.5],
  ['Commander les actes de naissance (moins de 3 mois au dépôt)', 'Administratif', 3],
  ['Dégustation et choix du menu', 'Lieu & réception', 3],
  ['Retirer le dossier de mariage en mairie', 'Administratif', 3.5],
  ['Déposer le dossier complet en mairie', 'Administratif', 2.5],
  ['Lancer les DIY de déco', 'Déco & thème', 3],
  ['Acheter les cadeaux invités', 'Déco & thème', 3],
  ['Organiser animations et jeux', 'Jour J', 3],
  ['Essai coiffure & maquillage', 'Tenues & beauté', 2],
  ['Écrire les vœux et préparer les discours', 'Cérémonie', 2],
  ['Choisir les musiques clés (entrée, ouverture de bal)', 'Jour J', 2],
  ['Relancer les invités sans réponse', 'Invités', 1.5],
  ['Audition préalable en mairie (si demandée)', 'Administratif', 1.8],
  ['Vérifier la publication des bans', 'Administratif', 1.2],
  ['Prévenir le voisinage du lieu', 'Logistique', 0.5],
  ['Faire le plan de table', 'Invités', 1],
  ['Donner le nombre définitif au traiteur', 'Lieu & réception', 1],
  ['Finaliser le programme du jour J et l\'envoyer', 'Jour J', 1],
  ['Dernier essayage des tenues', 'Tenues & beauté', 0.6],
  ['Briefer les témoins sur leurs missions', 'Cortège', 0.5],
  ['Préparer les enveloppes de paiement des prestataires', 'Budget', 0.25],
  ['Confirmer horaires et adresses avec chaque prestataire', 'Prestataires', 0.2],
  ['Préparer le kit de secours du jour J', 'Jour J', 0.15],
  ['Répétition de la cérémonie', 'Cérémonie', 0.05],
  ['Préparer les valises du voyage de noces', 'Voyage de noces', 0.05],
  ['Profiter de chaque instant', 'Jour J', 0],
  ['Faire nettoyer la robe et rendre les locations', 'Après', -0.3],
  ['Envoyer les remerciements', 'Après', -1],
  ['Récupérer et trier les photos', 'Après', -2],
  ['Démarches de nom d\'usage (si souhaité)', 'Après', -1],
  ['Commander des copies de l\'acte de mariage', 'Après', -0.5],
  ['Prévenir impôts, banque, mutuelle, CAF et employeur', 'Après', -1.5],
  ['Laisser des avis aux prestataires', 'Après', -1],
];

const DEFAULT_DAYOF = [
  ['09:00', 'Préparatifs — coiffure & maquillage', ''],
  ['10:30', 'Préparatifs du marié', ''],
  ['12:30', 'Séance photo « first look »', ''],
  ['14:00', 'Cérémonie civile', 'Mairie'],
  ['15:30', 'Cérémonie religieuse / laïque', ''],
  ['17:00', 'Vin d\'honneur', ''],
  ['17:45', 'Photos de groupe', ''],
  ['19:30', 'Entrée des mariés dans la salle', ''],
  ['20:00', 'Dîner', ''],
  ['22:30', 'Ouverture du bal', ''],
  ['23:30', 'Gâteau / pièce montée', ''],
  ['04:00', 'Fin de soirée', ''],
];

const Defaults = {
  settings() {
    return {
      p1: 'Anatole', p2: 'Agathe', lastName: 'Bergeron', date: '', time: '', budget: 0, guestTarget: 0,
      mairieName: '', mairieAddr: '', mairieTime: '',
      ceremonyType: '', ceremonyPlace: '', ceremonyAddr: '', ceremonyTime: '',
      receptionPlace: '', receptionAddr: '', weatherCity: '',
      theme: '', palette: [], moodboard: [], useTheme: true,
      familyHidden: 'budget', hiddenModules: '', budgetSplit: [],
    };
  },
  create() {
    return {
      settings: Defaults.settings(),
      tasks: [
        ...DEFAULT_TASKS.map(([title, cat, months], i) => ({
          id: 't' + i.toString(36) + uid(), title, cat, months, status: 'todo', done: false, who: 'both', notes: '', vis: 'all',
        })),
        // étapes validées après l'audit (identifiants fixes, voir js/tasks-extra.js)
        ...(typeof EXTRA_TASKS === 'undefined' ? [] : EXTRA_TASKS.map((t) => ({
          id: t.id, title: t.title, cat: t.cat, months: t.months, why: t.why, status: 'todo', done: false, who: 'both', notes: '', vis: 'all',
        }))),
      ],
      guests: [],
      expenses: [],
      vendors: [],
      party: [],
      tables: [],
      deco: [],
      dayof: DEFAULT_DAYOF.map(([time, title, place], i) => ({ id: 'd' + i + uid(), time, title, place, who: '', notes: '' })),
      notes: [],
      venues: [],
      modules: [],
      items: [],
      comments: [],
    };
  },
};

const COLLECTIONS = ['tasks', 'guests', 'expenses', 'vendors', 'party', 'tables', 'deco', 'dayof', 'notes', 'venues', 'modules', 'items', 'comments'];
