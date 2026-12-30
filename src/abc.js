/* The English alphabet for the four letter games (الحروف السحرية، أين الحرف؟، بأي حرف تبدأ؟، طابق الحروف).
   The Arabic letters and sentences stay in the games; in English they use this table and these sentences.
   Letters are [letter, name, word, emoji], as in the Arabic tables. */
(() => {
  const LETTERS = [
    ['A', 'apple', '🍎'], ['B', 'ball', '⚽'], ['C', 'cat', '🐱'], ['D', 'dog', '🐶'], ['E', 'elephant', '🐘'], ['F', 'fish', '🐟'],
    ['G', 'goat', '🐐'], ['H', 'horse', '🐴'], ['I', 'ice cream', '🍦'], ['J', 'juice', '🧃'], ['K', 'key', '🔑'], ['L', 'lion', '🦁'],
    ['M', 'monkey', '🐵'], ['N', 'nose', '👃'], ['O', 'octopus', '🐙'], ['P', 'penguin', '🐧'], ['Q', 'queen', '👸'], ['R', 'rabbit', '🐰'],
    ['S', 'sun', '☀️'], ['T', 'tiger', '🐯'], ['U', 'umbrella', '☂️'], ['V', 'violin', '🎻'], ['W', 'whale', '🐋'], ['X', 'x-ray', '🩻'],
    ['Y', 'yo-yo', '🪀'], ['Z', 'zebra', '🦓'],
  ].map(([l, w, e]) => [l, l, w, e]);
  // more everyday words for «What letter does it start with?»
  const EXTRA = [
    ['A', 'ant', '🐜'], ['A', 'airplane', '✈️'],
    ['B', 'bear', '🐻'], ['B', 'banana', '🍌'], ['B', 'bee', '🐝'], ['B', 'bus', '🚌'], ['B', 'butterfly', '🦋'],
    ['C', 'car', '🚗'], ['C', 'cow', '🐮'], ['C', 'cake', '🎂'], ['C', 'carrot', '🥕'],
    ['D', 'duck', '🦆'], ['D', 'dolphin', '🐬'], ['D', 'donut', '🍩'],
    ['E', 'egg', '🥚'], ['F', 'frog', '🐸'], ['F', 'flower', '🌸'], ['F', 'fox', '🦊'],
    ['G', 'grapes', '🍇'], ['G', 'guitar', '🎸'], ['H', 'house', '🏠'], ['H', 'hat', '🎩'], ['H', 'heart', '❤️'],
    ['K', 'kite', '🪁'], ['K', 'koala', '🐨'], ['K', 'kiwi', '🥝'], ['L', 'lemon', '🍋'], ['L', 'lollipop', '🍭'],
    ['M', 'moon', '🌙'], ['M', 'mouse', '🐭'], ['M', 'milk', '🥛'], ['M', 'mushroom', '🍄'],
    ['O', 'orange', '🍊'], ['O', 'owl', '🦉'], ['P', 'pig', '🐷'], ['P', 'panda', '🐼'], ['P', 'pizza', '🍕'], ['P', 'pencil', '✏️'],
    ['R', 'rainbow', '🌈'], ['R', 'rocket', '🚀'], ['R', 'robot', '🤖'],
    ['S', 'star', '⭐'], ['S', 'snail', '🐌'], ['S', 'strawberry', '🍓'],
    ['T', 'tree', '🌳'], ['T', 'turtle', '🐢'], ['T', 'train', '🚂'], ['T', 'tomato', '🍅'],
    ['U', 'unicorn', '🦄'], ['V', 'volcano', '🌋'], ['W', 'watermelon', '🍉'], ['W', 'wolf', '🐺'], ['Y', 'yarn', '🧶'],
  ];
  // the sound of each letter: as it is written (for the device voice) and in phonetic signs (for its clip, tools/voice.py).
  // «I», «X» and «Z» are said as at the start of «ice cream», «x-ray» and «zebra», which is their own name.
  const SOUND = {
    A: ['aa', 'ææ'], B: ['buh', 'bə'], C: ['kuh', 'kə'], D: ['duh', 'də'], E: ['eh', 'ɛ'], F: ['fuh', 'fə'], G: ['guh', 'ɡə'],
    H: ['huh', 'hə'], I: ['I'], J: ['juh', 'dʒə'], K: ['kuh', 'kə'], L: ['luh', 'lə'], M: ['mmm', 'mmmm'], N: ['nnn', 'nnnn'],
    O: ['aw', 'ˈɑʔ'], P: ['puh', 'pə'], Q: ['kwuh', 'kwə'], R: ['ruh', 'ɹə'], S: ['suh', 'sʌ'], T: ['tuh', 'tə'], U: ['uh', 'ʌ'],
    V: ['vuh', 'vʌ'], W: ['wuh', 'wə'], X: ['X'], Y: ['yuh', 'jə'], Z: ['Z'],
  };
  const OTHER = ['airplane', 'orange', 'owl', 'unicorn']; // these words start with another sound than the one taught for their letter
  // capitals a small child easily confuses
  const ALIKE = ['BDPR', 'EF', 'CGOQ', 'IJLT', 'MNW', 'UVY', 'KX', 'SZ'].map((s) => [...s]);
  const PAIRS = ['BD', 'EF', 'OQ', 'IL', 'KX', 'SZ'].map((s) => [...s]);
  const TRIPLES = ['BPR', 'CGO', 'MNW', 'UVY'].map((s) => [...s]);

  const cap = (w) => w[0].toUpperCase() + w.slice(1);
  const twice = (l) => `${cap(SOUND[l][0])}! ${cap(SOUND[l][0])}!`; // «Buh! Buh!»
  // everything the letter games say in English
  const say = {
    snd: (L, w = L[2]) => (OTHER.includes(w) ? '' : `${twice(L[0])} ${cap(w)}!`),
    color: (L) => `${L[0]} is for ${L[2]}. ${say.snd(L)} Color the letter!`,
    word: (L) => `${L[0]} is for ${L[2]}. ${say.snd(L)}`,
    done: (L) => say.snd(L),
    find: (L) => `Where is the letter ${L[0]}?`,
    ask: (L) => `${say.find(L)} ${twice(L[0])}`,
    yes: (L) => `Yes! ${say.snd(L)}`,
    wrong: (L) => `That's the letter ${L[0]}.`,
    name: (L) => (SOUND[L[0]][1] ? `${L[0]}! ${twice(L[0])}` : twice(L[0])),
    place: (L) => `Where does the letter ${L[0]} go?`,
    pic: (w) => `${cap(w)}!`,
    first: (w) => `${cap(w)}! What letter does it start with?`,
    starts: (w, L) => `${cap(w)} starts with ${L[0]}! ${say.snd(L, w)}`.trim(),
  };
  const words = LETTERS.map((L) => [L[0], L[2], L[3]]).concat(EXTRA);
  // easy words to put together out of their letters (src/games/c0-myname.js)
  const NAMED = [['MOM', '👩'], ['DAD', '👨'], ['CAT', '🐱'], ['DOG', '🐶'], ['SUN', '☀️'], ['BUS', '🚌'], ['BEE', '🐝'], ['COW', '🐮'], ['PIG', '🐷'], ['FOX', '🦊'], ['EGG', '🥚'], ['OWL', '🦉'], ['KEY', '🔑'], ['FISH', '🐟'], ['LION', '🦁'], ['DUCK', '🦆'], ['BEAR', '🐻'], ['FROG', '🐸'], ['STAR', '⭐'], ['MOON', '🌙'], ['CAKE', '🎂'], ['TREE', '🌳'], ['MILK', '🥛'], ['BALL', '⚽'], ['BOOK', '📖'], ['APPLE', '🍎'], ['HOUSE', '🏠'], ['HORSE', '🐴'], ['TRAIN', '🚂'], ['PANDA', '🐼'], ['TIGER', '🐯'], ['ROBOT', '🤖']];
  // the full list, for the voice clips (tools/english.mjs)
  const phrases = () => [
    ...LETTERS.flatMap((L) => [say.color, say.word, say.done, say.ask, say.yes, say.wrong, say.name, say.place].map((f) => f(L))),
    ...words.flatMap(([l, w]) => [say.first(w), say.starts(w, [l])]),
    ...NAMED.map(([w]) => say.pic(w.toLowerCase())),
  ];
  App.ABC = { LETTERS, EXTRA, ALIKE, PAIRS, TRIPLES, SOUND, NAMED, cap, say, phrases };
})();
