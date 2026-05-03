import type { AacSymbol, PartOfSpeech, SemanticClass } from '../../types';

// Symbol entries for the categorical sub-pages (animals, food, body, etc.).
// Defined separately so wordPower60.ts stays compact. Helpers handle the
// boilerplate per category.

function mk(
  id: string,
  label: string,
  emoji: string,
  pos: PartOfSpeech,
  semanticClass?: SemanticClass,
  alts?: string[]
): [string, AacSymbol] {
  return [
    id,
    {
      id,
      label,
      emoji,
      partOfSpeech: pos,
      semanticClass,
      isCore: false,
      isPhrase: false,
      alternateLabels: alts,
      ageAppropriate: true,
      category: 'category',
    },
  ];
}

const noun = (id: string, label: string, emoji: string, alts?: string[]) =>
  mk(id, label, emoji, 'noun', undefined, alts);
const place = (id: string, label: string, emoji: string, alts?: string[]) =>
  mk(id, label, emoji, 'noun', 'place', alts);
const adj = (id: string, label: string, emoji: string, alts?: string[]) =>
  mk(id, label, emoji, 'adjective', undefined, alts);
const feel = (id: string, label: string, emoji: string, alts?: string[]) =>
  mk(id, label, emoji, 'adjective', 'feeling', alts);
const verb = (id: string, label: string, emoji: string, alts?: string[]) =>
  mk(id, label, emoji, 'verb', undefined, alts);

// Colors render with a centered colored swatch on a neutral cell background
// (instead of tinting the whole cell, which conflicts with the POS palette).
// `swatchColor` drives the visual; the cell itself uses the standard
// adjective Fitzgerald color.
function color(id: string, label: string, hex: string): [string, AacSymbol] {
  return [
    id,
    {
      id,
      label,
      emoji: '',
      partOfSpeech: 'adjective',
      isCore: false,
      isPhrase: false,
      swatchColor: hex,
      ageAppropriate: true,
      category: 'color',
    },
  ];
}

