export type Lang = 'de' | 'en' | 'fr' | 'ru';

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'de', label: 'Deutsch' },
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
  { id: 'ru', label: 'Русский' },
];

export type Copy = {
  brand: string;
  headlineA: string;
  headlineB: string;
  kicker: string;
  tagline: string;
  cta: string;
  ctaNote: string;
  languageLabel: string;
  back: string;
  clear: string;
  undo: string;
  hint: string;
  howToTitle: string;
  howTo1: string;
  howTo2: string;
  arrowTip: string;
  level: string;
  placed: string;
  statusOk: string;
  statusStuck: string;
  statusWon: string;
  noteStart: string;
  noteStuck: string;
  noteHintStart: string;
  noteHint: string;
  noteSolved: string;
  winKicker: string;
  winTitle: string;
  winBody: string;
  winAgain: string;
  winNext: string;
  winAll: string;
  legendWall: string;
  legendMoves: string;
  bot: string;
  botLevel: string;
  newLevel: string;
  botThinking: string;
  time: string;
  winTime: string;
  startGame: string;
  turnCube: string;
  modeGrid: string;
  modeGridDesc: string;
  modeCube: string;
  modeCubeDesc: string;
  cubeLevel: string;
  cubeNote: string;
  cubeHowTo1: string;
  cubeHowTo2: string;
  cubeArrowTip: string;
  cubeLegendMoves: string;
  rotateLeft: string;
  rotateRight: string;
  rotateUp: string;
  rotateDown: string;
};

