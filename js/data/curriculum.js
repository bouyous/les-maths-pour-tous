/**
 * Programme officiel complet de l'Éducation nationale (CP → 3ème)
 * Chaque leçon dispose :
 *  - d'une version STANDARD conforme au niveau réel du Bulletin Officiel (BO),
 *  - d'une version ULIS simplifiée (case à cocher "ULIS" à droite de chaque niveau) :
 *    même notion du niveau, découpée en micro-étapes visuelles, nombres accessibles et quiz guidé.
 */

export const GRADES = [
  { id: 'ALL', label: 'Tout (CP → 3ème)', color: '#4f46e5' },
  { id: 'CP', label: 'CP', palier: 'Cycle 2', color: '#10b981' },
  { id: 'CE1', label: 'CE1', palier: 'Cycle 2', color: '#059669' },
  { id: 'CE2', label: 'CE2', palier: 'Cycle 2', color: '#0ea5e9' },
  { id: 'CM1', label: 'CM1', palier: 'Cycle 3', color: '#0284c7' },
  { id: 'CM2', label: 'CM2', palier: 'Cycle 3', color: '#f59e0b' },
  { id: '6ème', label: '6ème', palier: 'Cycle 3', color: '#ec4899' },
  { id: '5ème', label: '5ème', palier: 'Cycle 4', color: '#8b5cf6' },
  { id: '4ème', label: '4ème ★', palier: 'Cycle 4', color: '#4f46e5' },
  { id: '3ème', label: '3ème (Brevet)', palier: 'Cycle 4', color: '#e11d48' }
];

const G_COLOR = Object.fromEntries(GRADES.map(g => [g.id, g.color]));
const G_PALIER = Object.fromEntries(GRADES.map(g => [g.id, g.palier || 'Programme BO']));

/** Helper to keep curriculum concise while preserving full CPA + ULIS + Video + Quiz */
function makeLesson({
  id, grade, emoji, title, hook, durationSec = 20, method, brique, labLink = null,
  cpa, neuroTip, videoScript, quiz, ulis
}) {
  return {
    id,
    grade,
    palier: G_PALIER[grade],
    color: G_COLOR[grade],
    emoji,
    title,
    hook,
    durationSec,
    method,
    brique,
    labLink,
    cpa,
    neuroTip,
    videoScript: videoScript || defaultVideoScript(title, cpa),
    quiz,
    ulis: ulis || {
      hook: `Version guidée ULIS : ${hook}`,
      cpa,
      neuroTip,
      quiz
    }
  };
}

function defaultVideoScript(title, cpa) {
  return [
    { duration: 5, caption: title, voice: `${title}. Voyons la logique ensemble.`, visual: 'concept_card', params: { step: 0, text: title } },
    { duration: 5, caption: cpa.concrete, voice: cpa.concrete, visual: 'concept_card', params: { step: 1, text: cpa.concrete } },
    { duration: 5, caption: cpa.pictorial, voice: cpa.pictorial, visual: 'concept_card', params: { step: 2, text: cpa.pictorial } },
    { duration: 5, caption: cpa.abstract, voice: cpa.abstract, visual: 'concept_card', params: { step: 3, text: cpa.abstract } }
  ];
}

