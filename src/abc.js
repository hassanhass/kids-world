/* The English alphabet for the four letter games (الحروف السحرية، أين الحرف؟، بأي حرف تبدأ؟، طابق الحروف).
   The Arabic letters and sentences stay in the games; in English they use this table and these sentences.
   Letters are [letter, name, word, emoji], as in the Arabic tables. */
(() => {
  const LETTERS = [
    ['A', 'apple', '🍎'], ['B', 'ball', '⚽'], ['C', 'cat', '🐱'], ['D', 'dog', '🐶'], ['E', 'elephant', '🐘'], ['F', 'fish', '🐟'],
    ['G', 'giraffe', '🦒'], ['H', 'horse', '🐴'], ['I', 'ice cream', '🍦'], ['J', 'juice', '🧃'], ['K', 'key', '🔑'], ['L', 'lion', '🦁'],
    ['M', 'monkey', '🐵'], ['N', 'nose', '👃'], ['O', 'orange', '🍊'], ['P', 'penguin', '🐧'], ['Q', 'queen', '👸'], ['R', 'rabbit', '🐰'],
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
    ['O', 'octopus', '🐙'], ['O', 'owl', '🦉'], ['P', 'pig', '🐷'], ['P', 'panda', '🐼'], ['P', 'pizza', '🍕'], ['P', 'pencil', '✏️'],
    ['R', 'rainbow', '🌈'], ['R', 'rocket', '🚀'], ['R', 'robot', '🤖'],
    ['S', 'star', '⭐'], ['S', 'snail', '🐌'], ['S', 'strawberry', '🍓'],
    ['T', 'tree', '🌳'], ['T', 'turtle', '🐢'], ['T', 'train', '🚂'], ['T', 'tomato', '🍅'],
    ['U', 'unicorn', '🦄'], ['V', 'volcano', '🌋'], ['W', 'watermelon', '🍉'], ['W', 'wolf', '🐺'], ['Y', 'yarn', '🧶'],
  ];
  // capitals a small child easily confuses
  const ALIKE = ['BDPR', 'EF', 'CGOQ', 'IJLT', 'MNW', 'UVY', 'KX', 'SZ'].map((s) => [...s]);
  const PAIRS = ['BD', 'EF', 'OQ', 'IL', 'KX', 'SZ'].map((s) => [...s]);
  const TRIPLES = ['BPR', 'CGO', 'MNW', 'UVY'].map((s) => [...s]);

  const cap = (w) => w[0].toUpperCase() + w.slice(1);
  // everything the letter games say in English
  const say = {
    color: (L) => `${L[0]} is for ${L[2]}. Color the letter!`,
    word: (L) => `${L[0]} is for ${L[2]}.`,
    done: (L) => `${L[0]} is for ${L[2]}!`,
    find: (L) => `Where is the letter ${L[0]}?`,
    yes: (L) => `Yes! ${L[0]} is for ${L[2]}!`,
    wrong: (L) => `That's the letter ${L[0]}.`,
    name: (L) => `${L[0]}!`,
    place: (L) => `Where does the letter ${L[0]} go?`,
    pic: (w) => `${cap(w)}!`,
    first: (w) => `${cap(w)}! What letter does it start with?`,
    starts: (w, L) => `${cap(w)} starts with ${L[0]}!`,
  };
  const words = LETTERS.map((L) => [L[0], L[2], L[3]]).concat(EXTRA);
  // the full list, for the voice clips (tools/english.mjs)
  const phrases = () => [
    ...LETTERS.flatMap((L) => [say.color, say.word, say.done, say.find, say.yes, say.wrong, say.name, say.place].map((f) => f(L))),
    ...words.flatMap(([l, w]) => [say.first(w), say.starts(w, [l])]),
  ];
  App.ABC = { LETTERS, EXTRA, ALIKE, PAIRS, TRIPLES, cap, say, phrases };
})();