// Animals
const animals: [string, AacSymbol][] = [
  noun('an_dog', 'dog', '🐕'),
  noun('an_cat', 'cat', '🐈'),
  noun('an_bird', 'bird', '🐦'),
  noun('an_fish', 'fish', '🐟'),
  noun('an_hamster', 'hamster', '🐹'),
  noun('an_rabbit', 'rabbit', '🐰', ['bunny']),
  noun('an_turtle', 'turtle', '🐢'),
  noun('an_lizard', 'lizard', '🦎'),
  noun('an_snake', 'snake', '🐍'),
  noun('an_guinea_pig', 'guinea pig', '🐹'),
  noun('an_mouse', 'mouse', '🐭'),
  noun('an_rat', 'rat', '🐀'),
  noun('an_ferret', 'ferret', '🦦'),
  noun('an_parrot', 'parrot', '🦜'),
  noun('an_cow', 'cow', '🐄'),
  noun('an_pig', 'pig', '🐖'),
  noun('an_sheep', 'sheep', '🐑'),
  noun('an_goat', 'goat', '🐐'),
  noun('an_chicken', 'chicken', '🐔'),
  noun('an_horse', 'horse', '🐎'),
  noun('an_duck', 'duck', '🦆'),
  noun('an_rooster', 'rooster', '🐓'),
  noun('an_donkey', 'donkey', '🫏'),
  noun('an_goose', 'goose', '🪿'),
  noun('an_turkey', 'turkey', '🦃'),
  noun('an_lamb', 'lamb', '🐑'),
  noun('an_calf', 'calf', '🐂'),
  noun('an_bull', 'bull', '🐃'),
  noun('an_lion', 'lion', '🦁'),
  noun('an_tiger', 'tiger', '🐅'),
  noun('an_bear', 'bear', '🐻'),
  noun('an_elephant', 'elephant', '🐘'),
  noun('an_giraffe', 'giraffe', '🦒'),
  noun('an_zebra', 'zebra', '🦓'),
  noun('an_monkey', 'monkey', '🐒'),
  noun('an_kangaroo', 'kangaroo', '🦘'),
  noun('an_panda', 'panda', '🐼'),
  noun('an_wolf', 'wolf', '🐺'),
  noun('an_fox', 'fox', '🦊'),
  noun('an_deer', 'deer', '🦌'),
  noun('an_moose', 'moose', '🫎'),
  noun('an_skunk', 'skunk', '🦨'),
  noun('an_squirrel', 'squirrel', '🐿️'),
  noun('an_raccoon', 'raccoon', '🦝'),
  noun('an_bat', 'bat', '🦇'),
  noun('an_gorilla', 'gorilla', '🦍'),
  noun('an_hippo', 'hippo', '🦛'),
  noun('an_rhino', 'rhino', '🦏'),
  noun('an_cheetah', 'cheetah', '🐆'),
  noun('an_leopard', 'leopard', '🐆'),
  noun('an_jaguar', 'jaguar', '🐆'),
  noun('an_camel', 'camel', '🐫'),
  noun('an_koala', 'koala', '🐨'),
  noun('an_eagle', 'eagle', '🦅'),
  noun('an_owl', 'owl', '🦉'),
  noun('an_hawk', 'hawk', '🦅'),
  noun('an_robin', 'robin', '🐦'),
  noun('an_sparrow', 'sparrow', '🐦'),
  noun('an_pigeon', 'pigeon', '🐦'),
  noun('an_seagull', 'seagull', '🐦'),
  noun('an_penguin', 'penguin', '🐧'),
  noun('an_flamingo', 'flamingo', '🦩'),
  noun('an_peacock', 'peacock', '🦚'),
  noun('an_swan', 'swan', '🦢'),
  noun('an_ostrich', 'ostrich', '🦤'),
  noun('an_woodpecker', 'woodpecker', '🐦'),
  noun('an_crow', 'crow', '🐦‍⬛'),
  noun('an_shark', 'shark', '🦈'),
  noun('an_whale', 'whale', '🐋'),
  noun('an_dolphin', 'dolphin', '🐬'),
  noun('an_octopus', 'octopus', '🐙'),
  noun('an_crab', 'crab', '🦀'),
  noun('an_lobster', 'lobster', '🦞'),
  noun('an_jellyfish', 'jellyfish', '🪼'),
  noun('an_seahorse', 'seahorse', '🐠'),
  noun('an_starfish', 'starfish', '⭐'),
  noun('an_seal', 'seal', '🦭'),
  noun('an_otter', 'otter', '🦦'),
  noun('an_eel', 'eel', '🐍'),
  noun('an_squid', 'squid', '🦑'),
];

// Food
const foods: [string, AacSymbol][] = [
  noun('fd_pizza', 'pizza', '🍕'),
  noun('fd_sandwich', 'sandwich', '🥪'),
  noun('fd_burger', 'burger', '🍔', ['hamburger']),
  noun('fd_hotdog', 'hot dog', '🌭'),
  noun('fd_taco', 'taco', '🌮'),
  noun('fd_pasta', 'pasta', '🍝', ['spaghetti', 'noodles']),
  noun('fd_rice', 'rice', '🍚'),
  noun('fd_soup', 'soup', '🍲'),
  noun('fd_salad', 'salad', '🥗'),
  noun('fd_apple', 'apple', '🍎'),
  noun('fd_banana', 'banana', '🍌'),
  noun('fd_orange', 'orange', '🍊'),
  noun('fd_grape', 'grapes', '🍇'),
  noun('fd_strawberry', 'strawberry', '🍓'),
  noun('fd_watermelon', 'watermelon', '🍉'),
  noun('fd_pineapple', 'pineapple', '🍍'),
  noun('fd_pear', 'pear', '🍐'),
  noun('fd_carrot', 'carrot', '🥕'),
  noun('fd_potato', 'potato', '🥔'),
  noun('fd_corn', 'corn', '🌽'),
  noun('fd_broccoli', 'broccoli', '🥦'),
  noun('fd_tomato', 'tomato', '🍅'),
  noun('fd_cucumber', 'cucumber', '🥒'),
  noun('fd_lettuce', 'lettuce', '🥬'),
  noun('fd_onion', 'onion', '🧅'),
  noun('fd_bread', 'bread', '🍞'),
  noun('fd_cheese', 'cheese', '🧀'),
  noun('fd_egg', 'egg', '🥚'),
  noun('fd_butter', 'butter', '🧈'),
  noun('fd_yogurt', 'yogurt', '🥣'),
  noun('fd_cereal', 'cereal', '🥣'),
  noun('fd_pancake', 'pancake', '🥞'),
  noun('fd_waffle', 'waffle', '🧇'),
  noun('fd_chicken', 'chicken', '🍗'),
  noun('fd_beef', 'beef', '🥩'),
  noun('fd_fish_food', 'fish', '🐟'),
  noun('fd_bacon', 'bacon', '🥓'),
  noun('fd_steak', 'steak', '🥩'),
  noun('fd_meat', 'meat', '🍖'),
  noun('fd_cookie', 'cookie', '🍪'),
  noun('fd_cake', 'cake', '🍰'),
  noun('fd_icecream', 'ice cream', '🍦'),
  noun('fd_chocolate', 'chocolate', '🍫'),
  noun('fd_candy', 'candy', '🍬'),
  noun('fd_donut', 'donut', '🍩'),
  noun('fd_brownie', 'brownie', '🟫'),
  noun('fd_cupcake', 'cupcake', '🧁'),
];