export const STRINGS: Record<Lang, Copy> = {
  de: {
    brand: 'Numbrix',
    headlineA: '',
    headlineB: 'Numbrix',
    kicker: 'PUZZLE-SPIEL · ENDLOSE FELDER',
    tagline:
      'Die Zahlen liegen schon auf dem Feld. Verbinde sie der Reihe nach – und lass kein Feld offen.',
    cta: 'Feld öffnen & spielen',
    ctaNote: '12 Level + Bot · kein Zeitdruck · keine Anmeldung',
    languageLabel: 'Sprache',
    back: 'Zurück',
    clear: 'Leeren',
    undo: 'Rückgängig',
    hint: 'Tipp',
    howToTitle: 'So funktioniert’s',
    howTo1: 'Verbinde die Zahlen der Reihe nach',
    howTo2: 'Jedes Feld füllen',
    arrowTip: 'Tipp: Pfeiltasten setzen die nächste Zahl.',
    level: 'Level',
    placed: 'gesetzt',
    statusOk: 'Lösung möglich',
    statusStuck: 'Festgefahren',
    statusWon: 'Geschafft',
    noteStart: 'Starte auf der 1 und ziehe weiter – Feld für Feld.',
    noteStuck: 'Kein Weg mehr frei. Nimm Züge zurück oder leere das Feld.',
    noteHintStart: 'Violett markiert: von hier aus bleibt das Feld komplett füllbar.',
    noteHint: 'Violett markiert: diese Felder verbauen den Rest nicht.',
    noteSolved: 'Alle Felder gefüllt – Level geschafft.',
    winKicker: 'Level gelöst',
    winTitle: 'Feld voll, Weg komplett',
    winBody: 'Alle {n} Felder gefüllt – der Pfad verbindet 1 bis {k}.',
    winAgain: 'Nochmal',
    winNext: 'Nächstes Level',
    winAll: 'Von vorn',
    legendWall: 'Barrikade – nicht überquerbar',
    legendMoves: 'Nur waagerecht und senkrecht',
    bot: 'Bot',
    botLevel: 'Bot-Level',
    newLevel: 'Neues Level',
    botThinking: 'Der Bot baut ein neues Feld …',
    time: 'Zeit',
    winTime: 'Zeit: {t}',
    startGame: 'Spiel starten',
    turnCube: 'Würfel drehen',
    modeGrid: 'Klassisch',
    modeGridDesc: 'Flaches Feld · 12 Level',
    modeCube: 'Würfel',
    modeCubeDesc: 'Sechs Flächen · ein Pfad',
    cubeLevel: 'Würfel-Level',
    cubeNote: 'Drehe den Würfel und fülle alle sechs Flächen.',
    cubeHowTo1: 'Über die Würfelkanten weiter',
    cubeHowTo2: 'Alle sechs Flächen füllen',
    cubeArrowTip: 'Der Joystick dreht den Würfel. Über die Kacheln ziehst du den Pfad.',
    cubeLegendMoves: 'Auch über die Würfelkanten',
    rotateLeft: 'Nach links drehen',
    rotateRight: 'Nach rechts drehen',
    rotateUp: 'Nach oben drehen',
    rotateDown: 'Nach unten drehen',
  },
  en: {
    brand: 'Numbrix',
    headlineA: '',
    headlineB: 'Numbrix',
    kicker: 'PUZZLE GAME · ENDLESS GRIDS',
    tagline:
      'The numbers are already on the grid. Connect them in order – and leave no square empty.',
    cta: 'Open the grid & play',
    ctaNote: '12 levels + bot · no time pressure · no sign-up',
    languageLabel: 'Language',
    back: 'Back',
    clear: 'Clear',
    undo: 'Undo',
    hint: 'Hint',
    howToTitle: 'How to play',
    howTo1: 'Connect the numbers in order',
    howTo2: 'Fill every square',
    arrowTip: 'Tip: arrow keys place the next number.',
    level: 'Level',
    placed: 'placed',
    statusOk: 'Solvable',
    statusStuck: 'Stuck',
    statusWon: 'Solved',
    noteStart: 'Tap 1, then keep drawing – square by square.',
    noteStuck: 'No path left. Undo a few steps or clear the grid.',
    noteHintStart: 'In violet: from these squares the grid can still be filled.',
    noteHint: 'In violet: these squares keep the rest of the path open.',
    noteSolved: 'Every square filled – level complete.',
    winKicker: 'Level solved',
    winTitle: 'Grid full, path complete',
    winBody: 'All {n} squares filled – the path connects 1 to {k}.',
    winAgain: 'Again',
    winNext: 'Next level',
    winAll: 'From the start',
    legendWall: 'Barricade – cannot be crossed',
    legendMoves: 'Horizontal and vertical only',
    bot: 'Bot',
    botLevel: 'Bot level',
    newLevel: 'New level',
    botThinking: 'The bot is building a new grid …',
    time: 'Time',
    winTime: 'Time: {t}',
    startGame: 'Start game',
    turnCube: 'Turn the cube',
    modeGrid: 'Classic',
    modeGridDesc: 'Flat grid · 12 levels',
    modeCube: 'Cube',
    modeCubeDesc: 'Six faces · one path',
    cubeLevel: 'Cube level',
    cubeNote: 'Turn the cube and fill all six faces.',
    cubeHowTo1: 'Continue across the cube edges',
    cubeHowTo2: 'Fill all six faces',
    cubeArrowTip: 'The joystick turns the cube. Drag across the tiles to draw the path.',
    cubeLegendMoves: 'Across the cube edges too',
    rotateLeft: 'Turn left',
    rotateRight: 'Turn right',
    rotateUp: 'Turn up',
    rotateDown: 'Turn down',
  },
  fr: {
    brand: 'Numbrix',
    headlineA: '',
    headlineB: 'Numbrix',
    kicker: 'JEU DE LOGIQUE · GRILLES INFINIES',
    tagline:
      'Les nombres sont déjà sur la grille. Relie-les dans l’ordre – sans laisser de case vide.',
    cta: 'Ouvrir la grille & jouer',
    ctaNote: '12 niveaux + bot · sans pression · sans inscription',
    languageLabel: 'Langue',
    back: 'Retour',
    clear: 'Effacer',
    undo: 'Annuler',
    hint: 'Indice',
    howToTitle: 'Comment jouer',
    howTo1: 'Relie les nombres dans l’ordre',
    howTo2: 'Remplis chaque case',
    arrowTip: 'Astuce : les flèches placent le nombre suivant.',
    level: 'Niveau',
    placed: 'placés',
    statusOk: 'Solution possible',
    statusStuck: 'Bloqué',
    statusWon: 'Réussi',
    noteStart: 'Touche le 1 puis continue – case par case.',
    noteStuck: 'Plus aucun chemin. Annule des coups ou efface la grille.',
    noteHintStart: 'En violet : depuis ces cases, la grille reste remplissable.',
    noteHint: 'En violet : ces cases ne bloquent pas le reste.',
    noteSolved: 'Toutes les cases sont remplies – niveau réussi.',
    winKicker: 'Niveau résolu',
    winTitle: 'Grille pleine, chemin complet',
    winBody: 'Les {n} cases sont remplies – le chemin relie 1 à {k}.',
    winAgain: 'Rejouer',
    winNext: 'Niveau suivant',
    winAll: 'Depuis le début',
    legendWall: 'Barricade – infranchissable',
    legendMoves: 'Horizontale et verticale uniquement',
    bot: 'Bot',
    botLevel: 'Niveau du bot',
    newLevel: 'Nouveau niveau',
    botThinking: 'Le bot construit une nouvelle grille …',
    time: 'Chrono',
    winTime: 'Chrono : {t}',
    startGame: 'Jouer',
    turnCube: 'Tourner le cube',
    modeGrid: 'Classique',
    modeGridDesc: 'Grille plate · 12 niveaux',
    modeCube: 'Cube',
    modeCubeDesc: 'Six faces · un chemin',
    cubeLevel: 'Niveau cube',
    cubeNote: 'Tourne le cube et remplis les six faces.',
    cubeHowTo1: 'Continue par-dessus les arêtes',
    cubeHowTo2: 'Remplis les six faces',
    cubeArrowTip: 'Le joystick tourne le cube. Glisse sur les cases pour tracer le chemin.',
    cubeLegendMoves: 'Aussi par-dessus les arêtes',
    rotateLeft: 'Tourner à gauche',
    rotateRight: 'Tourner à droite',
    rotateUp: 'Tourner vers le haut',
    rotateDown: 'Tourner vers le bas',
  },
  ru: {
    brand: 'Numbrix',
    headlineA: '',
    headlineB: 'Numbrix',
    kicker: 'ГОЛОВОЛОМКА · БЕСКОНЕЧНЫЕ ПОЛЯ',
    tagline: 'Числа уже стоят на поле. Соедини их по порядку и заполни каждую клетку.',
    cta: 'Открыть поле и играть',
    ctaNote: '12 уровней + бот · без спешки · без регистрации',
    languageLabel: 'Язык',
    back: 'Назад',
    clear: 'Очистить',
    undo: 'Отменить',
    hint: 'Подсказка',
    howToTitle: 'Как играть',
    howTo1: 'Соединяй числа по порядку',
    howTo2: 'Заполни каждую клетку',
    arrowTip: 'Совет: стрелки ставят следующее число.',
    level: 'Уровень',
    placed: 'заполнено',
    statusOk: 'Решение есть',
    statusStuck: 'Тупик',
    statusWon: 'Готово',
    noteStart: 'Нажми на 1 и веди дальше – клетка за клеткой.',
    noteStuck: 'Пути больше нет. Отмени ходы или очисти поле.',
    noteHintStart: 'Фиолетовым: с этих клеток поле ещё можно заполнить.',
    noteHint: 'Фиолетовым: эти клетки не перекрывают остаток пути.',
    noteSolved: 'Все клетки заполнены – уровень пройден.',
    winKicker: 'Уровень пройден',
    winTitle: 'Поле полное, путь замкнут',
    winBody: 'Все {n} клеток заполнены – путь соединяет 1 и {k}.',
    winAgain: 'Ещё раз',
    winNext: 'Следующий уровень',
    winAll: 'С начала',
    legendWall: 'Баррикада – не пройти',
    legendMoves: 'Только по горизонтали и вертикали',
    bot: 'Бот',
    botLevel: 'Уровень бота',
    newLevel: 'Новый уровень',
    botThinking: 'Бот строит новое поле …',
    time: 'Время',
    winTime: 'Время: {t}',
    startGame: 'Играть',
    turnCube: 'Вращать куб',
    modeGrid: 'Классика',
    modeGridDesc: 'Плоское поле · 12 уровней',
    modeCube: 'Куб',
    modeCubeDesc: 'Шесть граней · один путь',
    cubeLevel: 'Уровень куба',
    cubeNote: 'Вращай куб и заполни все шесть граней.',
    cubeHowTo1: 'Продолжай через рёбра куба',
    cubeHowTo2: 'Заполни все шесть граней',
    cubeArrowTip: 'Джойстик вращает куб. Веди по клеткам, чтобы рисовать путь.',
    cubeLegendMoves: 'И через рёбра куба',
    rotateLeft: 'Повернуть влево',
    rotateRight: 'Повернуть вправо',
    rotateUp: 'Повернуть вверх',
    rotateDown: 'Повернуть вниз',
  },
};