export const LESSONS = [
  // ===========================================================================
  // CP (Cycle 2)
  // ===========================================================================
  makeLesson({
    id: 'cp-amis-10',
    grade: 'CP',
    emoji: '🧩',
    title: 'Compléments à 10 & passage à la dizaine',
    hook: 'Décomposer 8 + 5 en (8 + 2) + 3 pour calculer mentalement sans doigts.',
    durationSec: 18,
    method: '🇸🇬 Singapour • Passage par 10',
    brique: 'Calcul mental & bases',
    cpa: {
      concrete: 'Une boîte de 10 œufs contient 8 œufs. Il manque 2 œufs pour la remplir.',
      pictorial: 'Pour 8 + 5, on prend 2 dans le 5 pour faire 10, il reste 3 : 10 + 3 = 13.',
      abstract: '8 + 5 = (8 + 2) + 3 = 13. Les duos du 10 : 9+1, 8+2, 7+3, 6+4, 5+5.'
    },
    neuroTip: 'Passer par 10 libère la mémoire de travail et évite de recompter 1 par 1.',
    videoScript: [
      { duration: 4.5, caption: 'Faire 8 + 5 sans compter sur ses doigts ? Facile !', voice: 'Faire huit plus cinq sans compter sur ses doigts ? Regarde la logique.', visual: 'tenframe', params: { a: 8, b: 5, step: 0 } },
      { duration: 4.5, caption: '8 adore son ami du 10 : il lui manque juste 2.', voice: 'Huit est tout proche de dix. Il lui manque juste deux pour faire une boîte complète.', visual: 'tenframe', params: { a: 8, b: 5, step: 1 } },
      { duration: 4.5, caption: 'On pique 2 au 5 → on a 10, et il reste 3 !', voice: 'On prend deux dans le cinq. Ça remplit dix, et il reste trois à côté.', visual: 'tenframe', params: { a: 8, b: 5, step: 2 } },
      { duration: 4.5, caption: '10 + 3 = 13 !', voice: 'Dix plus trois égale treize !', visual: 'tenframe', params: { a: 8, b: 5, step: 3 } }
    ],
    quiz: [
      { q: 'Calcule en passant par 10 : 8 + 7 = ?', options: ['14', '15', '16'], answer: 1, hint: '8 + 2 = 10, il reste 5 dans le 7 → 10 + 5 = 15.' },
      { q: 'Quel est le complément à 10 de 6 ?', options: ['3', '4', '5'], answer: 1, hint: '6 + 4 = 10 !' }
    ],
    ulis: {
      hook: 'Les 5 paires d’amis qui font toujours 10.',
      cpa: {
        concrete: 'Compte sur tes deux mains : si tu lèves 7 doigts, combien restent pliés ? 3 !',
        pictorial: '7 + 3 = 10. Pour 7 + 4, on fait d’abord 10, puis +1 = 11.',
        abstract: 'Retiens juste : 9+1, 8+2, 7+3, 6+4, 5+5 = 10.'
      },
      neuroTip: 'Utilise la couleur bleue pour le paquet de 10 et verte pour ce qui dépasse.',
      quiz: [
        { q: 'Quel nombre manque : 8 + ? = 10', options: ['1', '2', '3'], answer: 1, hint: 'Après 8 : 9, 10 → il manque 2 !' },
        { q: '10 + 4 = ?', options: ['14', '40', '15'], answer: 0, hint: 'Une dizaine et 4 unités = 14.' }
      ]
    }
  }),

  makeLesson({
    id: 'cp-doubles-moities',
    grade: 'CP',
    emoji: '👯',
    title: 'Doubles, moitiés & nombres jusqu’à 100',
    hook: 'Connaître les doubles (6+6, 7+7, 8+8) accélère tous les calculs.',
    method: '🇫🇮 Finlande • Symétrie visuelle',
    brique: 'Calcul mental & bases',
    cpa: {
      concrete: 'Deux boîtes identiques de 6 œufs = 12 œufs. La moitié de 12, c’est 6.',
      pictorial: 'Pour 6 + 7 (presque-double), fais 6 + 6 = 12, puis + 1 = 13.',
      abstract: 'Double de n = n + n. Moitié de 14 = 7 car 7 + 7 = 14.'
    },
    neuroTip: 'Les presque-doubles (7+8 = 7+7+1) sont 2 fois plus rapides que le comptage.',
    quiz: [
      { q: 'Calcule 7 + 8 grâce au double de 7 :', options: ['14', '15', '16'], answer: 1, hint: '7 + 7 = 14, plus 1 = 15.' },
      { q: 'Quelle est la moitié de 18 ?', options: ['8', '9', '10'], answer: 1, hint: '9 + 9 = 18.' }
    ]
  }),

  makeLesson({
    id: 'cp-geometrie-solides',
    grade: 'CP',
    emoji: '🔺',
    title: 'Figures planes & repérage dans l’espace',
    hook: 'Reconnaître carré, rectangle, triangle et cercle par leurs propriétés.',
    method: '🇸🇬 Manipulation visuelle',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Un carré a 4 côtés égaux et 4 coins droits. Un triangle a 3 côtés et 3 sommets.',
      pictorial: 'Compte toujours les sommets (les pointes) pour identifier la figure.',
      abstract: 'Triangle = 3 côtés • Quadrilatère (carré, rectangle) = 4 côtés.'
    },
    neuroTip: 'Tri-angle = 3 angles. Quadri-latère = 4 côtés.',
    quiz: [
      { q: 'Combien de côtés égaux possède un carré ?', options: ['2', '3', '4'], answer: 2, hint: 'Les 4 côtés du carré ont exactement la même longueur.' },
      { q: 'Une figure avec 3 sommets est un :', options: ['Carré', 'Triangle', 'Rectangle'], answer: 1, hint: 'Tri = trois !' }
    ]
  }),

  makeLesson({
    id: 'cp-monnaie-heure-mesures',
    grade: 'CP',
    emoji: '🪙',
    title: 'Monnaie (euros), lire l’heure & comparer des longueurs',
    hook: 'Payer en pièces et billets, lire l’heure pile et la demi-heure, mesurer en cm.',
    method: '🇸🇬 Vie quotidienne concrète',
    brique: 'Proportionnalité & Pourcentages',
    cpa: {
      concrete: 'Pour payer 13 €, tu prends 1 billet de 10 €, 1 pièce de 2 € et 1 pièce de 1 €.',
      pictorial: 'Sur une horloge : la petite aiguille montre les HEURES, la grande montre les MINUTES (en haut = heure pile, en bas = et demie).',
      abstract: 'Pour mesurer avec une règle, on place toujours le 0 (pas le bord de la règle !) au début du segment.'
    },
    neuroTip: 'Petite aiguille = mot court (Heure). Grande aiguille = mot long (Minute) !',
    quiz: [
      { q: 'La petite aiguille est sur le 4 et la grande est tout en haut sur le 12. Quelle heure est-il ?', options: ['4 heures', '12 heures 20', '4 heures et demie'], answer: 0, hint: 'Grande aiguille sur le 12 = heure pile → 4 heures !' },
      { q: 'Combien font 1 billet de 10 € + 2 pièces de 2 € + 1 pièce de 1 € ?', options: ['13 €', '15 €', '14 €'], answer: 1, hint: '10 + 4 + 1 = 15 €.' }
    ]
  }),

  // ===========================================================================
  // CE1 (Cycle 2)
  // ===========================================================================
  makeLesson({
    id: 'ce1-retenue-dizaines',
    grade: 'CE1',
    emoji: '🧱',
    title: 'Numération jusqu’à 1 000 & addition posée à retenue',
    hook: 'Centaines, dizaines, unités : comprendre la retenue sans jamais la subir.',
    durationSec: 20,
    method: '🇸🇬 Montessori / Singapour • Base 10',
    brique: 'Calcul mental & bases',
    cpa: {
      concrete: '10 cubes = 1 barre (dizaine). 10 barres = 1 plaque (centaine).',
      pictorial: '247 + 165 : on aligne U sous U, D sous D, C sous C. 7+5=12 → j’écris 2, je retiens 1 dizaine.',
      abstract: '247 + 165 = 412. Chaque colonne ne peut contenir qu’un seul chiffre (0 à 9).'
    },
    neuroTip: 'Code couleur constant : Vert = Unités, Bleu = Dizaines, Rouge = Centaines.',
    videoScript: [
      { duration: 5, caption: '27 + 15 : séparons les Dizaines (bleu) et les Unités (vert).', voice: 'Pour additionner vingt-sept et quinze, sépare les dizaines en bleu et les unités en vert.', visual: 'base10', params: { step: 0 } },
      { duration: 5, caption: 'Unités : 7 + 5 = 12. Trop grand pour rester en petits cubes !', voice: 'Sept plus cinq font douze. Dès qu’on atteint dix, on fabrique une barre de dix !', visual: 'base10', params: { step: 1 } },
      { duration: 5, caption: '10 cubes fusionnent en 1 barre bleue (= la retenue !).', voice: 'Dix cubes verts fusionnent en une nouvelle barre bleue : c’est ça la retenue !', visual: 'base10', params: { step: 2 } },
      { duration: 5, caption: 'Résultat : 4 barres bleues + 2 cubes verts = 42 !', voice: 'Au final : quatre dizaines et deux unités, ça fait quarante-deux !', visual: 'base10', params: { step: 3 } }
    ],
    quiz: [
      { q: 'Calcule : 248 + 135 = ?', options: ['373', '383', '393'], answer: 1, hint: '8+5=13 (je pose 3, retiens 1) ; 4+3+1=8 ; 2+1=3 → 383.' },
      { q: 'Dans 742, que vaut le chiffre 4 ?', options: ['4', '40', '400'], answer: 1, hint: '4 est dans la colonne des dizaines → 40.' }
    ],
    ulis: {
      hook: '10 petits cubes verts se transforment en 1 barre bleue de 10.',
      cpa: {
        concrete: '10 pièces de 1 € = 1 billet de 10 €.',
        pictorial: '27 + 15 : 7 + 5 = 12 → 1 barre bleue en plus et 2 cubes verts.',
        abstract: '27 + 15 = 42.'
      },
      neuroTip: 'Entoure toujours la retenue en bleu au-dessus des dizaines pour ne pas l’oublier.',
      quiz: [
        { q: 'Calcule : 28 + 14 = ?', options: ['32', '42', '44'], answer: 1, hint: '20 + 10 = 30 et 8 + 4 = 12 → 30 + 12 = 42.' }
      ]
    }
  }),

  makeLesson({
    id: 'ce1-soustraction-ecart',
    grade: 'CE1',
    emoji: '📏',
    title: 'Soustraction posée & écart sur la droite numérique',
    hook: 'La technique de la caissière : avancer du petit nombre vers le grand.',
    durationSec: 18,
    method: '🇫🇮 Finlande • Droite numérique',
    brique: 'Calcul mental & bases',
    labLink: 'elevator',
    cpa: {
      concrete: 'Un objet coûte 28 €, tu paies 50 €. La caissière complète : 28→30 (+2), puis 30→50 (+20) = 22 €.',
      pictorial: 'Fais des sauts vers les dizaines rondes sur la droite numérique.',
      abstract: '50 − 28 = 22. Et 83 − 47 : 47→50 (+3) →80 (+30) →83 (+3) = 36.'
    },
    neuroTip: 'Additionner vers l’avant divise par 3 les erreurs de retenue.',
    videoScript: [
      { duration: 4.5, caption: '50 − 28 ? Ne recule pas, avance de 28 jusqu’à 50 !', voice: 'Cinquante moins vingt-huit ? Ne recule pas ! Avance de vingt-huit jusqu’à cinquante.', visual: 'numberline_jump', params: { from: 28, mid: 30, to: 50, step: 0 } },
      { duration: 4.5, caption: 'Premier petit saut : de 28 à 30, ça fait +2.', voice: 'Premier petit saut jusqu’au nombre rond : de vingt-huit à trente, plus deux.', visual: 'numberline_jump', params: { from: 28, mid: 30, to: 50, step: 1 } },
      { duration: 4.5, caption: 'Grand saut : de 30 à 50, ça fait +20.', voice: 'Puis un grand saut facile : de trente à cinquante, plus vingt.', visual: 'numberline_jump', params: { from: 28, mid: 30, to: 50, step: 2 } },
      { duration: 4.5, caption: '2 + 20 = 22 ! Donc 50 − 28 = 22.', voice: 'Deux plus vingt égale vingt-deux.', visual: 'numberline_jump', params: { from: 28, mid: 30, to: 50, step: 3 } }
    ],
    quiz: [
      { q: 'Calcule : 100 − 67 = ?', options: ['33', '43', '37'], answer: 0, hint: '67→70 (+3), 70→100 (+30) = 33.' },
      { q: 'Calcule : 83 − 47 = ?', options: ['36', '46', '34'], answer: 0, hint: '47→50 (+3), 50→83 (+33) → 3 + 33 = 36.' }
    ]
  }),

  makeLesson({
    id: 'ce1-sens-multiplication',
    grade: 'CE1',
    emoji: '✖️',
    title: 'Sens de la multiplication & tables de 2, 3, 4, 5',
    hook: 'Multiplier, c’est une addition répétée ultra-rapide.',
    method: '🇸🇬 Singapour • Groupes égaux',
    brique: 'Multiplication & Division',
    labLink: 'multiply',
    cpa: {
      concrete: '4 paquets de 5 cartes = 5 + 5 + 5 + 5 = 4 × 5 = 20 cartes.',
      pictorial: 'Un quadrillage de 4 lignes et 5 colonnes contient 20 cases (et 4 × 5 = 5 × 4 !).',
      abstract: 'La multiplication est commutative : 3 × 8 = 8 × 3 = 24.'
    },
    neuroTip: 'Table de 5 : finit toujours par 0 ou 5. Table de 2 : toujours pair.',
    quiz: [
      { q: 'Quelle multiplication correspond à 4 + 4 + 4 + 4 + 4 ?', options: ['4 × 4', '5 × 4', '5 + 4'], answer: 1, hint: 'Il y a 5 fois le nombre 4 → 5 × 4 = 20.' },
      { q: 'Combien font 4 × 7 ?', options: ['24', '28', '32'], answer: 1, hint: 'Double de 7 = 14, encore le double = 28 !' }
    ]
  }),

  makeLesson({
    id: 'ce1-geometrie-angle-droit',
    grade: 'CE1',
    emoji: '📐',
    title: 'Alignement, milieu, angle droit (équerre) & mesures',
    hook: 'Repérer un angle droit avec l’équerre, trouver le milieu et convertir m/cm, kg/g.',
    method: '🇯🇵 Manipulation d’instruments',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Trois points sont alignés s’ils touchent tous le bord droit de la règle en même temps.',
      pictorial: 'Le milieu d’un segment de 8 cm est pile à 4 cm (la moitié). Un angle droit correspond au coin carré de l’équerre.',
      abstract: '1 m = 100 cm  •  1 kg = 1 000 g  •  1 heure = 60 minutes.'
    },
    neuroTip: 'Repère toujours l’angle droit de ton équerre avec une petite gommette de couleur !',
    quiz: [
      { q: 'Un segment mesure 10 cm. Où se trouve exactement son milieu ?', options: ['À 4 cm', 'À 5 cm', 'À 6 cm'], answer: 1, hint: 'La moitié de 10 cm, c’est 5 cm.' },
      { q: 'Combien de centimètres y a-t-il dans 2 mètres ?', options: ['20 cm', '200 cm', '2 000 cm'], answer: 1, hint: '1 m = 100 cm, donc 2 m = 200 cm.' }
    ]
  }),

  // ===========================================================================
  // CE2 (Cycle 2)
  // ===========================================================================
  makeLesson({
    id: 'ce2-multiplication-paquets',
    grade: 'CE2',
    emoji: '⚡',
    title: 'Tables complètes & multiplication posée à 2 chiffres',
    hook: 'Découper 7 × 8 ou 24 × 13 en rectangles faciles (méthode japonaise).',
    durationSec: 20,
    method: '🇯🇵 Japon • Découpage par aires',
    brique: 'Multiplication & Division',
    labLink: 'multiply',
    cpa: {
      concrete: '7 × 8 = 5 rangées de 8 (40) + 2 rangées de 8 (16) = 56.',
      pictorial: 'Pour 24 × 13 : on calcule (24 × 10 = 240) + (24 × 3 = 72) = 312 !',
      abstract: 'Multiplier par un nombre à 2 chiffres = multiplier par les unités + multiplier par les dizaines (avec un 0).'
    },
    neuroTip: 'Si tu maîtrises ×2, ×5 et ×10, tu peux reconstruire n’importe quelle multiplication !',
    videoScript: [
      { duration: 5, caption: 'Bloqué sur 7 × 8 ? Imagine un rectangle de 7 sur 8.', voice: 'Bloqué sur sept fois huit ? Dessine-le comme un rectangle de sept lignes sur huit colonnes.', visual: 'area_mult', params: { a: 7, b: 8, step: 0 } },
      { duration: 5, caption: 'Coupe le 7 en deux morceaux faciles : 5 et 2 !', voice: 'Coupe sept en deux nombres super faciles : cinq et deux.', visual: 'area_mult', params: { a: 7, b: 8, step: 1 } },
      { duration: 5, caption: '5 × 8 = 40 (facile !) et 2 × 8 = 16 (le double !).', voice: 'Cinq fois huit égale quarante. Deux fois huit égale seize.', visual: 'area_mult', params: { a: 7, b: 8, step: 2 } },
      { duration: 5, caption: 'Recolle les deux morceaux : 40 + 16 = 56 !', voice: 'Recolle les deux morceaux : quarante plus seize égale cinquante-six !', visual: 'area_mult', params: { a: 7, b: 8, step: 3 } }
    ],
    quiz: [
      { q: 'Calcule 14 × 12 en découpant (14 × 10) + (14 × 2) :', options: ['158', '168', '172'], answer: 1, hint: '140 + 28 = 168 !' },
      { q: 'Combien fait 8 × 7 ?', options: ['54', '56', '63'], answer: 1, hint: '(5 × 7) + (3 × 7) = 35 + 21 = 56.' }
    ],
    ulis: {
      hook: 'Astuce ULIS : coupe toujours les grandes tables en 5 + reste.',
      cpa: {
        concrete: '7 × 8 = (5 × 8) + (2 × 8).',
        pictorial: '40 + 16 = 56.',
        abstract: 'Pour ×9, fais ×10 puis enlève 1 fois le nombre !'
      },
      neuroTip: '6 × 9 = (6 × 10) − 6 = 60 − 6 = 54.',
      quiz: [
        { q: 'Calcule 6 × 9 grâce à 6 × 10 − 6 :', options: ['54', '56', '64'], answer: 0, hint: '60 − 6 = 54 !' }
      ]
    }
  }),

  makeLesson({
    id: 'ce2-division-partage',
    grade: 'CE2',
    emoji: '🍕',
    title: 'Division euclidienne : quotient et reste',
    hook: 'Partager équitablement et trouver ce qu’il reste.',
    durationSec: 18,
    method: '🇸🇬 Singapour • Partage en barres',
    brique: 'Multiplication & Division',
    labLink: 'multiply',
    cpa: {
      concrete: '29 cartes à partager entre 4 amis : chacun en a 7 (4×7 = 28) et il reste 1 carte.',
      pictorial: 'Dividende = (Diviseur × Quotient) + Reste, avec Reste < Diviseur.',
      abstract: '29 = (4 × 7) + 1. Le reste est TOUJOURS plus petit que le diviseur.'
    },
    neuroTip: 'Traduis toujours « 45 ÷ 6 » par « dans 45, combien de fois 6 ? ».',
    quiz: [
      { q: 'Dans 38 ÷ 5, quel est le quotient et le reste ?', options: ['Quotient 7, reste 3', 'Quotient 6, reste 8', 'Quotient 8, reste 2'], answer: 0, hint: '5 × 7 = 35, et 38 − 35 = 3.' },
      { q: 'Peut-on avoir un reste de 6 quand on divise par 5 ?', options: ['Oui', 'Non, jamais'], answer: 1, hint: 'S’il reste 6, on peut encore donner 1 de plus à chacun !' }
    ]
  }),

  makeLesson({
    id: 'ce2-mesures-heure',
    grade: 'CE2',
    emoji: '⏱️',
    title: 'Unités de longueur, masse & durées (h / min)',
    hook: 'Convertir m/cm/km et calculer une durée sans mélanger base 10 et base 60.',
    method: '🧠 Neurosciences • Tableaux de conversion',
    brique: 'Proportionnalité & Pourcentages',
    cpa: {
      concrete: '1 m = 100 cm, 1 km = 1 000 m, 1 kg = 1 000 g. Mais 1 heure = 60 minutes !',
      pictorial: 'De 14h45 à 16h10 : 14h45→15h00 (+15 min) →16h00 (+1h) →16h10 (+10 min) = 1h25.',
      abstract: 'Ne pose jamais une soustraction classique sur les heures : utilise les sauts vers l’heure ronde !'
    },
    neuroTip: 'Pour les durées, passe toujours par l’heure pile suivante (comme la technique de la caissière).',
    quiz: [
      { q: 'Combien de temps dure un film de 14h40 à 16h15 ?', options: ['1h35', '1h55', '2h25'], answer: 0, hint: '14h40→15h00 (20 min) + 1h15 = 1h35.' },
      { q: '3 km et 450 m, combien cela fait-il de mètres ?', options: ['345 m', '3 450 m', '34 500 m'], answer: 1, hint: '3 km = 3 000 m → 3 000 + 450 = 3 450 m.' }
    ]
  }),

  makeLesson({
    id: 'ce2-grands-nombres-fractions',
    grade: 'CE2',
    emoji: '🧊',
    title: 'Nombres jusqu’à 10 000, premières fractions & solides (cube, pavé)',
    hook: 'Lire/comparer les milliers, découvrir 1/2 et 1/4, et compter faces/arêtes/sommets.',
    method: '🇸🇬 Visuel 3D & base 10',
    brique: 'Calcul mental & bases',
    cpa: {
      concrete: 'Dans 4 582, le 4 vaut 4 milliers (4 000). On laisse toujours un espace entre les milliers et les centaines pour lire facilement.',
      pictorial: 'Un cube possède 6 faces carrées, 8 sommets (coins) et 12 arêtes (bords).',
      abstract: 'Premières fractions : 1/2 = une moitié, 1/4 = un quart (la moitié de la moitié).'
    },
    neuroTip: 'Pour lire un grand nombre sans bégayer, coupe-le par tranches de 3 chiffres en partant de la droite !',
    quiz: [
      { q: 'Combien de faces possède un cube (comme un dé) ?', options: ['4 faces', '6 faces', '8 faces'], answer: 1, hint: 'Un dé est numéroté de 1 à 6 : il a 6 faces !' },
      { q: 'Dans le nombre 7 340, quel est le chiffre des milliers ?', options: ['7', '3', '4'], answer: 0, hint: '7 340 = 7 milliers + 340.' }
    ]
  }),

  // ===========================================================================
  // CM1 (Cycle 3)
  // ===========================================================================
  makeLesson({
    id: 'cm1-fractions-sens',
    grade: 'CM1',
    emoji: '🍰',
    title: 'Fractions simples, décimales & placement sur une droite',
    hook: 'Comprendre 3/4, 7/4 (> 1) et les fractions décimales (dixièmes, centièmes).',
    durationSec: 20,
    method: '🇸🇬 Singapour • Barres & droite graduée',
    brique: 'Fractions & Décimaux',
    labLink: 'fractions',
    cpa: {
      concrete: '7/4 de pizza, c’est 1 pizza entière (4/4) + 3/4 d’une deuxième pizza !',
      pictorial: 'Le bas (dénominateur) coupe l’unité en parts égales. Si haut > bas, la fraction dépasse 1.',
      abstract: '7/4 = 1 + 3/4.  Et 3/10 = 0,3 (trois dixièmes).'
    },
    neuroTip: 'Piège évité : plus le dénominateur est grand, plus chaque part est petite (1/8 < 1/4).',
    videoScript: [
      { duration: 5, caption: 'Une fraction a 2 étages : le BAS découpe, le HAUT compte.', voice: 'Dans une fraction, retiens une seule règle : le bas découpe, le haut compte.', visual: 'fraction_intro', params: { num: 3, den: 4, step: 0 } },
      { duration: 5, caption: 'Dans 3/4 : le 4 en bas coupe la barre en 4 parts égales.', voice: 'Dans trois quarts, le quatre en bas coupe la barre en quatre parts identiques.', visual: 'fraction_intro', params: { num: 3, den: 4, step: 1 } },
      { duration: 5, caption: 'Le 3 en haut colorie 3 parts. C’est tout !', voice: 'Et le trois en haut dit qu’on prend trois de ces parts.', visual: 'fraction_intro', params: { num: 3, den: 4, step: 2 } },
      { duration: 5, caption: 'Attention : 1/8 est plus petit que 1/4 !', voice: 'Piège évité : un huitième est plus petit qu’un quart car on coupe en plus de morceaux !', visual: 'fraction_intro', params: { num: 3, den: 4, step: 3 } }
    ],
    quiz: [
      { q: 'Quelle écriture est égale à 9/4 ?', options: ['2 + 1/4', '1 + 5/4 seulement', '4 + 1/9'], answer: 0, hint: 'Dans 9, il y a 2 fois 4 (8) et il reste 1 quart → 2 + 1/4.' },
      { q: 'Quelle fraction est la plus grande ?', options: ['1/3', '1/6', '1/10'], answer: 0, hint: 'Partager en 3 donne des parts plus grosses qu’en 6 ou en 10.' }
    ],
    ulis: {
      hook: 'Version ULIS : le BAS découpe la barre, le HAUT compte les parts coloriées.',
      cpa: {
        concrete: 'Une barre de chocolat coupée en 4. Tu manges 3 carrés = 3/4.',
        pictorial: 'Le 4 en bas = 4 parts totales. Le 3 en haut = 3 parts prises.',
        abstract: '3/4 < 1 (il reste 1/4 non mangé).'
      },
      neuroTip: 'Dénominateur commence par D comme Dessous !',
      quiz: [
        { q: 'Dans 3/5, en combien de parts égales est coupé le gâteau ?', options: ['3', '5', '8'], answer: 1, hint: 'On regarde le chiffre du BAS : 5.' }
      ]
    }
  }),

  makeLesson({
    id: 'cm1-decimaux',
    grade: 'CM1',
    emoji: '💶',
    title: 'Nombres décimaux : comparer, encadrer & additionner',
    hook: 'Pourquoi 2,5 > 2,35 et comment aligner les virgules sans erreur.',
    durationSec: 20,
    method: '🧠 Ancrage Euros & Centimes',
    brique: 'Fractions & Décimaux',
    cpa: {
      concrete: '2,5 € = 2,50 € > 2,35 €. Les zéros à droite après la virgule ne changent pas la valeur.',
      pictorial: 'Pour additionner 12,4 + 3,75 : aligne les virgules et écris 12,40 + 3,75 = 16,15.',
      abstract: '12,4 + 3,75 = 16,15. Encadrement à l’unité : 16 < 16,15 < 17.'
    },
    neuroTip: 'Aligne toujours les virgules en colonne verticale comme un fil à plomb.',
    quiz: [
      { q: 'Calcule : 4,7 + 2,35 = ?', options: ['6,42', '7,05', '6,105'], answer: 1, hint: '4,70 + 2,35 = 7,05 !' },
      { q: 'Range du plus petit au plus grand : 3,2 ; 3,18 ; 3,09', options: ['3,09 < 3,18 < 3,2', '3,2 < 3,09 < 3,18', '3,09 < 3,2 < 3,18'], answer: 0, hint: 'En euros : 3,09 € < 3,18 € < 3,20 €.' }
    ]
  }),

  makeLesson({
    id: 'cm1-droites-perpendiculaires',
    grade: 'CM1',
    emoji: '📐',
    title: 'Droites perpendiculaires, parallèles & quadrilatères',
    hook: 'Équerre, angle droit (90°) et rails de train parallèles.',
    method: '🇯🇵 Géométrie active',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Deux droites parallèles ne se coupent jamais (rails de train). Deux droites perpendiculaires forment un angle droit (90°).',
      pictorial: 'Si deux droites sont perpendiculaires à une même 3ème droite, alors elles sont parallèles entre elles !',
      abstract: 'Notations : (d₁) // (d₂) pour parallèles, (d₁) ⊥ (d₂) pour perpendiculaires.'
    },
    neuroTip: 'Le symbole ⊥ dessine un petit angle droit ; // dessine deux rails !',
    quiz: [
      { q: 'Que signifie le symbole (d₁) ⊥ (d₂) ?', options: ['Elles sont parallèles', 'Elles sont perpendiculaires (90°)', 'Elles ont la même longueur'], answer: 1, hint: '⊥ représente un angle droit.' }
    ]
  }),

  makeLesson({
    id: 'cm1-grands-nombres-division',
    grade: 'CM1',
    emoji: '🏛️',
    title: 'Grands nombres (millions, milliards), division posée & symétrie axiale',
    hook: 'Lire les millions sans se tromper et poser une division par un chiffre.',
    method: '🇸🇬 Classes de 3 chiffres',
    brique: 'Multiplication & Division',
    cpa: {
      concrete: 'Chaque classe contient 3 chiffres : Unités | Milliers | Millions | Milliards. Exemple : 2 450 000 = deux millions quatre cent cinquante mille.',
      pictorial: 'Division posée de 156 ÷ 4 : dans 15 combien de fois 4 ? 3 fois (12), reste 3 ; j’abaisse 6 → dans 36 combien de fois 4 ? 9 fois → 39.',
      abstract: 'Symétrie axiale : si on plie la feuille le long de l’axe, les deux figures se superposent exactement.'
    },
    neuroTip: 'Astuce division posée : estime toujours le nombre de chiffres du quotient avant de commencer !',
    quiz: [
      { q: 'Comment s’écrit en chiffres « trois millions cinquante mille » ?', options: ['3 500 000', '3 050 000', '305 000'], answer: 1, hint: 'Classe millions : 3 | Classe milliers : 050 | Classe unités : 000 → 3 050 000.' },
      { q: 'Calcule : 128 ÷ 4 = ?', options: ['32', '28', '34'], answer: 0, hint: '12 ÷ 4 = 3 (dizaines) et 8 ÷ 4 = 2 (unités) → 32.' }
    ]
  }),

  // ===========================================================================
  // CM2 (Cycle 3)
  // ===========================================================================
  makeLesson({
    id: 'cm2-proportionnalite',
    grade: 'CM2',
    emoji: '🥞',
    title: 'Proportionnalité & règle de trois (retour à l’unité)',
    hook: 'Passer par 1 (l’unité) résout 100 % des tableaux de proportionnalité.',
    durationSec: 20,
    method: '🇸🇬 Singapour • Retour à l’unité',
    brique: 'Proportionnalité & Pourcentages',
    cpa: {
      concrete: '3 mangas coûtent 21 €. Combien coûtent 7 mangas ? Trouve 1 manga d’abord !',
      pictorial: '3 → 21 €  |  ÷3  →  1 manga = 7 €  |  ×7  →  7 mangas = 49 €.',
      abstract: 'Dans une situation proportionnelle, on passe d’une ligne à l’autre par un même coefficient multiplicateur.'
    },
    neuroTip: 'Attention aux faux amis : la taille d’un enfant n’est PAS proportionnelle à son âge !',
    quiz: [
      { q: '4 places de cinéma coûtent 34 €. Combien coûtent 6 places ?', options: ['48 €', '51 €', '54 €'], answer: 1, hint: '1 place = 34 ÷ 4 = 8,50 €. 6 × 8,50 = 51 €.' },
      { q: '120 km en 1h30 : quelle distance en 3h à vitesse constante ?', options: ['200 km', '240 km', '360 km'], answer: 1, hint: '3h = le double de 1h30 → 120 × 2 = 240 km.' }
    ]
  }),

  makeLesson({
    id: 'cm2-perimetre-aire',
    grade: 'CM2',
    emoji: '🏟️',
    title: 'Périmètre, Aire (rectangle, triangle) & Conversions m²',
    hook: 'La clôture (m) vs le gazon (m²), et pourquoi un triangle = moitié d’un rectangle.',
    durationSec: 18,
    method: '🧠 Double codage visuel',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Périmètre = tour (addition). Aire du rectangle = L × l. Aire du triangle rectangle = (a × b) ÷ 2.',
      pictorial: 'Coupe un rectangle en diagonale : tu obtiens 2 triangles rectangles identiques !',
      abstract: 'Aire rectangle = L × l  •  Aire triangle = (base × hauteur) ÷ 2.'
    },
    neuroTip: 'Un triangle, c’est toujours la MOITIÉ d’un rectangle : n’oublie jamais le « ÷ 2 » !',
    quiz: [
      { q: 'Quelle est l’aire d’un triangle rectangle de côtés droits 6 cm et 5 cm ?', options: ['30 cm²', '15 cm²', '11 cm²'], answer: 1, hint: '(6 × 5) ÷ 2 = 30 ÷ 2 = 15 cm².' },
      { q: 'Quel est le périmètre d’un rectangle de 7 m sur 4 m ?', options: ['22 m', '28 m', '11 m'], answer: 0, hint: '7 + 4 + 7 + 4 = 22 m.' }
    ]
  }),

  makeLesson({
    id: 'cm2-division-decimale',
    grade: 'CM2',
    emoji: '➗',
    title: 'Multiplication & division décimale',
    hook: 'Diviser 15 € entre 4 amis : quand le reste devient des centimes !',
    method: '🇸🇬 Singapour • Partage décimal',
    brique: 'Multiplication & Division',
    cpa: {
      concrete: '15 € partagés en 4 : chacun a 3 € (reste 3 €). On change les 3 € en 300 centimes → 75 centimes chacun = 3,75 €.',
      pictorial: 'Quand tu abaisses le premier zéro après la virgule, tu poses la virgule au quotient.',
      abstract: '15 ÷ 4 = 3,75.  Et pour 2,4 × 1,5 : calcule 24 × 15 = 360, puis 2 chiffres après la virgule → 3,60.'
    },
    neuroTip: 'Vérifie toujours l’ordre de grandeur : 2,4 × 1,5 doit être proche de 2 × 2 = 4 (donc 3,6, pas 36 !).',
    quiz: [
      { q: 'Combien fait 15 ÷ 4 en nombre décimal ?', options: ['3,25', '3,5', '3,75'], answer: 2, hint: '4 × 3 = 12, reste 3 → 3/4 = 0,75 → 3,75.' },
      { q: 'Combien fait 2,5 × 0,4 ?', options: ['1', '10', '0,1'], answer: 0, hint: '25 × 4 = 100, avec 2 chiffres après la virgule → 1,00 = 1.' }
    ]
  }),

  makeLesson({
    id: 'cm2-aires-disque-echelles',
    grade: 'CM2',
    emoji: '🗺️',
    title: 'Échelles sur un plan, agrandissement / réduction & repérage',
    hook: 'Lire une carte routière (1 cm = 2 km) et agrandir une figure sans la déformer.',
    method: '🇯🇵 Proportionnalité géométrique',
    brique: 'Proportionnalité & Pourcentages',
    cpa: {
      concrete: 'Sur un plan où 1 cm représente 50 m en vrai, un chemin de 4 cm sur le papier mesure 4 × 50 = 200 m en réalité !',
      pictorial: 'Pour agrandir une figure sans la déformer, on multiplie TOUTES les longueurs par le même nombre (ex: ×2), mais les angles NE changent PAS.',
      abstract: 'Repérage sur quadrillage : on lit toujours la colonne (horizontal) d’abord, puis la ligne (vertical).'
    },
    neuroTip: 'Un angle droit reste toujours un angle droit (90°) même si tu agrandis la figure 10 fois !',
    quiz: [
      { q: 'Sur une carte, 1 cm représente 5 km. Quelle distance réelle représente un segment de 6 cm ?', options: ['11 km', '30 km', '25 km'], answer: 1, hint: '6 × 5 = 30 km.' },
      { q: 'Si j’agrandis un triangle rectangle par 2, son angle droit devient :', options: ['180°', '90° (il ne change pas)', '45°'], answer: 1, hint: 'Un agrandissement conserve tous les angles !' }
    ]
  }),

  // ===========================================================================
  // 6ÈME (Cycle 3 — Entrée au Collège)
  // ===========================================================================
  makeLesson({
    id: '6e-x10-x100',
    grade: '6ème',
    emoji: '🎢',
    title: 'Multiplier / diviser par 10, 100, 1000 & par 0,1 / 0,01',
    hook: 'Multiplier par 0,1 c’est diviser par 10 ! Le tapis roulant des rangs.',
    durationSec: 18,
    method: '🧠 Mouvement spatial',
    brique: 'Fractions & Décimaux',
    cpa: {
      concrete: '3,45 × 100 = 345 (2 rangs à droite). 3,45 × 0,1 = 0,345 (1 rang à gauche, car ×0,1 = ÷10).',
      pictorial: 'Compter les zéros donne le nombre de crans. Le sens dépend si le nombre grandit ou rétrécit.',
      abstract: '× 0,1 = ÷ 10  •  × 0,01 = ÷ 100  •  × 0,5 = ÷ 2.'
    },
    neuroTip: 'Attention au piège : multiplier par un nombre < 1 (comme 0,1) rend le résultat PLUS PETIT !',
    quiz: [
      { q: 'Combien fait 48 × 0,1 ?', options: ['480', '4,8', '0,48'], answer: 1, hint: 'Multiplier par 0,1 revient à diviser par 10 → 4,8.' },
      { q: 'Combien fait 0,07 × 1 000 ?', options: ['7', '70', '700'], answer: 1, hint: '3 crans vers la droite : 0,07 → 0,7 → 7 → 70.' }
    ]
  }),

  makeLesson({
    id: '6e-fractions-equivalentes',
    grade: '6ème',
    emoji: '🪞',
    title: 'Fractions quotients, simplification & fraction d’une quantité',
    hook: 'Calculer les 3/4 de 60 € et simplifier une fraction sans hésiter.',
    durationSec: 18,
    method: '🇸🇬 Singapour • Barres de quantité',
    brique: 'Fractions & Décimaux',
    labLink: 'fractions',
    cpa: {
      concrete: 'Prendre les 3/4 de 60 € : on partage 60 € en 4 (= 15 €), puis on prend 3 parts (3 × 15 = 45 €).',
      pictorial: 'Simplifier 18/24 : on divise haut et bas par 6 → 3/4.',
      abstract: '(a/b) × Q = (Q ÷ b) × a.  Et (a×k)/(b×k) = a/b.'
    },
    neuroTip: 'Astuce calcul mental : pour (3/4) × 60, DIVISE d’abord par 4 (60÷4=15), puis multiplie par 3 !',
    quiz: [
      { q: 'Combien valent les 2/5 de 45 € ?', options: ['9 €', '18 €', '22,5 €'], answer: 1, hint: '45 ÷ 5 = 9 €, puis 9 × 2 = 18 €.' },
      { q: 'Simplifie au maximum 18/24 :', options: ['9/12', '3/4', '2/3'], answer: 1, hint: 'Divise haut et bas par 6 : 18÷6 = 3, 24÷6 = 4 → 3/4.' }
    ]
  }),

  makeLesson({
    id: '6e-angles-symetrie',
    grade: '6ème',
    emoji: '🧭',
    title: 'Angles (rapporteur), cercle (π) & symétrie axiale',
    hook: 'Angle aigu, obtus, plat (180°) et périmètre du cercle (2 × π × R).',
    method: '🇯🇵 Géométrie visuelle',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Angle droit = 90°. Aigu < 90°. Obtus entre 90° et 180°. Plat = 180°.',
      pictorial: 'Le tour complet d’un cercle vaut toujours π (≈ 3,14) fois son diamètre : P = π × D = 2 × π × R.',
      abstract: 'La symétrie axiale conserve les longueurs, les angles et les aires (effet miroir).'
    },
    neuroTip: 'Piège du rapporteur : vérifie toujours à l’œil si l’angle est aigu (<90°) ou obtus (>90°) pour choisir la bonne graduation !',
    quiz: [
      { q: 'Un angle de 125° est un angle :', options: ['Aigu', 'Droit', 'Obtus'], answer: 2, hint: 'Il est plus grand que 90° et plus petit que 180° → obtus.' },
      { q: 'Quel est le périmètre approximatif d’un cercle de diamètre 10 cm (π ≈ 3,14) ?', options: ['31,4 cm', '62,8 cm', '15,7 cm'], answer: 0, hint: 'P = π × D = 3,14 × 10 = 31,4 cm.' }
    ]
  }),

  makeLesson({
    id: '6e-volumes-pave',
    grade: '6ème',
    emoji: '📦',
    title: 'Pavé droit, volumes (cm³ / L) & unités de contenance',
    hook: '1 litre = 1 dm³ = 1 000 cm³ : la formule L × l × h expliquée.',
    method: '🇸🇬 Empilement 3D',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Un aquarium de 50 cm × 20 cm × 30 cm : on calcule l’aire du fond (50×20 = 1000 cm²), puis on empile 30 couches = 30 000 cm³.',
      pictorial: 'Comme 1 000 cm³ = 1 L, cet aquarium contient exactement 30 litres !',
      abstract: 'V(pavé) = L × l × h.  Retiens l’équivalence clé : 1 dm³ = 1 L.'
    },
    neuroTip: 'Un cube de 10 cm de côté (1 dm³) contient exactement une brique de lait de 1 Litre !',
    quiz: [
      { q: 'Quel est le volume d’un pavé de 5 cm × 4 cm × 3 cm ?', options: ['12 cm³', '60 cm³', '47 cm³'], answer: 1, hint: '5 × 4 × 3 = 60 cm³.' }
    ]
  }),

  makeLesson({
    id: '6e-pourcentages',
    grade: '6ème',
    emoji: '💯',
    title: 'Comprendre et calculer un pourcentage (6ème)',
    hook: 'Pourquoi « 25 % » veut juste dire « 25 sur 100 » (et calculer 10 %, 25 %, 50 %, 75 % facilement).',
    durationSec: 20,
    method: '🇸🇬 Singapour • Grille de 100 cases',
    brique: 'Proportionnalité & Pourcentages',
    cpa: {
      concrete: 'Dire qu’il y a 30 % de réduction, c’est dire qu’on enlève 30 € pour chaque tranche de 100 €. Un pourcentage est une fraction sur 100 : 30 % = 30/100.',
      pictorial: 'Pourcentages repères à connaître par cœur : 50 % = la moitié (÷2), 25 % = le quart (÷4), 10 % = le dixième (÷10), 75 % = les trois quarts !',
      abstract: 'Calculer t % d’une quantité Q : (t / 100) × Q. Exemple : 20 % de 60 € → 10 % = 6 €, donc 20 % = 12 € !'
    },
    neuroTip: 'Raccourci magique de 6ème : trouve toujours 10 % (tu divises par 10), puis multiplie pour trouver 20 %, 30 %, 40 % !',
    videoScript: [
      { duration: 5, caption: 'Un pourcentage (%), c’est simplement une fraction sur 100 !', voice: 'Un pourcentage, c’est tout simplement une fraction sur cent. Par exemple, trente pour cent égale trente sur cent.', visual: 'percent_anim', params: { step: 0 } },
      { duration: 5, caption: 'Astuce magique : 10 % = diviser par 10 ! (10 % de 80 € = 8 €)', voice: 'Retiens cette astuce magique : pour calculer dix pour cent, tu divises juste par dix. Dix pour cent de quatre-vingts euros, c’est huit euros.', visual: 'percent_anim', params: { step: 1 } },
      { duration: 5, caption: 'Donc 20 % = 2 × 8 € = 16 € ! Et 50 % = la moitié, 25 % = le quart.', voice: 'Donc vingt pour cent, c’est deux fois huit égale seize euros. Et cinquante pour cent, c’est la moitié.', visual: 'percent_anim', params: { step: 2 } },
      { duration: 5, caption: 'Prix après −20 % : 80 € − 16 € = 64 € !', voice: 'Pour une réduction de vingt pour cent sur quatre-vingts euros, on enlève seize euros : il reste soixante-quatre euros !', visual: 'percent_anim', params: { step: 3 } }
    ],
    quiz: [
      { q: 'Combien valent 25 % de 80 € ?', options: ['20 €', '25 €', '40 €'], answer: 0, hint: '25 %, c’est un quart (÷ 4) : 80 ÷ 4 = 20 € !' },
      { q: 'Dans une classe de 20 élèves, 30 % font du foot. Combien d’élèves cela fait-il ?', options: ['3 élèves', '6 élèves', '10 élèves'], answer: 1, hint: '10 % de 20 = 2 élèves, donc 30 % = 3 × 2 = 6 élèves !' }
    ],
    ulis: {
      hook: 'Version ULIS : les 3 pourcentages faciles → 50 % (moitié), 25 % (quart), 10 % (÷10).',
      cpa: {
        concrete: '50 % = la moitié (÷ 2). Exemple : 50 % de 40 € = 20 €.',
        pictorial: '10 % = on enlève un zéro (÷ 10). Exemple : 10 % de 50 € = 5 €.',
        abstract: '25 % = la moitié de la moitié (÷ 4). Exemple : 25 % de 40 € = 10 €.'
      },
      neuroTip: 'Pour 100 %, tu prends TOUT ! Pour 50 %, tu coupes en 2 !',
      quiz: [
        { q: 'Combien valent 50 % de 60 € ?', options: ['30 €', '15 €', '50 €'], answer: 0, hint: '50 %, c’est la moitié : 60 ÷ 2 = 30 €.' },
        { q: 'Combien valent 10 % de 70 € ?', options: ['7 €', '10 €', '35 €'], answer: 0, hint: '10 %, on divise par 10 : 70 ÷ 10 = 7 €.' }
      ]
    }
  }),

  makeLesson({
    id: '6e-division-divisibilite',
    grade: '6ème',
    emoji: '🔍',
    title: 'Critères de divisibilité (2, 3, 5, 9, 10) & médiatrice d’un segment',
    hook: 'Savoir en 2 secondes si un nombre se divise par 2, 3, 5, 9 ou 10 sans poser la division !',
    method: '🧠 Raccourcis de détection',
    brique: 'Multiplication & Division',
    cpa: {
      concrete: 'Par 2 : finit par 0, 2, 4, 6, 8. Par 5 : finit par 0 ou 5. Par 10 : finit par 0.',
      pictorial: 'Par 3 ou par 9 : additionne tous les chiffres ! Exemple : 234 → 2+3+4 = 9 (dans la table de 3 ET de 9 !).',
      abstract: 'Médiatrice d’un segment [AB] : la droite perpendiculaire qui passe pile par son milieu (tous ses points sont à égale distance de A et de B).'
    },
    neuroTip: 'Astuce médiatrice : « Médi- » comme Milieu, et angle droit (90°) !',
    quiz: [
      { q: 'Le nombre 435 est-il divisible par 3 et par 5 ?', options: ['Oui, par les deux !', 'Seulement par 5', 'Seulement par 3'], answer: 0, hint: 'Finit par 5 (→ divisible par 5) et 4+3+5 = 12 (table de 3 → divisible par 3) !' },
      { q: 'Par où passe toujours la médiatrice d’un segment [AB] ?', options: ['Par le milieu de [AB] à angle droit', 'Par le point A', 'Parallèlement à [AB]'], answer: 0, hint: 'Elle coupe [AB] en son milieu et perpendiculairement.' }
    ]
  }),

  makeLesson({
    id: '6e-proportionnalite-scratch',
    grade: '6ème',
    emoji: '🤖',
    title: 'Tableaux de données, graphiques & initiation Scratch (Algorithmique)',
    hook: 'Lire un diagramme en bâtons et guider un lutin avec des blocs Répéter.',
    method: '🇫🇮 Pensée logique visuelle',
    brique: 'Proportionnalité & Pourcentages',
    cpa: {
      concrete: 'Pour lire un graphique : repère d’abord ce que représente l’axe horizontal et l’axe vertical avant de lire les chiffres.',
      pictorial: 'En algorithmique (Scratch), une boucle « Répéter 4 fois : avancer de 50, tourner de 90° » dessine un CARRÉ !',
      abstract: 'Un algorithme est une suite précise d’instructions exécutées dans l’ordre, étape par étape.'
    },
    neuroTip: 'Pour dessiner un polygone régulier sur Scratch, l’angle de rotation vaut toujours 360° ÷ nombre de côtés !',
    quiz: [
      { q: 'Dans Scratch, si le lutin fait « Répéter 4 fois : avancer de 60, tourner de 90° », quelle figure trace-t-il ?', options: ['Un triangle', 'Un carré', 'Un cercle'], answer: 1, hint: '4 côtés égaux de 60 et 4 angles droits de 90° = un carré !' }
    ]
  }),

  // ===========================================================================
  // 5ÈME (Cycle 4)
  // ===========================================================================
  makeLesson({
    id: '5e-relatifs-addition',
    grade: '5ème',
    emoji: '🛗',
    title: 'Nombres relatifs : addition, soustraction & sommes algébriques',
    hook: 'Maîtriser −3,5 + 5,2 et soustraire un négatif : 4 − (−3) = 4 + 3 !',
    durationSec: 22,
    method: '🧠 Métaphore Ascenseur + Opposé',
    brique: 'Nombres Relatifs',
    labLink: 'elevator',
    cpa: {
      concrete: 'Soustraire une dette (−3 €), c’est comme recevoir +3 € ! Donc 4 − (−3) = 4 + 3 = 7.',
      pictorial: 'Deux signes « − » collés se transforment en « + ». Pour additionner deux nombres de signes contraires, le plus fort impose son signe.',
      abstract: 'a − (−b) = a + b.  Exemple : −7,5 − (−2,5) = −7,5 + 2,5 = −5.'
    },
    neuroTip: 'Astuce somme algébrique : regroupe tous les (+) ensemble et tous les (−) ensemble, puis fais le bilan final !',
    videoScript: [
      { duration: 5, caption: 'Les nombres négatifs ? Pense à un ascenseur avec sous-sols !', voice: 'Pour les nombres positifs et négatifs, imagine un ascenseur avec des parkings en sous-sol.', visual: 'elevator_anim', params: { step: 0 } },
      { duration: 5, caption: '−3 + 5 : je pars de l’étage −3 et je MONTE de 5.', voice: 'Moins trois plus cinq : je pars du sous-sol moins trois, et je monte de cinq étages.', visual: 'elevator_anim', params: { step: 1 } },
      { duration: 5, caption: '−3 → −2 → −1 → 0 → +1 → +2 ! Résultat : +2.', voice: 'Je passe par zéro et j’arrive à l’étage plus deux !', visual: 'elevator_anim', params: { step: 2 } },
      { duration: 5, caption: 'Et −4 − 2 ? Je descends encore → −6 !', voice: 'Et moins quatre moins deux ? Je pars de moins quatre et je descends encore de deux : moins six !', visual: 'elevator_anim', params: { step: 3 } }
    ],
    quiz: [
      { q: 'Calcule : 5 − (−4) = ?', options: ['1', '9', '−9'], answer: 1, hint: 'Soustraire −4 revient à ajouter +4 : 5 + 4 = 9 !' },
      { q: 'Calcule : −6,5 + 2,5 − 3 = ?', options: ['−7', '−1', '−12'], answer: 0, hint: '−6,5 + 2,5 = −4, puis −4 − 3 = −7.' }
    ],
    ulis: {
      hook: 'Version ULIS : utilise l’ascenseur (+ je monte, − je descends).',
      cpa: {
        concrete: 'Tu es au sous-sol −3 et tu montes de 5 étages → +2.',
        pictorial: 'Si tu es à −4 et tu descends encore de 2 → −6.',
        abstract: '−3 + 5 = +2  •  −4 − 2 = −6.'
      },
      neuroTip: 'Vert = positif (+), Rouge = négatif (−).',
      quiz: [
        { q: 'Tu es à −5 et tu montes de 8 étages (−5 + 8) :', options: ['+3', '−3', '+13'], answer: 0, hint: '5 étages pour arriver à 0, puis +3 = +3.' }
      ]
    }
  }),

  makeLesson({
    id: '5e-priorites-pemdas',
    grade: '5ème',
    emoji: '👑',
    title: 'Priorités opératoires & enchaînements avec parenthèses',
    hook: 'Calculer 20 − 2 × (3 + 4) sans jamais tomber dans le piège.',
    durationSec: 18,
    method: '🇫🇮 File VIP colorée',
    brique: 'Calcul littéral & Priorités',
    cpa: {
      concrete: 'Ordre strict : 1) Parenthèses les plus intérieures, 2) × et ÷, 3) + et − de gauche à droite.',
      pictorial: '20 − 2 × (3 + 4) → 20 − 2 × 7 → 20 − 14 = 6.',
      abstract: 'Une barre de fraction cache des parenthèses en haut et en bas : (10 + 2) / 3 = 12 ÷ 3 = 4.'
    },
    neuroTip: 'Souligne UNIQUEMENT l’opération prioritaire à chaque ligne et recopie tout le reste sans rien inventer.',
    quiz: [
      { q: 'Calcule : 20 − 2 × (3 + 4) = ?', options: ['126', '6', '18'], answer: 1, hint: 'D’abord (3+4)=7, puis 2×7=14, enfin 20−14=6.' },
      { q: 'Calcule : 18 ÷ 3 × 2 = ?', options: ['3', '12', '9'], answer: 1, hint: '÷ et × ont le même rang : on va de gauche à droite ! 18÷3 = 6, puis 6×2 = 12.' }
    ]
  }),

  makeLesson({
    id: '5e-calcul-litteral',
    grade: '5ème',
    emoji: '🎁',
    title: 'Calcul littéral : simplifier, substituer & tester une égalité',
    hook: 'Réduire 3x + 5 + 2x − 1 et vérifier si x = 3 est solution.',
    durationSec: 20,
    method: '🇸🇬 Singapour • Familles de termes',
    brique: 'Calcul littéral & Priorités',
    labLink: 'balance',
    cpa: {
      concrete: '3x + 5 + 2x − 1 : on regroupe la famille des x (3x + 2x = 5x) et la famille des nombres (5 − 1 = 4).',
      pictorial: 'On n’écrit plus le signe × devant une lettre : 5 × x = 5x. Et x × x = x² !',
      abstract: 'Tester si 2x + 1 = 7 pour x = 3 : 2×3 + 1 = 7 → VRAI !'
    },
    neuroTip: 'Surligne les x en violet et les nombres seuls en vert : on ne mélange jamais les deux couleurs.',
    quiz: [
      { q: 'Réduis : 4x + 7 − x + 2', options: ['3x + 9', '5x + 9', '12x'], answer: 0, hint: '4x − 1x = 3x, et 7 + 2 = 9 → 3x + 9.' },
      { q: 'L’égalité 3x − 2 = 10 est-elle vraie pour x = 4 ?', options: ['Oui (3×4 − 2 = 10)', 'Non'], answer: 0, hint: '3 × 4 = 12, et 12 − 2 = 10 → Vrai !' }
    ]
  }),

  makeLesson({
    id: '5e-triangles-angles',
    grade: '5ème',
    emoji: '📐',
    title: 'Somme des angles d’un triangle (180°), parallélogrammes & symétrie centrale',
    hook: 'Pourquoi les 3 angles de n’importe quel triangle font toujours 180°.',
    method: '🇯🇵 Démonstration par pliage',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Si tu découpes les 3 coins d’un triangle et les colles côte à côte, ils forment toujours une ligne droite (180°).',
      pictorial: 'Dans un parallélogramme, les côtés opposés sont parallèles et égaux, et les diagonales se coupent en leur milieu.',
      abstract: 'Â + B̂ + Ĉ = 180°. Inégalité triangulaire : le plus grand côté doit être < somme des 2 autres.'
    },
    neuroTip: 'Triangle équilatéral : 180° ÷ 3 = 60° à chaque coin !',
    quiz: [
      { q: 'Dans un triangle, deux angles mesurent 55° et 75°. Combien mesure le 3ème ?', options: ['50°', '60°', '40°'], answer: 0, hint: '55 + 75 = 130. 180 − 130 = 50°.' },
      { q: 'Peut-on construire un triangle de côtés 3 cm, 4 cm et 9 cm ?', options: ['Oui', 'Non (3 + 4 < 9)'], answer: 1, hint: '3 + 4 = 7 < 9 : les deux petits côtés sont trop courts pour se toucher !' }
    ]
  }),

  makeLesson({
    id: '5e-fractions-operations',
    grade: '5ème',
    emoji: '🍰',
    title: 'Fractions en 5ème : comparer, simplifier & additionner (multiples)',
    hook: 'Mettre au même dénominateur quand l’un est multiple de l’autre (ex: 1/3 + 5/6).',
    method: '🇸🇬 Singapour • Dénominateur multiple',
    brique: 'Fractions & Décimaux',
    labLink: 'fractions',
    cpa: {
      concrete: 'Pour additionner 1/3 + 5/6, on remarque que 6 est dans la table de 3 (3 × 2 = 6). On transforme 1/3 en 2/6.',
      pictorial: 'Maintenant les parts sont identiques : 2/6 + 5/6 = 7/6 !',
      abstract: 'Pour comparer 3/4 et 5/8 : 3/4 = 6/8 > 5/8. On compare toujours avec le même dénominateur !'
    },
    neuroTip: 'Avant de multiplier au hasard, regarde si le grand dénominateur est dans la table du petit !',
    quiz: [
      { q: 'Calcule : 1/3 + 5/6 = ?', options: ['6/9', '7/6', '6/6'], answer: 1, hint: '1/3 = 2/6, donc 2/6 + 5/6 = 7/6.' },
      { q: 'Quelle fraction est la plus grande : 3/4 ou 7/8 ?', options: ['3/4', '7/8', 'Elles sont égales'], answer: 1, hint: '3/4 = 6/8, et 6/8 < 7/8 → 7/8 est plus grande.' }
    ]
  }),

  makeLesson({
    id: '5e-prismes-cylindres-aires',
    grade: '5ème',
    emoji: '🥫',
    title: 'Aire du disque (π × R²), Prismes droits, Cylindres & Ratios',
    hook: 'Calculer le volume d’une canette (cylindre) et partager selon un ratio 2:3.',
    method: '🇸🇬 Empilement Base × Hauteur',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'L’aire d’un disque vaut π × R × R (π × R²). Pour le volume d’un prisme droit ou d’un cylindre, c’est toujours : Aire de la base × Hauteur !',
      pictorial: 'Un ratio 2:3 pour partager 25 € : il y a 2 + 3 = 5 parts égales (1 part = 5 €) → le premier reçoit 10 €, le second 15 €.',
      abstract: 'V(prisme ou cylindre) = Aire(base) × h  •  Aire(disque) = π × R².'
    },
    neuroTip: 'Ne confonds pas périmètre du cercle (2 × π × R) et aire du disque (π × R²) : l’aire a toujours un « au carré » (R²) !',
    quiz: [
      { q: 'On partage 30 billes entre Léo et Maya selon le ratio 2:3. Combien de billes reçoit Maya ?', options: ['12 billes', '18 billes', '15 billes'], answer: 1, hint: '2 + 3 = 5 parts → 30 ÷ 5 = 6 billes par part. Maya a 3 parts : 3 × 6 = 18 billes.' },
      { q: 'Quelle est la formule du volume d’un cylindre de base B et de hauteur h ?', options: ['B + h', 'B × h', '(B × h) ÷ 3'], answer: 1, hint: 'Prisme droit et cylindre = Aire de la base × Hauteur !' }
    ]
  }),

  makeLesson({
    id: '5e-stats-probas-algo',
    grade: '5ème',
    emoji: '📊',
    title: 'Statistiques (fréquences, moyenne), Probabilités & Scratch (Si… alors)',
    hook: 'Calculer une fréquence en %, une moyenne et programmer une condition.',
    method: '🇫🇮 Données réelles & logique',
    brique: 'Proportionnalité & Pourcentages',
    cpa: {
      concrete: 'Moyenne = (Somme de toutes les valeurs) ÷ (Nombre total de valeurs). Fréquence = Effectif ÷ Effectif total.',
      pictorial: 'Une probabilité est toujours un nombre entre 0 (impossible) et 1 (certain). Exemple : 1/2 = 0,5 = 50 %.',
      abstract: 'En Scratch, un bloc « Si <condition> alors… sinon… » permet au programme de prendre une décision tout seul.'
    },
    neuroTip: 'Une probabilité ne peut JAMAIS dépasser 1 (ni 100 %) et ne peut JAMAIS être négative !',
    quiz: [
      { q: 'Quelle est la moyenne des notes : 10, 14 et 18 ?', options: ['14', '15', '12'], answer: 0, hint: '(10 + 14 + 18) ÷ 3 = 42 ÷ 3 = 14.' },
      { q: 'Une probabilité peut-elle être égale à 1,2 ?', options: ['Oui', 'Non, jamais (max = 1)'], answer: 1, hint: 'Une probabilité est toujours comprise entre 0 et 1.' }
    ]
  }),

  // ===========================================================================
  // 4ÈME (Cycle 4 — PROGRAMME OFFICIEL COMPLET BO + VERSION ULIS)
  // ===========================================================================
  makeLesson({
    id: '4e-relatifs-mult',
    grade: '4ème',
    emoji: '⚔️',
    title: 'Nombres relatifs : produit, quotient & enchaînements (avec décimaux)',
    hook: 'Signe d’un produit à plusieurs facteurs, division de relatifs et priorités.',
    durationSec: 20,
    method: '🧠 Règle du compteur de signes (−)',
    brique: 'Nombres Relatifs',
    labLink: 'elevator',
    cpa: {
      concrete: 'Dans un produit de plusieurs nombres, compte les signes (−) : nombre PAIR → (+), nombre IMPAIR → (−) !',
      pictorial: '(−2,5) × (−4) × (−3) : il y a 3 signes (−) (impair → −), puis 2,5 × 4 × 3 = 30 → résultat −30 !',
      abstract: 'Règle identique pour la division : (−18) ÷ (−4) = +4,5. Priorité absolue à × et ÷ sur + et −.'
    },
    neuroTip: 'Sépare TOUJOURS ton travail en 2 temps : 1) je compte les (−) pour fixer le signe final, 2) je calcule sans les signes.',
    videoScript: [
      { duration: 5, caption: 'Multiplier des + et des − ? Fais 2 étapes séparées !', voice: 'Pour multiplier des nombres relatifs, fais toujours deux étapes : d’abord le signe, puis le nombre.', visual: 'sign_rules', params: { step: 0 } },
      { duration: 5, caption: 'MÊME signe (+ × + ou − × −) = toujours POSITIF (+) !', voice: 'Même signe égale positif ! L’ennemi de mon ennemi est mon ami : moins par moins égale plus.', visual: 'sign_rules', params: { step: 1 } },
      { duration: 5, caption: 'Signes DIFFÉRENTS (+ × − ou − × +) = NÉGATIF (−) !', voice: 'Signes différents égale négatif ! Plus par moins donne toujours moins.', visual: 'sign_rules', params: { step: 2 } },
      { duration: 5, caption: 'Exemple : (−3) × (−5) → même signe (+) et 3×5 = 15 → +15 !', voice: 'Exemple : moins trois fois moins cinq. Même signe donc plus, trois fois cinq quinze : plus quinze !', visual: 'sign_rules', params: { step: 3 } }
    ],
    quiz: [
      { q: 'Calcule : (−2,5) × (−4) × (−3) = ?', options: ['+30', '−30', '−10'], answer: 1, hint: '3 facteurs négatifs (impair) → signe −. 2,5 × 4 = 10, puis 10 × 3 = 30 → −30.' },
      { q: 'Calcule : −12 + (−15) ÷ (−3) = ?', options: ['−7', '−17', '+9'], answer: 0, hint: 'Priorité à la division : (−15)÷(−3) = +5. Puis −12 + 5 = −7.' }
    ],
    ulis: {
      hook: 'Version ULIS : 2 étapes simples → d’abord le signe, puis la multiplication.',
      cpa: {
        concrete: 'Même signe (− et −) = +. Signes différents (+ et −) = −.',
        pictorial: '(−3) × (−5) → même signe (+) et 3 × 5 = 15 → +15.',
        abstract: '(−4) × (+3) = −12.'
      },
      neuroTip: 'Astuce : l’ennemi (−) de mon ennemi (−) est mon ami (+) !',
      quiz: [
        { q: 'Calcule : (−4) × (−6) = ?', options: ['+24', '−24', '−10'], answer: 0, hint: 'Même signe → +, et 4 × 6 = 24.' }
      ]
    }
  }),

  makeLesson({
    id: '4e-fractions-operations',
    grade: '4ème',
    emoji: '🍕',
    title: 'Fractions 4ème : dénominateurs différents, division (inverse) & signes',
    hook: 'Calculer 3/4 − 5/6 et diviser par une fraction (= multiplier par l’inverse !).',
    durationSec: 22,
    method: '🇸🇬 Singapour • Dénominateur commun & Inverse',
    brique: 'Fractions & Décimaux',
    labLink: 'fractions',
    cpa: {
      concrete: 'Pour 3/4 − 5/6, on cherche un multiple commun à 4 et 6 : c’est 12 ! 3/4 = 9/12 et 5/6 = 10/12 → 9/12 − 10/12 = −1/12.',
      pictorial: 'DIVISER par une fraction, c’est MULTIPLIER par son INVERSE (on retourne la 2ème fraction) !',
      abstract: '(2/3) ÷ (5/7) = (2/3) × (7/5) = 14/15. Pense à simplifier avant de multiplier !'
    },
    neuroTip: 'Retiens le slogan : « Diviser une fraction = Garder la 1ère, Changer ÷ en ×, Retourner la 2ème ! » (GCR).',
    videoScript: [
      { duration: 5.5, caption: 'ADDITION : 1/2 + 1/4. Les parts n’ont pas la même taille !', voice: 'Pour additionner un demi et un quart, il faut d’abord des parts de même taille.', visual: 'frac_ops', params: { step: 0 } },
      { duration: 5.5, caption: 'On transforme 1/2 en 2/4. Maintenant : 2/4 + 1/4 = 3/4 !', voice: 'On transforme un demi en deux quarts. Deux quarts plus un quart égale trois quarts !', visual: 'frac_ops', params: { step: 1 } },
      { duration: 5.5, caption: 'MULTIPLICATION : 2/3 × 4/5. Encore plus simple : TOUT DROIT !', voice: 'Pour multiplier des fractions, c’est super facile : tu vas tout droit !', visual: 'frac_ops', params: { step: 2 } },
      { duration: 5.5, caption: 'Haut × Haut (2×4 = 8), Bas × Bas (3×5 = 15) → 8/15 !', voice: 'En haut deux fois quatre égale huit, en bas trois fois cinq égale quinze : huit quinzièmes !', visual: 'frac_ops', params: { step: 3 } }
    ],
    quiz: [
      { q: 'Calcule : 3/4 − 5/6 = ?', options: ['−1/12', '−2/2', '1/12'], answer: 0, hint: 'Dénominateur commun 12 : 9/12 − 10/12 = −1/12.' },
      { q: 'Calcule : (2/3) ÷ (5/4) = ?', options: ['10/12', '8/15', '15/8'], answer: 1, hint: 'On multiplie par l’inverse : (2/3) × (4/5) = 8/15 !' }
    ],
    ulis: {
      hook: 'Version ULIS : addition = même découpe en bas ; multiplication = tout droit !',
      cpa: {
        concrete: '1/2 + 1/4 : on coupe 1/2 en 2/4 → 2/4 + 1/4 = 3/4.',
        pictorial: 'Pour multiplier 2/3 × 4/5 : haut×haut (8) et bas×bas (15) → 8/15.',
        abstract: 'On n’additionne JAMAIS les dénominateurs.'
      },
      neuroTip: 'Addition = même bas. Multiplication = tout droit.',
      quiz: [
        { q: 'Calcule : 2/5 × 3/7 = ?', options: ['5/12', '6/35', '6/12'], answer: 1, hint: 'Haut : 2×3=6 ; Bas : 5×7=35 → 6/35.' }
      ]
    }
  }),

  makeLesson({
    id: '4e-puissances',
    grade: '4ème',
    emoji: '🚀',
    title: 'Puissances (exposants négatifs) & Écriture scientifique',
    hook: 'Maîtriser 10⁻³, les règles de calcul et écrire 0,00045 en 4,5 × 10⁻⁴.',
    durationSec: 18,
    method: '🧠 Neurosciences • Zoom scientifique',
    brique: 'Calcul littéral & Priorités',
    cpa: {
      concrete: 'Un exposant NÉGATIF ne rend PAS le nombre négatif : c’est un « 1 divisé par… » ! 10⁻³ = 1/1000 = 0,001.',
      pictorial: 'Écriture scientifique : UN SEUL chiffre non nul avant la virgule (entre 1 et 9) × une puissance de 10.',
      abstract: '10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ  •  10ᵃ / 10ᵇ = 10ᵃ⁻ᵇ  •  345 000 = 3,45 × 10⁵.'
    },
    neuroTip: 'Grand nombre (>1) → exposant positif (+). Tout petit nombre (0,00…) → exposant négatif (−).',
    videoScript: [
      { duration: 4.5, caption: '2³ veut dire : 2 multiplié par lui-même 3 fois !', voice: 'Deux puissance trois ne fait pas six ! Le petit trois compte combien de fois on multiplie deux.', visual: 'power_anim', params: { step: 0 } },
      { duration: 4.5, caption: '2 × 2 = 4, puis 4 × 2 = 8 ! Donc 2³ = 8.', voice: 'Deux fois deux quatre, fois deux huit ! Deux puissance trois égale huit.', visual: 'power_anim', params: { step: 1 } },
      { duration: 4.5, caption: 'Bonus Puissances de 10 : 10³ = 1 000 et 10⁻³ = 0,001 !', voice: 'Dix puissance trois égale mille, et dix puissance moins trois égale zéro virgule zéro zéro un !', visual: 'power_anim', params: { step: 2 } },
      { duration: 4.5, caption: 'Écriture scientifique : 3,45 × 10⁵ = 345 000 !', voice: 'En écriture scientifique, on met toujours un seul chiffre non nul avant la virgule.', visual: 'power_anim', params: { step: 3 } }
    ],
    quiz: [
      { q: 'Quelle est l’écriture scientifique de 0,0042 ?', options: ['42 × 10⁻⁴', '4,2 × 10⁻³', '4,2 × 10³'], answer: 1, hint: 'Un seul chiffre avant la virgule (4,2), et le nombre est petit → exposant −3.' },
      { q: 'Simplifie : 10⁵ × 10⁻² = ?', options: ['10³', '10⁻⁷', '10⁻¹⁰'], answer: 0, hint: 'On additionne les exposants : 5 + (−2) = 3 → 10³.' }
    ],
    ulis: {
      hook: 'Version ULIS : l’exposant compte combien de fois on multiplie le nombre par lui-même.',
      cpa: {
        concrete: '2³ = 2 × 2 × 2 = 8 (et jamais 2 × 3 !).',
        pictorial: '10⁴ = 1 suivi de 4 zéros = 10 000.',
        abstract: '5² = 5 × 5 = 25.'
      },
      neuroTip: 'Pour les puissances de 10 positives, l’exposant = le nombre de zéros !',
      quiz: [
        { q: 'Combien fait 10⁴ ?', options: ['40', '1 000', '10 000'], answer: 2, hint: '1 suivi de 4 zéros = 10 000.' }
      ]
    }
  }),

  makeLesson({
    id: '4e-distributivite',
    grade: '4ème',
    emoji: '🧩',
    title: 'Développer (simple & double distributivité) et Factoriser',
    hook: 'Développer 3(2x − 5) et (x + 3)(2x − 1) grâce au tableau d’aires japonais.',
    method: '🇯🇵 Japon • Tableau d’aires algébriques',
    brique: 'Calcul littéral & Priorités',
    cpa: {
      concrete: 'Simple distributivité : k(a + b) = ka + kb. On distribue le facteur devant la parenthèse à CHAQUE terme dedans.',
      pictorial: 'Double distributivité (x + 3)(2x − 1) : fais un tableau 2×2 (x et +3 sur le côté ; 2x et −1 en haut), multiplie chaque case puis additionne !',
      abstract: '(x + 3)(2x − 1) = 2x² − x + 6x − 3 = 2x² + 5x − 3. Factoriser = faire le chemin inverse : 6x + 9 = 3(2x + 3).'
    },
    neuroTip: 'Le tableau 2×2 élimine 95 % des erreurs de signe et d’oubli en double distributivité !',
    quiz: [
      { q: 'Développe : 3(2x − 5) = ?', options: ['6x − 5', '6x − 15', '5x − 15'], answer: 1, hint: '3×2x = 6x et 3×(−5) = −15 → 6x − 15.' },
      { q: 'Développe et réduis : (x + 2)(x + 3) = ?', options: ['x² + 5x + 6', 'x² + 6', '2x + 5'], answer: 0, hint: 'x² + 3x + 2x + 6 = x² + 5x + 6.' }
    ],
    ulis: {
      hook: 'Version ULIS : distribuer comme un facteur qui donne une lettre à chaque boîte.',
      cpa: {
        concrete: '3(x + 4) = 3 fois x PLUS 3 fois 4.',
        pictorial: 'Dessine 2 flèches partant du 3 vers x et vers 4.',
        abstract: '3(x + 4) = 3x + 12.'
      },
      neuroTip: 'Ne t’arrête jamais au premier terme : les 2 termes dans la parenthèse doivent être multipliés !',
      quiz: [
        { q: 'Développe : 4(x + 3) = ?', options: ['4x + 3', '4x + 12', '7x'], answer: 1, hint: '4×x = 4x et 4×3 = 12 → 4x + 12.' }
      ]
    }
  }),

  makeLesson({
    id: '4e-equations-balance',
    grade: '4ème',
    emoji: '⚖️',
    title: 'Équations du 1er degré (inconnue des 2 côtés & problèmes)',
    hook: 'Résoudre 5x − 3 = 2x + 9 avec la logique de la Balance Magique.',
    durationSec: 27,
    method: '🇸🇬 Singapour • Balance d’équilibre',
    brique: 'Équations & Algèbre',
    labLink: 'balance',
    cpa: {
      concrete: 'Quand x est des deux côtés (5x − 3 = 2x + 9), on rassemble tous les x à gauche en retirant 2x des deux côtés → 3x − 3 = 9.',
      pictorial: 'Ensuite on neutralise −3 en ajoutant +3 des deux côtés → 3x = 12. Enfin on divise par 3 → x = 4 !',
      abstract: 'Vérification obligatoire : Gauche = 5×4 − 3 = 17 ; Droite = 2×4 + 9 = 17. Égalité vérifiée !'
    },
    neuroTip: 'Méthode infaillible en 3 étapes : 1) Les x à gauche, 2) Les nombres à droite, 3) Je divise par le nombre devant x.',
    videoScript: [
      { duration: 5.5, caption: 'Équation 2x + 3 = 11 : imagine une balance en équilibre !', voice: 'Résoudre deux x plus trois égale onze, c’est garder une balance en équilibre parfait.', visual: 'balance_anim', params: { step: 0 } },
      { duration: 5.5, caption: 'Étape 1 : enlève 3 à gauche ET 3 à droite → 2x = 8.', voice: 'On veut les boîtes x toutes seules. On enlève trois de chaque côté : il reste deux x égale huit.', visual: 'balance_anim', params: { step: 1 } },
      { duration: 5.5, caption: 'Étape 2 : divise par 2 des deux côtés → x = 4 !', voice: 'Deux boîtes pèsent huit, donc une boîte pèse la moitié : on divise par deux, x égale quatre !', visual: 'balance_anim', params: { step: 2 } },
      { duration: 5.5, caption: 'Vérification : 2 × 4 + 3 = 11. Balance équilibrée !', voice: 'Vérifions : deux fois quatre plus trois égale onze. Tu es sûr à cent pour cent d’avoir juste !', visual: 'balance_anim', params: { step: 3 } }
    ],
    quiz: [
      { q: 'Résous : 5x − 3 = 2x + 9', options: ['x = 4', 'x = 2', 'x = 6'], answer: 0, hint: 'Retire 2x : 3x − 3 = 9. Ajoute 3 : 3x = 12. Divise par 3 : x = 4.' },
      { q: 'Résous : 4x + 5 = 2x − 3', options: ['x = −4', 'x = 4', 'x = −1'], answer: 0, hint: '2x + 5 = −3 → 2x = −8 → x = −4.' }
    ],
    ulis: {
      hook: 'Version ULIS : équations simples à une inconnue (2x + 3 = 11) avec la Balance.',
      cpa: {
        concrete: 'Ce que tu retires à gauche de la balance, tu le retires à droite !',
        pictorial: '2x + 3 = 11 → enlève 3 → 2x = 8 → divise par 2 → x = 4.',
        abstract: 'Vérif : 2 × 4 + 3 = 11 !'
      },
      neuroTip: 'Teste toujours ta réponse en remplaçant x dans l’équation de départ.',
      quiz: [
        { q: 'Résous : 2x + 3 = 11', options: ['x = 4', 'x = 7', 'x = 5'], answer: 0, hint: 'Enlève 3 : 2x = 8, puis 8 ÷ 2 = 4.' }
      ]
    }
  }),

  makeLesson({
    id: '4e-pythagore',
    grade: '4ème',
    emoji: '📐',
    title: 'Théorème de Pythagore, côté droit & Réciproque',
    hook: 'Calculer l’hypoténuse, un côté de l’angle droit (soustraction !) et prouver qu’un triangle est rectangle.',
    durationSec: 26,
    method: '🇯🇵 Preuve visuelle par aires',
    brique: 'Géométrie visuelle',
    labLink: 'pythagore',
    cpa: {
      concrete: 'Chercher le PLUS GRAND côté (hypoténuse) → on ADDITIONNE les carrés : c² = a² + b². Chercher un PETIT côté → on SOUSTRAIT : a² = c² − b² !',
      pictorial: 'Réciproque : calcule séparément (plus grand côté)² et (somme des 2 autres carrés). S’ils sont égaux, le triangle EST rectangle !',
      abstract: 'Exemple côté droit : c = 13, b = 12 → a² = 13² − 12² = 169 − 144 = 25 → a = √25 = 5.'
    },
    neuroTip: 'Rédaction type contrôle pour la réciproque : calcule les 2 côtés SÉPARÉMENT, jamais d’égalité avant d’avoir vérifié !',
    videoScript: [
      { duration: 5.5, caption: 'Dans un triangle rectangle, colle un carré sur chaque côté !', voice: 'Voici le secret de Pythagore : dans un triangle rectangle, dessine un carré sur chaque côté.', visual: 'pythagore_anim', params: { step: 0 } },
      { duration: 5.5, caption: 'Petit carré : 3×3 = 9. Moyen carré : 4×4 = 16.', voice: 'Le petit carré fait trois fois trois égale neuf. Le moyen carré fait quatre fois quatre égale seize.', visual: 'pythagore_anim', params: { step: 1 } },
      { duration: 5.5, caption: 'Additionne les deux : 9 + 16 = 25 !', voice: 'Si tu verses l’eau des deux carrés dans le grand carré, neuf plus seize égale vingt-cinq !', visual: 'pythagore_anim', params: { step: 2 } },
      { duration: 5.5, caption: 'Quel nombre × lui-même fait 25 ? 5 ! Donc c = 5.', voice: 'Vingt-cinq, c’est cinq fois cinq ! Donc le grand côté mesure exactement cinq !', visual: 'pythagore_anim', params: { step: 3 } }
    ],
    quiz: [
      { q: 'Triangle rectangle : hypoténuse = 10 cm, un côté droit = 6 cm. Combien mesure l’autre côté droit ?', options: ['8 cm', '4 cm', '11,6 cm'], answer: 0, hint: 'On cherche un petit côté → soustraction ! 10² − 6² = 100 − 36 = 64 → √64 = 8 cm.' },
      { q: 'Un triangle a pour côtés 5 cm, 12 cm et 13 cm. Est-il rectangle ?', options: ['Oui (5² + 12² = 169 = 13²)', 'Non'], answer: 0, hint: '25 + 144 = 169 et 13² = 169 → égalité vérifiée !' }
    ],
    ulis: {
      hook: 'Version ULIS : voir les 3 carrés a² + b² = c² sur le triangle rectangle.',
      cpa: {
        concrete: '3² = 9 et 4² = 16. En versant les deux dans le grand carré : 9 + 16 = 25.',
        pictorial: '5 × 5 = 25 → donc le grand côté vaut 5.',
        abstract: 'a² + b² = c² (uniquement avec un angle droit).'
      },
      neuroTip: 'L’hypoténuse est toujours le côté en face de l’angle droit.',
      quiz: [
        { q: 'Si a = 6 et b = 8, combien vaut a² + b² ?', options: ['14', '100', '48'], answer: 1, hint: '36 + 64 = 100 (et √100 = 10).' }
      ]
    }
  }),

  makeLesson({
    id: '4e-cosinus-vitesse',
    grade: '4ème',
    emoji: '🏎️',
    title: 'Proportionnalité 4ème : Vitesse (v = d/t), Pourcentages & Cosinus',
    hook: 'Le triangle magique d / (v × t) et le cosinus d’un angle aigu (CAH).',
    method: '🧠 Triangle mnémotechnique',
    brique: 'Proportionnalité & Pourcentages',
    cpa: {
      concrete: 'Vitesse = Distance ÷ Temps. Exemple : 150 km en 2h → v = 150 ÷ 2 = 75 km/h.',
      pictorial: 'Dans un triangle rectangle, Cos(angle) = Côté Adjacent ÷ Hypoténuse (CAH).',
      abstract: 'd = v × t  •  t = d ÷ v  •  cos(Â) = Adjacent / Hypoténuse.'
    },
    neuroTip: 'Attention aux minutes ! 1h30 = 1,5 h (et JAMAIS 1,30 h !). 30 min = 0,5 h ; 15 min = 0,25 h.',
    quiz: [
      { q: 'Un train parcourt 240 km en 1h30 (1,5 h). Quelle est sa vitesse moyenne ?', options: ['160 km/h', '185 km/h', '120 km/h'], answer: 0, hint: 'v = 240 ÷ 1,5 = 160 km/h.' },
      { q: 'Dans un triangle rectangle, cos(Â) = ?', options: ['Opposé / Hypoténuse', 'Adjacent / Hypoténuse', 'Hypoténuse / Adjacent'], answer: 1, hint: 'CAH : Cosinus = Adjacent / Hypoténuse.' }
    ]
  }),

  makeLesson({
    id: '4e-stats-probas-pyramide',
    grade: '4ème',
    emoji: '🎲',
    title: 'Statistiques (moyenne pondérée, médiane), Probabilités & Pyramides',
    hook: 'Différence moyenne vs médiane, calculer une probabilité et volume d’une pyramide.',
    method: '🇫🇮 Exemples concrets de vie réelle',
    brique: 'Proportionnalité & Pourcentages',
    cpa: {
      concrete: 'Médiane = la valeur du MILIEU quand les notes sont rangées dans l’ordre croissant !',
      pictorial: 'Probabilité = (Nombre de cas favorables) ÷ (Nombre total de cas possibles), toujours entre 0 et 1.',
      abstract: 'Volume pyramide ou cône = (Aire de la base × Hauteur) ÷ 3.'
    },
    neuroTip: 'Toujours ranger la liste du plus petit au plus grand AVANT de chercher la médiane !',
    quiz: [
      { q: 'Quelle est la médiane de la série déjà rangée : 8 ; 10 ; 12 ; 15 ; 19 ?', options: ['12', '12,8', '15'], answer: 0, hint: 'Il y a 5 valeurs : la valeur pile au milieu (la 3ème) est 12.' },
      { q: 'On lance un dé à 6 faces. Probabilité d’obtenir un nombre pair (2, 4 ou 6) ?', options: ['1/6', '3/6 (= 1/2)', '2/6'], answer: 1, hint: '3 cas favorables sur 6 possibles = 3/6 = 1/2 = 0,5.' }
    ]
  }),

  makeLesson({
    id: '4e-translations-rotations-3d',
    grade: '4ème',
    emoji: '🔄',
    title: 'Translations, Rotations, Triangles semblables & Repérage 3D',
    hook: 'Glisser une figure (translation), la faire pivoter (rotation) et repérer un point (x ; y ; z).',
    method: '🇯🇵 Mouvement géométrique',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Une translation fait GLISSER une figure en ligne droite sans la tourner (comme un téléphérique). Une rotation la fait TOURNER autour d’un centre d’un certain angle.',
      pictorial: 'Deux triangles semblables ont exactement les mêmes angles : leurs côtés sont donc proportionnels !',
      abstract: 'Dans un pavé 3D, un point a 3 coordonnées : (abscisse ; ordonnée ; altitude z).'
    },
    neuroTip: 'Translation = glisser (flèche). Rotation = tourner (centre + angle + sens horaire/anti-horaire).',
    quiz: [
      { q: 'Quelle transformation déplace une figure en la faisant simplement glisser sans la tourner ?', options: ['Une rotation', 'Une translation', 'Une symétrie'], answer: 1, hint: 'Glisser sans tourner = translation !' },
      { q: 'Dans un pavé droit en 3D, combien de coordonnées faut-il pour repérer un point ?', options: ['2 coordonnées', '3 coordonnées (x, y, z)', '4 coordonnées'], answer: 1, hint: 'Largeur (x), profondeur (y) et hauteur/altitude (z) = 3 coordonnées.' }
    ]
  }),

  makeLesson({
    id: '4e-algo-variables-boucles',
    grade: '4ème',
    emoji: '💻',
    title: 'Algorithmique 4ème (Scratch) : variables, programmes de calcul & boucles',
    hook: 'Traduire un programme Scratch avec variable x en une expression littérale.',
    method: '🧠 Pont Code ↔ Algèbre',
    brique: 'Calcul littéral & Priorités',
    cpa: {
      concrete: 'Une VARIABLE est une boîte mémoire (exactement comme x en algèbre !). « Mettre x à x × 3 » puis « Ajouter 5 à x » calcule 3x + 5.',
      pictorial: 'Suis toujours le programme ligne par ligne en notant la nouvelle valeur de la variable dans un petit tableau de suivi.',
      abstract: 'Relier Scratch au calcul littéral permet de vérifier un résultat en un clin d’œil.'
    },
    neuroTip: 'Écris un mini-tableau avec une colonne par variable : tu ne perdras jamais le fil d’une boucle !',
    quiz: [
      { q: 'On met « nombre » à 4, puis « mettre nombre à nombre × 2 », puis « ajouter 3 à nombre ». Quelle est la valeur finale ?', options: ['11', '14', '9'], answer: 0, hint: '4 × 2 = 8, puis 8 + 3 = 11 !' }
    ]
  }),

  // ===========================================================================
  // 3ÈME (Cycle 4 — PROGRAMME OFFICIEL COMPLET BREVET + VERSION ULIS)
  // ===========================================================================
  makeLesson({
    id: '3e-arithmetique',
    grade: '3ème',
    emoji: '🔐',
    title: 'Arithmétique : nombres premiers, décomposition & fractions irréductibles',
    hook: 'Décomposer 84 en facteurs premiers et rendre 84/126 irréductible en 10s.',
    method: '🇸🇬 Arbre de facteurs premiers',
    brique: 'Calcul mental & bases',
    cpa: {
      concrete: 'Un nombre premier n’a que 2 diviseurs (1 et lui-même) : 2, 3, 5, 7, 11, 13, 17, 19, 23… (1 n’est PAS premier !).',
      pictorial: '84 = 2 × 42 = 2 × 2 × 21 = 2² × 3 × 7. En barrant les facteurs communs en haut et en bas, la fraction devient irréductible !',
      abstract: '84/126 = (2×2×3×7) / (2×3×3×7) = 2/3. Aussi utilisé pour les problèmes d’engrenages et de lots identiques.'
    },
    neuroTip: 'Retiens les 8 premiers nombres premiers : 2, 3, 5, 7, 11, 13, 17, 19.',
    quiz: [
      { q: 'Quelle est la décomposition en facteurs premiers de 60 ?', options: ['2² × 3 × 5', '4 × 15', '2 × 3 × 10'], answer: 0, hint: 'Tous les facteurs doivent être premiers : 60 = 2 × 2 × 3 × 5 = 2² × 3 × 5.' },
      { q: 'Lequel de ces nombres est premier ?', options: ['21', '23', '27'], answer: 1, hint: '21 = 3×7 et 27 = 3×9 ; seul 23 n’est divisible que par 1 et 23.' }
    ],
    ulis: {
      hook: 'Version ULIS : repérer les nombres premiers (2, 3, 5, 7, 11) et les critères de divisibilité.',
      cpa: {
        concrete: 'Un nombre pair se divise par 2. Si finit par 0 ou 5 → divisible par 5.',
        pictorial: 'Un nombre premier ne peut pas se partager en paquets égaux (ex: 7 billes).',
        abstract: 'Exemples premiers : 2, 3, 5, 7, 11, 13.'
      },
      neuroTip: 'Critère par 3 : additionne les chiffres ! 123 → 1+2+3 = 6 (dans la table de 3 !).',
      quiz: [
        { q: 'Le nombre 15 est-il divisible par 5 ?', options: ['Oui (finit par 5)', 'Non'], answer: 0, hint: 'Tout nombre finissant par 0 ou 5 est divisible par 5.' }
      ]
    }
  }),

  makeLesson({
    id: '3e-identites-equations-produit',
    grade: '3ème',
    emoji: '💎',
    title: 'Identités remarquables, factorisation & équations produits nuls',
    hook: 'Reconnaître a² − b² = (a − b)(a + b) et résoudre (2x − 6)(x + 5) = 0.',
    method: '🇯🇵 Logique produit nul',
    brique: 'Équations & Algèbre',
    cpa: {
      concrete: 'Si le produit de 2 nombres vaut 0, c’est qu’au moins l’un des deux vaut 0 !',
      pictorial: '(2x − 6)(x + 5) = 0  ⇔  2x − 6 = 0 (donc x = 3)  OU  x + 5 = 0 (donc x = −5). Il y a 2 solutions !',
      abstract: 'Identité clé de 3ème : a² − b² = (a − b)(a + b). Exemple : x² − 25 = (x − 5)(x + 5).'
    },
    neuroTip: 'Ne développe JAMAIS une équation produit nul comme (x−3)(x+4)=0 : elle est déjà prête à résoudre en 2 mini-équations !',
    quiz: [
      { q: 'Quelles sont les solutions de (x − 4)(x + 7) = 0 ?', options: ['x = 4 ou x = −7', 'x = −4 ou x = 7', 'x = 28'], answer: 0, hint: 'x − 4 = 0 → x = 4 ; x + 7 = 0 → x = −7.' },
      { q: 'Factorise x² − 49 grâce à a² − b² :', options: ['(x − 7)²', '(x − 7)(x + 7)', '(x − 49)(x + 1)'], answer: 1, hint: '49 = 7² donc x² − 7² = (x − 7)(x + 7).' }
    ],
    ulis: {
      hook: 'Version ULIS : résoudre facilement (x − 3)(x + 2) = 0 en 2 petites étapes.',
      cpa: {
        concrete: 'Un produit vaut 0 si la 1ère parenthèse vaut 0 OU la 2ème vaut 0.',
        pictorial: 'x − 3 = 0 donne x = 3.  x + 2 = 0 donne x = −2.',
        abstract: 'On change juste le signe pour annuler chaque parenthèse !'
      },
      neuroTip: 'Deux parenthèses = deux solutions !',
      quiz: [
        { q: 'Pour quelle valeur de x la parenthèse (x − 5) vaut-elle 0 ?', options: ['x = 5', 'x = −5', 'x = 0'], answer: 0, hint: '5 − 5 = 0 !' }
      ]
    }
  }),

  makeLesson({
    id: '3e-fonctions',
    grade: '3ème',
    emoji: '🏭',
    title: 'Fonctions linéaires & affines : image, antécédent & graphique',
    hook: 'Lire f(x) = ax + b sur un graphique (pente a, départ b) et trouver un antécédent.',
    durationSec: 20,
    method: '🇫🇮 Machine + Lecture graphique',
    brique: 'Équations & Algèbre',
    labLink: 'function',
    cpa: {
      concrete: 'Fonction linéaire f(x) = ax : passe par l’origine (0;0) (situation proportionnelle). Fonction affine f(x) = ax + b : droite qui coupe l’axe vertical en b.',
      pictorial: 'Calculer une IMAGE : on remplace x. Chercher un ANTÉCÉDENT de 11 par f(x)=2x+3 : on résout l’équation 2x + 3 = 11 → x = 4 !',
      abstract: 'Sur un graphique : Antécédents sur l’axe horizontal (abscisses x), Images sur l’axe vertical (ordonnées y).'
    },
    neuroTip: 'Mémo graphique : A-bscisse = A-ntécédent (axe horizontal). Ordonnée = Image (axe vertical).',
    videoScript: [
      { duration: 5, caption: 'Une fonction f(x), c’est une machine à transformer les nombres !', voice: 'Une fonction f de x, c’est juste une machine avec une recette secrète.', visual: 'function_anim', params: { step: 0 } },
      { duration: 5, caption: 'Recette de la machine : f(x) = 2x + 1 (×2 puis +1).', voice: 'Ici la recette est : multiplie par deux, puis ajoute un.', visual: 'function_anim', params: { step: 1 } },
      { duration: 5, caption: 'On entre x = 4 dans le tuyau → 4 × 2 + 1 = 9 !', voice: 'On fait entrer le nombre quatre : quatre fois deux huit, plus un égale neuf !', visual: 'function_anim', params: { step: 2 } },
      { duration: 5, caption: 'On écrit f(4) = 9. 4 est l’antécédent, 9 est l’image !', voice: 'On note f de quatre égale neuf. Neuf est l’image de quatre par la machine !', visual: 'function_anim', params: { step: 3 } }
    ],
    quiz: [
      { q: 'Soit f(x) = 3x − 2. Quel est l’antécédent de 13 ?', options: ['x = 5', 'x = 37', 'x = 4'], answer: 0, hint: 'On résout 3x − 2 = 13 → 3x = 15 → x = 5.' },
      { q: 'Dans f(x) = −2x + 5, où la droite coupe-t-elle l’axe vertical (ordonnée à l’origine) ?', options: ['En 5', 'En −2', 'En 0'], answer: 0, hint: 'Pour x = 0, f(0) = 5 → c’est la valeur b = 5.' }
    ],
    ulis: {
      hook: 'Version ULIS : la machine f(x) transforme le nombre d’entrée x en résultat de sortie.',
      cpa: {
        concrete: 'Machine f(x) = 2x + 1 : tu entres 4 → 2×4 + 1 = 9.',
        pictorial: 'Entrée = 4 (antécédent), Sortie = 9 (image).',
        abstract: 'On écrit f(4) = 9.'
      },
      neuroTip: 'Remplace simplement la lettre x par le nombre donné !',
      quiz: [
        { q: 'Si f(x) = 2x + 1, combien vaut f(3) ?', options: ['7', '6', '5'], answer: 0, hint: '2 × 3 + 1 = 7.' }
      ]
    }
  }),

  makeLesson({
    id: '3e-thales',
    grade: '3ème',
    emoji: '🔍',
    title: 'Théorème de Thalès (emboîté & papillon) et Réciproque',
    hook: 'Calculer une longueur par produit en croix et prouver si 2 droites sont parallèles.',
    durationSec: 20,
    method: '🇯🇵 Japon • Zoom & Papillon',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Si (MN) // (BC), les longueurs du petit et du grand triangle sont proportionnelles : AM/AB = AN/AC = MN/BC.',
      pictorial: 'Valable aussi en configuration PAPILLON (les 2 triangles se touchent par un sommet commun A) !',
      abstract: 'Réciproque : calcule AM/AB et AN/AC séparément (avec points alignés dans le même ordre). Égaux → droites parallèles !'
    },
    neuroTip: 'Pour écrire les rapports sans jamais te tromper : mets toujours le PETIT triangle en haut et le GRAND triangle en bas !',
    videoScript: [
      { duration: 5, caption: 'Thalès = un petit triangle et un grand triangle (droites parallèles).', voice: 'Le théorème de Thalès, c’est simplement un zoom photo entre un petit triangle et un grand triangle.', visual: 'thales_anim', params: { step: 0 } },
      { duration: 5, caption: 'Si le côté passe de 3 cm à 6 cm, le ZOOM est de ×2 !', voice: 'Regarde : le petit côté passe de trois centimètres à six centimètres. Le zoom est donc fois deux !', visual: 'thales_anim', params: { step: 1 } },
      { duration: 5, caption: 'Alors TOUS les autres côtés subissent le même zoom ×2 !', voice: 'Donc tous les autres côtés sont aussi multipliés par deux.', visual: 'thales_anim', params: { step: 2 } },
      { duration: 5, caption: 'Le côté de 4 cm devient 4 × 2 = 8 cm ! Facile !', voice: 'Le côté de quatre centimètres devient huit centimètres. C’est tout ça, Thalès !', visual: 'thales_anim', params: { step: 3 } }
    ],
    quiz: [
      { q: 'Dans une figure de Thalès, AM = 3, AB = 9 et AN = 4. Combien mesure AC ?', options: ['12', '10', '16'], answer: 0, hint: '3/9 = 4/AC → AC = (9 × 4) ÷ 3 = 12.' },
      { q: 'Pour prouver que deux droites sont parallèles, on utilise :', options: ['Le théorème de Pythagore', 'La réciproque de Thalès', 'La trigonométrie'], answer: 1, hint: 'Thalès / Réciproque de Thalès = parallélisme !' }
    ],
    ulis: {
      hook: 'Version ULIS : Thalès = un Zoom Photo entre un petit et un grand triangle.',
      cpa: {
        concrete: 'Si le petit côté de 3 cm devient 6 cm, le zoom est ×2.',
        pictorial: 'Tous les autres côtés sont aussi multipliés par 2 !',
        abstract: '4 cm × 2 = 8 cm.'
      },
      neuroTip: 'Trouve le coefficient de zoom (Grand ÷ Petit), puis multiplie !',
      quiz: [
        { q: 'Le zoom est ×3. Un côté de 5 cm devient :', options: ['8 cm', '15 cm', '10 cm'], answer: 1, hint: '5 × 3 = 15 cm.' }
      ]
    }
  }),

  makeLesson({
    id: '3e-trigonometrie',
    grade: '3ème',
    emoji: '📐',
    title: 'Trigonométrie complète : SOH-CAH-TOA (Sin, Cos, Tan)',
    hook: 'Choisir la bonne formule en 3 secondes et calculer une longueur ou un angle.',
    method: '🧠 Acronyme SOH-CAH-TOA',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Repère toujours les 3 côtés par rapport à l’angle : Hypoténuse (en face de 90°), Opposé (en face de l’angle), Adjacent (collé à l’angle).',
      pictorial: 'SOH : Sin = Opp/Hyp  •  CAH : Cos = Adj/Hyp  •  TOA : Tan = Opp/Adj.',
      abstract: 'Pour trouver un ANGLE à la calculatrice, utilise Arccos / Arcsin / Arctan (touche 2nde) — vérifie le mode DEGRÉS !'
    },
    neuroTip: 'Écris « SOH CAH TOA » tout en haut de ta copie de Brevet dès le début de l’épreuve !',
    quiz: [
      { q: 'On connaît le côté Opposé et le côté Adjacent à l’angle Â. Quelle formule choisir ?', options: ['Sinus (SOH)', 'Cosinus (CAH)', 'Tangente (TOA)'], answer: 2, hint: 'Opposé + Adjacent → TOA (Tangente) !' },
      { q: 'Quelle touche utilise-t-on pour trouver la mesure d’un angle en degrés ?', options: ['sin / cos / tan', 'arcsin / arccos / arctan (2nde)', '√'], answer: 1, hint: 'Pour remonter à l’angle, on utilise la fonction inverse (Arc / 2nde).' }
    ],
    ulis: {
      hook: 'Version ULIS : repérer Hypoténuse, Opposé et Adjacent avec 3 couleurs.',
      cpa: {
        concrete: 'Hypoténuse = le plus grand côté. Opposé = le mur en face de l’angle.',
        pictorial: 'Adjacent = le mur qui touche l’angle.',
        abstract: 'SOH (Sin = O/H) • CAH (Cos = A/H) • TOA (Tan = O/A).'
      },
      neuroTip: 'Colorie l’angle en jaune : le côté qui NE touche PAS le jaune est l’Opposé !',
      quiz: [
        { q: 'Dans SOH-CAH-TOA, que veut dire le H ?', options: ['Hauteur', 'Hypoténuse', 'Horizontal'], answer: 1, hint: 'H = Hypoténuse !' }
      ]
    }
  }),

  makeLesson({
    id: '3e-homotheties-volumes',
    grade: '3ème',
    emoji: '🌍',
    title: 'Homothéties (k, k², k³) & Sphère / Boule',
    hook: 'Pourquoi doubler les côtés (×2) multiplie l’AIRE par 4 et le VOLUME par 8 !',
    method: '🇯🇵 Changement d’échelle visuel',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'Un cube de 1 cm agrandi ×2 a un côté de 2 cm, une face de 2² = 4 cm², et un volume de 2³ = 8 cm³ !',
      pictorial: 'Si les longueurs sont multipliées par k : Aires × k² et Volumes × k³.',
      abstract: 'Aire sphère = 4 × π × R²  •  Volume boule = (4/3) × π × R³.'
    },
    neuroTip: 'Pense aux exposants des unités : cm (puissance 1 → ×k), cm² (→ ×k²), cm³ (→ ×k³) !',
    quiz: [
      { q: 'On agrandit un solide avec un rapport k = 3. Par combien son VOLUME est-il multiplié ?', options: ['× 3', '× 9', '× 27'], answer: 2, hint: 'Volume = cm³ → × k³ = 3³ = 3 × 3 × 3 = 27 !' },
      { q: 'On réduit une figure avec k = 0,5. Par combien son AIRE est-elle multipliée ?', options: ['× 0,5', '× 0,25', '× 0,125'], answer: 1, hint: 'Aire = cm² → × k² = 0,5² = 0,25.' }
    ]
  }),

  makeLesson({
    id: '3e-pourcentages',
    grade: '3ème',
    emoji: '🏷️',
    title: 'Pourcentages d’évolution (coefficients multiplicateurs) & Probabilités à 2 épreuves',
    hook: 'Augmenter de 20 % = ×1,20 ; baisser de 20 % = ×0,80 + arbres de probabilités.',
    durationSec: 18,
    method: '🧠 Coefficients multiplicateurs',
    brique: 'Proportionnalité & Pourcentages',
    cpa: {
      concrete: 'Une baisse de 20 % puis une hausse de 20 % NE revient PAS au prix de départ : 100 × 0,8 × 1,2 = 96 € !',
      pictorial: 'Arbre de probabilités à 2 épreuves : on MULTIPLIE les probabilités le long d’un chemin.',
      abstract: '+t % → × (1 + t/100)  •  −t % → × (1 − t/100).'
    },
    neuroTip: 'Sur un arbre de probabilités, la somme des branches qui partent d’un même nœud vaut TOUJOURS 1.',
    quiz: [
      { q: 'Par quel nombre multiplie-t-on un prix pour appliquer une réduction de 15 % ?', options: ['× 0,15', '× 0,85', '× 1,15'], answer: 1, hint: '1 − 0,15 = 0,85 !' },
      { q: 'On lance 2 fois une pièce équilibrée. Probabilité d’obtenir Pile PUIS Pile ?', options: ['1/2', '1/4', '1/3'], answer: 1, hint: 'On multiplie le long du chemin : (1/2) × (1/2) = 1/4.' }
    ],
    ulis: {
      hook: 'Version ULIS : calculer −10 %, −20 % et −50 % de tête facilement.',
      cpa: {
        concrete: 'Baskets à 80 € avec −20 % : 10 % = 8 €, donc 20 % = 16 € de réduction.',
        pictorial: '80 € − 16 € = 64 €.',
        abstract: '10 % = divise par 10 • 50 % = la moitié.'
      },
      neuroTip: 'Trouve toujours 10 % en premier !',
      quiz: [
        { q: 'Un jeu à 50 € a −10 %. Quel est le nouveau prix ?', options: ['45 €', '40 €', '49 €'], answer: 0, hint: '10 % de 50 € = 5 €, donc 50 − 5 = 45 €.' }
      ]
    }
  }),

  makeLesson({
    id: '3e-inequations-systemes',
    grade: '3ème',
    emoji: '⚖️',
    title: 'Inéquations du 1er degré & étendue / quartiles (Brevet)',
    hook: 'La seule règle piège des inéquations : diviser par un NÉGATIF retourne le signe < en > !',
    method: '🧠 Alerte signe négatif',
    brique: 'Équations & Algèbre',
    cpa: {
      concrete: 'Résoudre 3x − 5 < 10 fonctionne comme une équation : 3x < 15 → x < 5.',
      pictorial: 'MAIS si on divise par un nombre NÉGATIF (ex: −2x < 6), on RETOURNE le sens de l’inégalité : x > −3 !',
      abstract: 'En statistiques : Étendue = Valeur max − Valeur min (mesure la dispersion des notes).'
    },
    neuroTip: 'Vérifie avec un exemple simple : 2 < 4, mais si tu multiplies par −1, −2 > −4 ! Le signe se retourne bien.',
    quiz: [
      { q: 'Résous l’inéquation : −2x < 8', options: ['x < −4', 'x > −4', 'x > 4'], answer: 1, hint: 'On divise par −2 (négatif), donc < devient > : x > −4 !' },
      { q: 'Quelle est l’étendue de la série : 7 ; 11 ; 14 ; 19 ?', options: ['12', '19', '12,75'], answer: 0, hint: 'Étendue = Max − Min = 19 − 7 = 12.' }
    ]
  }),

  makeLesson({
    id: '3e-sections-sphere-algo',
    grade: '3ème',
    emoji: '🌐',
    title: 'Sections de solides, Coordonnées sur la sphère & Algorithmique Brevet',
    hook: 'Couper un cylindre ou une pyramide, lire latitude/longitude et réussir l’exercice Scratch du Brevet.',
    method: '🇯🇵 Vision 3D & Latitude/Longitude',
    brique: 'Géométrie visuelle',
    cpa: {
      concrete: 'La section d’une sphère par un plan est toujours un CERCLE. La section d’une pyramide parallèlement à sa base est une RÉDUCTION de sa base.',
      pictorial: 'Sur la Terre : Latitude = Nord / Sud (par rapport à l’Équateur). Longitude = Est / Ouest (par rapport au méridien de Greenwich).',
      abstract: 'Au Brevet, l’exercice d’algorithmique demande souvent de prévoir le dessin ou la valeur finale d’une boucle avec variable.'
    },
    neuroTip: 'Mémo géo-maths : L-atitude = « L’échelle » (on monte au Nord ou on descend au Sud).',
    quiz: [
      { q: 'Quelle est la forme de la section d’une sphère coupée par un plan ?', options: ['Un carré', 'Un cercle', 'Un triangle'], answer: 1, hint: 'Si tu coupes une orange au couteau, la tranche est toujours un cercle !' },
      { q: 'La latitude d’une ville s’exprime en degrés :', options: ['Nord ou Sud', 'Est ou Ouest'], answer: 0, hint: 'Latitude = Nord/Sud (Équateur) ; Longitude = Est/Ouest (Greenwich).' }
    ]
  })
];