// Drinks
const drinks: [string, AacSymbol][] = [
  noun('dr_water', 'water', '💧'),
  noun('dr_milk', 'milk', '🥛'),
  noun('dr_juice', 'juice', '🧃'),
  noun('dr_soda', 'soda', '🥤', ['pop']),
  noun('dr_lemonade', 'lemonade', '🍋'),
  noun('dr_tea', 'tea', '🍵'),
  noun('dr_coffee', 'coffee', '☕'),
  noun('dr_smoothie', 'smoothie', '🥤'),
  noun('dr_chocolate_milk', 'chocolate milk', '🥛'),
];

// Body
const body: [string, AacSymbol][] = [
  noun('b_head', 'head', '🙂'),
  noun('b_face', 'face', '😊'),
  noun('b_eye', 'eye', '👁️', ['eyes']),
  noun('b_ear', 'ear', '👂', ['ears']),
  noun('b_nose', 'nose', '👃'),
  noun('b_mouth', 'mouth', '👄'),
  noun('b_tooth', 'tooth', '🦷', ['teeth']),
  noun('b_tongue', 'tongue', '👅'),
  noun('b_neck', 'neck', '🧎'),
  noun('b_shoulder', 'shoulder', '💪'),
  noun('b_arm', 'arm', '💪'),
  noun('b_elbow', 'elbow', '💪'),
  noun('b_hand', 'hand', '✋'),
  noun('b_finger', 'finger', '👆'),
  noun('b_chest', 'chest', '🎽'),
  noun('b_stomach', 'stomach', '🫃', ['belly', 'tummy']),
  noun('b_back', 'back', '🧍'),
  noun('b_leg', 'leg', '🦵'),
  noun('b_knee', 'knee', '🦵'),
  noun('b_foot', 'foot', '🦶', ['feet']),
  noun('b_toe', 'toe', '🦶'),
  noun('b_hair', 'hair', '💇'),
  noun('b_skin', 'skin', '✋'),
  noun('b_bone', 'bone', '🦴'),
  noun('b_brain', 'brain', '🧠'),
  noun('b_heart', 'heart', '❤️'),
];

// Clothes
const clothes: [string, AacSymbol][] = [
  noun('cl_shirt', 'shirt', '👕'),
  noun('cl_pants', 'pants', '👖'),
  noun('cl_shorts', 'shorts', '🩳'),
  noun('cl_dress', 'dress', '👗'),
  noun('cl_skirt', 'skirt', '👗'),
  noun('cl_jacket', 'jacket', '🧥'),
  noun('cl_coat', 'coat', '🧥'),
  noun('cl_sweater', 'sweater', '🧥'),
  noun('cl_hat', 'hat', '🎩'),
  noun('cl_socks', 'socks', '🧦'),
  noun('cl_shoes', 'shoes', '👟'),
  noun('cl_boots', 'boots', '🥾'),
  noun('cl_gloves', 'gloves', '🧤'),
  noun('cl_scarf', 'scarf', '🧣'),
  noun('cl_pajamas', 'pajamas', '🩱'),
  noun('cl_underwear', 'underwear', '🩲'),
  noun('cl_swimsuit', 'swimsuit', '🩱'),
];

// Vehicles
const vehicles: [string, AacSymbol][] = [
  place('v_car', 'car', '🚗'),
  place('v_truck', 'truck', '🚚'),
  place('v_bus', 'bus', '🚌'),
  place('v_train', 'train', '🚂'),
  place('v_plane', 'plane', '✈️', ['airplane']),
  place('v_helicopter', 'helicopter', '🚁'),
  place('v_boat', 'boat', '🚤'),
  place('v_ship', 'ship', '🚢'),
  place('v_bike', 'bike', '🚲', ['bicycle']),
  place('v_motorcycle', 'motorcycle', '🏍️'),
  place('v_scooter', 'scooter', '🛴'),
  place('v_skateboard', 'skateboard', '🛹'),
  place('v_taxi', 'taxi', '🚕'),
  place('v_ambulance', 'ambulance', '🚑'),
  place('v_firetruck', 'firetruck', '🚒'),
  place('v_police', 'police car', '🚓'),
  place('v_tractor', 'tractor', '🚜'),
];

// Weather
const weather: [string, AacSymbol][] = [
  adj('w_sunny', 'sunny', '☀️'),
  adj('w_cloudy', 'cloudy', '☁️'),
  adj('w_rainy', 'rainy', '🌧️'),
  adj('w_snowy', 'snowy', '❄️'),
  adj('w_windy', 'windy', '💨'),
  adj('w_stormy', 'stormy', '⛈️'),
  adj('w_foggy', 'foggy', '🌫️'),
  adj('w_hot', 'hot', '🔥'),
  adj('w_cold', 'cold', '🥶'),
  noun('w_rainbow', 'rainbow', '🌈'),
  noun('w_lightning', 'lightning', '⚡'),
  noun('w_thunder', 'thunder', '🌩️'),
  noun('w_tornado', 'tornado', '🌪️'),
  noun('w_hurricane', 'hurricane', '🌀'),
  noun('w_hail', 'hail', '🧊'),
];

// Sports
const sports: [string, AacSymbol][] = [
  noun('sp_baseball', 'baseball', '⚾'),
  noun('sp_basketball', 'basketball', '🏀'),
  noun('sp_football', 'football', '🏈'),
  noun('sp_soccer', 'soccer', '⚽'),
  noun('sp_tennis', 'tennis', '🎾'),
  noun('sp_golf', 'golf', '⛳'),
  noun('sp_hockey', 'hockey', '🏒'),
  noun('sp_volleyball', 'volleyball', '🏐'),
  noun('sp_rugby', 'rugby', '🏉'),
  verb('sp_swimming', 'swimming', '🏊'),
  verb('sp_running', 'running', '🏃'),
  verb('sp_skating', 'skating', '⛸️'),
  verb('sp_skiing', 'skiing', '⛷️'),
  verb('sp_cycling', 'cycling', '🚴'),
  verb('sp_bowling', 'bowling', '🎳'),
  verb('sp_boxing', 'boxing', '🥊'),
  verb('sp_wrestling', 'wrestling', '🤼'),
  verb('sp_gymnastics', 'gymnastics', '🤸'),
  verb('sp_dance', 'dance', '💃'),
  verb('sp_yoga', 'yoga', '🧘'),
  verb('sp_archery', 'archery', '🏹'),
  verb('sp_climbing', 'climbing', '🧗'),
  verb('sp_surfing', 'surfing', '🏄'),
];

// Music
const music: [string, AacSymbol][] = [
  noun('m_song', 'song', '🎵'),
  noun('m_drums', 'drums', '🥁'),
  noun('m_guitar', 'guitar', '🎸'),
  noun('m_piano', 'piano', '🎹'),
  noun('m_violin', 'violin', '🎻'),
  noun('m_trumpet', 'trumpet', '🎺'),
  noun('m_flute', 'flute', '🎶'),
  noun('m_microphone', 'microphone', '🎤'),
  noun('m_speaker', 'speaker', '🔊'),
  verb('m_dance', 'dance', '💃'),
  verb('m_sing', 'sing', '🎤'),
  noun('m_concert', 'concert', '🎤'),
  noun('m_band', 'band', '🎸'),
  adj('m_loud', 'loud', '🔊'),
  adj('m_quiet', 'quiet', '🤫'),
];

// Shapes
const shapes: [string, AacSymbol][] = [
  noun('sh_round', 'round', '⭕'),
  noun('sh_square', 'square', '🟥'),
  noun('sh_triangle', 'triangle', '🔺'),
  noun('sh_rectangle', 'rectangle', '▭'),
  noun('sh_diamond', 'diamond', '🔶'),
  noun('sh_oval', 'oval', '🟢'),
  noun('sh_star', 'star', '⭐'),
  noun('sh_heart', 'heart', '❤️'),
  noun('sh_circle', 'circle', '⭕'),
];

// Colors (with hex backgrounds)
const colors: [string, AacSymbol][] = [
  color('col_red', 'red', '#fecaca'),
  color('col_orange', 'orange', '#fed7aa'),
  color('col_yellow', 'yellow', '#fef9c3'),
  color('col_green', 'green', '#bbf7d0'),
  color('col_blue', 'blue', '#bae6fd'),
  color('col_purple', 'purple', '#ddd6fe'),
  color('col_pink', 'pink', '#fbcfe8'),
  color('col_black', 'black', '#1f2937'),
  color('col_white', 'white', '#ffffff'),
  color('col_brown', 'brown', '#a16207'),
  color('col_grey', 'grey', '#9ca3af'),
  color('col_tan', 'tan', '#fde68a'),
  color('col_gold', 'gold', '#fbbf24'),
  color('col_silver', 'silver', '#d1d5db'),
  color('col_rainbow', 'rainbow', '#fef3c7'),
];

// Extra-words function-y vocabulary
const extraWords: [string, AacSymbol][] = [
  mk('an', 'an', '🅰', 'determiner'),
  mk('or', 'or', '↔️', 'conjunction'),
  mk('but', 'but', '↩️', 'conjunction'),
  mk('because', 'because', '🤔', 'conjunction'),
  mk('if', 'if', '❓', 'conjunction'),
  mk('so', 'so', '➡️', 'conjunction'),
  mk('without', 'without', '🚫', 'preposition'),
  mk('about', 'about', '💭', 'preposition'),
  mk('into', 'into', '📥', 'preposition'),
  mk('over', 'over', '⬆️', 'preposition'),
  mk('under', 'under', '⬇️', 'preposition'),
  mk('around', 'around', '🔄', 'preposition'),
  mk('through', 'through', '↪️', 'preposition'),
  mk('between', 'between', '↔️', 'preposition'),
  mk('across', 'across', '➡️', 'preposition'),
  mk('against', 'against', '⛔', 'preposition'),
  mk('along', 'along', '➡️', 'preposition'),
  mk('beside', 'beside', '↔️', 'preposition'),
  mk('something', 'something', '❓', 'pronoun'),
  mk('someone', 'someone', '👤', 'pronoun'),
  mk('somewhere', 'somewhere', '📍', 'pronoun'),
  mk('anything', 'anything', '❓', 'pronoun'),
  mk('anyone', 'anyone', '👤', 'pronoun'),
  mk('anywhere', 'anywhere', '🗺️', 'pronoun'),
  mk('everyone', 'everyone', '👥', 'pronoun'),
  mk('everything', 'everything', '🌍', 'pronoun'),
  mk('everywhere', 'everywhere', '🗺️', 'pronoun'),
  mk('nothing', 'nothing', '🚫', 'pronoun'),
  mk('nobody', 'nobody', '🚫', 'pronoun'),
  mk('nowhere', 'nowhere', '🚫', 'pronoun'),
  mk('often', 'often', '🔁', 'adverb'),
  mk('rarely', 'rarely', '🌙', 'adverb'),
  mk('usually', 'usually', '🔁', 'adverb'),
];

// Suppress unused variable warnings; helpers may be unused if a category
// stays small.
void feel;

export const CATEGORY_SYMBOLS: [string, AacSymbol][] = [
  ...animals,
  ...foods,
  ...drinks,
  ...body,
  ...clothes,
  ...vehicles,
  ...weather,
  ...sports,
  ...music,
  ...shapes,
  ...colors,
  ...extraWords,
];
