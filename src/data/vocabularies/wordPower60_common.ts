// High-frequency common words that didn't fit naturally into the existing
// thematic categories. Reached from a "MORE WORDS" folder on the GROUPS page.
// Four chained pages cover identity/abstract nouns, action verbs, descriptors,
// and social/tech phrases.

import type { AacSymbol, FolderDef, Page, PartOfSpeech, SemanticClass, Cell } from '../../types';

const ROWS = 6;
const COLS = 10;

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
      category: 'common',
    },
  ];
}

const noun = (id: string, label: string, emoji: string, alts?: string[]) =>
  mk(id, label, emoji, 'noun', undefined, alts);
const verb = (id: string, label: string, emoji: string, alts?: string[]) =>
  mk(id, label, emoji, 'verb', undefined, alts);
const adj = (id: string, label: string, emoji: string, alts?: string[]) =>
  mk(id, label, emoji, 'adjective', undefined, alts);
const phrase = (id: string, label: string, emoji: string): [string, AacSymbol] => [
  id,
  {
    id,
    label,
    emoji,
    partOfSpeech: 'phrase',
    semanticClass: 'social-phrase',
    isCore: false,
    isPhrase: true,
    ageAppropriate: true,
    category: 'common',
  },
];
const feel = (id: string, label: string, emoji: string) =>
  mk(id, label, emoji, 'adjective', 'feeling');

// ---------- Identity / abstract nouns ----------
const NOUNS: [string, AacSymbol][] = [
  noun('cm_name', 'name', '🪪'),
  noun('cm_age', 'age', '🎂'),
  noun('cm_address', 'address', '🏠'),
  noun('cm_phone_num', 'phone number', '📞', ['phone num']),
  noun('cm_email_addr', 'email address', '📧', ['email']),
  noun('cm_password', 'password', '🔑'),
  noun('cm_account', 'account', '👤'),
  noun('cm_profile', 'profile', '🪪'),
  noun('cm_birthday', 'birthday', '🎂'),
  noun('cm_grade', 'grade', '📊'),
  noun('cm_person', 'person', '🧍'),
  noun('cm_people', 'people', '👥'),
  noun('cm_neighbor', 'neighbor', '🏘️'),
  noun('cm_adult', 'adult', '🧑'),
  noun('cm_thing', 'thing', '📦'),
  noun('cm_stuff', 'stuff', '📦'),
  noun('cm_word', 'word', '💬'),
  noun('cm_idea', 'idea', '💡'),
  noun('cm_story', 'story', '📖'),
  noun('cm_problem', 'problem', '⚠️'),
  noun('cm_question', 'question', '❓'),
  noun('cm_answer', 'answer', '🙋'),
  noun('cm_reason', 'reason', '🤔'),
  noun('cm_way', 'way', '🛣️'),
  noun('cm_world', 'world', '🌎'),
  noun('cm_life', 'life', '🌱'),
  noun('cm_picture', 'picture', '🖼️'),
  noun('cm_sound', 'sound', '🔊'),
  noun('cm_voice', 'voice', '🗣️'),
  noun('cm_song_cm', 'song', '🎵'),
  noun('cm_smile_n', 'smile', '😊'),
  noun('cm_hug', 'hug', '🤗'),
  noun('cm_kiss', 'kiss', '💋'),
  noun('cm_dream', 'dream', '💭'),
  noun('cm_secret', 'secret', '🤫'),
  noun('cm_surprise', 'surprise', '🎁'),
  noun('cm_mistake', 'mistake', '⚠️'),
  noun('cm_promise', 'promise', '🤝'),
  noun('cm_truth', 'truth', '✅'),
  noun('cm_part', 'part', '🧩'),
  noun('cm_piece', 'piece', '🧩'),
  noun('cm_half', 'half', '½'),
  noun('cm_whole', 'whole', '⭕'),
  noun('cm_lot', 'lot', '🟦'),
  noun('cm_few', 'few', '🤏'),
  noun('cm_pair', 'pair', '👯'),
  noun('cm_group', 'group', '👥'),
  noun('cm_team_cm', 'team', '🤝'),
  noun('cm_kind_n', 'kind', '🟦'),
  noun('cm_type', 'type', '🟦'),
  noun('cm_color_n', 'color', '🌈'),
  noun('cm_shape_n', 'shape', '🔷'),
  noun('cm_size', 'size', '📏'),
  noun('cm_number', 'number', '🔢'),
  noun('cm_letter', 'letter', '🔤'),
  noun('cm_choice', 'choice', '👆'),
  noun('cm_chance', 'chance', '🎲'),
  noun('cm_turn', 'turn', '🔄'),
  noun('cm_minute', 'minute', '⏱️'),
  noun('cm_second', 'second', '⏱️'),
  noun('cm_hour', 'hour', '🕐'),
  noun('cm_moment', 'moment', '⏱️'),
  noun('cm_holiday', 'holiday', '🎉'),
  noun('cm_vacation', 'vacation', '🏖️'),
  noun('cm_message_n', 'message', '💬'),
  noun('cm_text_n', 'text', '💬'),
];

// ---------- Verbs ----------
const VERBS: [string, AacSymbol][] = [
  verb('cm_ask', 'ask', '🙋'),
  verb('cm_say_v', 'say', '🗨️'),
  verb('cm_tell_v', 'tell', '🗣️'),
  verb('cm_share', 'share', '🤝'),
  verb('cm_change', 'change', '🔄'),
  verb('cm_choose', 'choose', '✅'),
  verb('cm_decide', 'decide', '🤔'),
  verb('cm_pick_v', 'pick', '👆'),
  verb('cm_start', 'start', '▶️'),
  verb('cm_begin', 'begin', '▶️'),
  verb('cm_finish_v', 'finish', '🏁'),
  verb('cm_end', 'end', '🛑'),
  verb('cm_stop_v', 'stop', '🛑'),
  verb('cm_continue', 'continue', '➡️'),
  verb('cm_meet_v', 'meet', '🤝'),
  verb('cm_greet', 'greet', '👋'),
  verb('cm_introduce', 'introduce', '🤝'),
  verb('cm_visit', 'visit', '🚶'),
  verb('cm_host', 'host', '🏠'),
  verb('cm_invite', 'invite', '✉️'),
  verb('cm_join', 'join', '🤝'),
  verb('cm_leave_v', 'leave', '🚪'),
  verb('cm_arrive', 'arrive', '🛬'),
  verb('cm_return', 'return', '↩️'),
  verb('cm_follow', 'follow', '👣'),
  verb('cm_lead', 'lead', '🥇'),
  verb('cm_bring', 'bring', '📦'),
  verb('cm_send', 'send', '📤'),
  verb('cm_receive', 'receive', '📥'),
  verb('cm_accept', 'accept', '✅'),
  verb('cm_refuse', 'refuse', '❌'),
  verb('cm_agree', 'agree', '👍'),
  verb('cm_disagree', 'disagree', '👎'),
  verb('cm_save', 'save', '💾'),
  verb('cm_check', 'check', '✅'),
  verb('cm_search', 'search', '🔍'),
  verb('cm_pay', 'pay', '💵'),
  verb('cm_cost_v', 'cost', '💲'),
  verb('cm_buy_v', 'buy', '🛒'),
  verb('cm_sell', 'sell', '💵'),
  verb('cm_order', 'order', '📋'),
  verb('cm_carry', 'carry', '🤲'),
  verb('cm_lift', 'lift', '🏋️'),
  verb('cm_hold', 'hold', '✋'),
  verb('cm_drop', 'drop', '⬇️'),
  verb('cm_place_v', 'place', '📍'),
  verb('cm_set', 'set', '⚙️'),
  verb('cm_text_v', 'text', '💬'),
  verb('cm_email_v', 'email', '📧'),
  verb('cm_message_v', 'message', '💬'),
  verb('cm_call_v', 'call', '📞'),
  verb('cm_post', 'post', '📲'),
  verb('cm_share_v', 'share', '📤'),
  verb('cm_like_v', 'like', '❤️'),
  verb('cm_comment', 'comment', '💬'),
  verb('cm_click', 'click', '🖱️'),
  verb('cm_tap', 'tap', '👆'),
  verb('cm_scroll', 'scroll', '📜'),
  verb('cm_zoom', 'zoom', '🔍'),
  verb('cm_copy', 'copy', '📋'),
  verb('cm_paste', 'paste', '📋'),
  verb('cm_undo', 'undo', '↩️'),
  verb('cm_delete', 'delete', '🗑️'),
  verb('cm_open_v', 'open', '📂'),
  verb('cm_close_v', 'close', '📁'),
  verb('cm_find_v', 'find', '🔎'),
  verb('cm_lose_v', 'lose', '😞'),
  verb('cm_keep', 'keep', '🤲'),
  verb('cm_use_v', 'use', '🛠️'),
  verb('cm_try_v', 'try', '💪'),
  verb('cm_practice', 'practice', '🔁'),
  verb('cm_remember_v', 'remember', '💭'),
  verb('cm_forget_v', 'forget', '😶'),
  verb('cm_fix', 'fix', '🔧'),
  verb('cm_break_v', 'break', '💔'),
  verb('cm_build', 'build', '🛠️'),
  verb('cm_explain', 'explain', '💬'),
  verb('cm_describe', 'describe', '🗣️'),
  verb('cm_show_v', 'show', '👀'),
  verb('cm_hide', 'hide', '🙈'),
  verb('cm_wait_v', 'wait', '⏳'),
  verb('cm_hurry', 'hurry', '🏃'),
  verb('cm_rest', 'rest', '😌'),
  verb('cm_relax', 'relax', '😎'),
  verb('cm_breathe', 'breathe', '😮‍💨'),
  verb('cm_sign', 'sign', '✍️'),
  verb('cm_login', 'log in', '🔐'),
  verb('cm_signup', 'sign up', '📝'),
];

// ---------- Adjectives ----------
const ADJECTIVES: [string, AacSymbol][] = [
  adj('cm_ready', 'ready', '✅'),
  adj('cm_done', 'done', '✔️'),
  adj('cm_finished_a', 'finished', '🏁'),
  adj('cm_important', 'important', '⭐'),
  adj('cm_easy_a', 'easy', '👍'),
  adj('cm_simple', 'simple', '✨'),
  adj('cm_possible', 'possible', '🤔'),
  adj('cm_impossible', 'impossible', '🚫'),
  adj('cm_real', 'real', '✅'),
  adj('cm_fake', 'fake', '🎭'),
  adj('cm_true', 'true', '✔️'),
  adj('cm_false', 'false', '❌'),
  adj('cm_correct', 'correct', '✓'),
  adj('cm_wrong_a', 'wrong', '❌'),
  adj('cm_kind_a', 'kind', '💖'),
  adj('cm_polite', 'polite', '🙇'),
  adj('cm_rude', 'rude', '😠'),
  adj('cm_brave', 'brave', '💪'),
  adj('cm_shy', 'shy', '😳'),
  adj('cm_lazy', 'lazy', '😴'),
  adj('cm_smart_a', 'smart', '🧠'),
  adj('cm_silly_a', 'silly', '🤪'),
  adj('cm_serious', 'serious', '😐'),
  adj('cm_special', 'special', '⭐'),
  adj('cm_normal', 'normal', '🟦'),
  adj('cm_weird', 'weird', '🤨'),
  adj('cm_fancy', 'fancy', '✨'),
  adj('cm_plain', 'plain', '⚪'),
  adj('cm_safe', 'safe', '🛡️'),
  adj('cm_dangerous', 'dangerous', '⚠️'),
  adj('cm_lucky', 'lucky', '🍀'),
  adj('cm_unlucky', 'unlucky', '😞'),
  adj('cm_free', 'free', '🆓'),
  adj('cm_busy_a', 'busy', '🏃'),
  adj('cm_strong_a', 'strong', '💪'),
  adj('cm_weak_a', 'weak', '🤏'),
  adj('cm_alive', 'alive', '😀'),
  adj('cm_awake', 'awake', '👀'),
  adj('cm_asleep_a', 'asleep', '😴'),
  adj('cm_alone_a', 'alone', '🧍'),
  adj('cm_amazing', 'amazing', '🤩'),
  adj('cm_perfect', 'perfect', '✨'),
  adj('cm_terrible', 'terrible', '😱'),
  adj('cm_horrible', 'horrible', '😨'),
  adj('cm_boring_a', 'boring', '😑'),
  adj('cm_interesting', 'interesting', '🤔'),
  adj('cm_exciting_a', 'exciting', '🤩'),
  adj('cm_calm', 'calm', '😌'),
  adj('cm_stressed', 'stressed', '😩'),
  adj('cm_anxious', 'anxious', '😟'),
  adj('cm_lonely_a', 'lonely', '😔'),
  adj('cm_grateful', 'grateful', '🙏'),
  adj('cm_thankful', 'thankful', '🙏'),
  adj('cm_jealous', 'jealous', '😒'),
  adj('cm_confused', 'confused', '😕'),
  adj('cm_curious', 'curious', '🤔'),
  adj('cm_too_much', 'too much', '🔝'),
  adj('cm_enough_a', 'enough', '✋'),
  adj('cm_extra', 'extra', '➕'),
];

// ---------- Phrases / social / response words ----------
const PHRASES: [string, AacSymbol][] = [
  phrase('cm_thanks', 'thanks', '🙏'),
  phrase('cm_ok', 'OK', '👌'),
  phrase('cm_okay_p', 'okay', '👌'),
  phrase('cm_sure', 'sure', '👍'),
  phrase('cm_alright', 'alright', '👌'),
  phrase('cm_no_problem', 'no problem', '👍'),
  phrase('cm_my_pleasure', 'my pleasure', '😊'),
  phrase('cm_of_course', 'of course', '👍'),
  phrase('cm_never_mind', 'never mind', '🤷'),
  phrase('cm_excuse_me', 'excuse me', '🙋'),
  phrase('cm_pardon', 'pardon', '🙇'),
  phrase('cm_howdy', 'howdy', '🤠'),
  phrase('cm_hey', 'hey', '👋'),
  phrase('cm_sup', 'sup', '🤙'),
  phrase('cm_good_morning', 'good morning', '🌅'),
  phrase('cm_good_afternoon', 'good afternoon', '☀️'),
  phrase('cm_good_evening', 'good evening', '🌆'),
  phrase('cm_good_night', 'good night', '🌙'),
  phrase('cm_see_you', 'see you', '👋'),
  phrase('cm_see_you_later', 'see you later', '👋'),
  phrase('cm_take_care', 'take care', '💚'),
  phrase('cm_ttyl', 'TTYL', '💬'),
  phrase('cm_brb', 'BRB', '⏱️'),
  phrase('cm_lmk', 'let me know', '💬'),
  phrase('cm_idk', "I don't know", '🤷'),
  phrase('cm_imo', 'in my opinion', '🤔'),
  phrase('cm_btw', 'by the way', '↔️'),
  phrase('cm_jk', 'just kidding', '😉'),
  phrase('cm_fr', 'for real', '💯'),
  phrase('cm_ily', 'I love you', '❤️'),
  phrase('cm_wym', 'what do you mean', '❓'),
  phrase('cm_thats_cool', "that's cool", '😎'),
  phrase('cm_thats_funny', "that's funny", '😂'),
  phrase('cm_thats_sad', "that's sad", '😢'),
  phrase('cm_thats_great', "that's great", '🌟'),
  phrase('cm_my_bad', 'my bad', '😅'),
  phrase('cm_im_done', "I'm done", '✅'),
  phrase('cm_im_ready', "I'm ready", '👍'),
  phrase('cm_one_sec', 'one second', '⏱️'),
  phrase('cm_hold_on', 'hold on', '✋'),
];

// ---------- Misc feelings ----------
const FEELINGS: [string, AacSymbol][] = [
  feel('cm_calm_f', 'calm', '😌'),
  feel('cm_curious_f', 'curious', '🤔'),
  feel('cm_grateful_f', 'grateful', '🙏'),
  feel('cm_overwhelmed', 'overwhelmed', '😩'),
  feel('cm_relieved', 'relieved', '😅'),
  feel('cm_disappointed', 'disappointed', '😞'),
  feel('cm_annoyed', 'annoyed', '😤'),
  feel('cm_silly_f', 'silly', '🤪'),
  feel('cm_focused', 'focused', '🎯'),
  feel('cm_distracted', 'distracted', '🌀'),
];

export const COMMON_SYMBOLS: [string, AacSymbol][] = [
  ...NOUNS,
  ...VERBS,
  ...ADJECTIVES,
  ...PHRASES,
  ...FEELINGS,
];

// ---------- Layout helpers ----------
function toLocalCell(tok: string): Cell {
  if (tok === '.' || tok === '') return { kind: 'empty' };
  if (tok === 'home') return { kind: 'home', emoji: '🏠', label: 'Home' };
  if (tok === 'back') return { kind: 'back', emoji: '⬅', label: 'Back' };
  if (tok === 'lock') return { kind: 'lock', label: 'LOCK PAGE' };
  if (tok.startsWith('next:')) return { kind: 'next', label: '→' };
  if (tok.startsWith('prev:')) return { kind: 'prev', label: '←' };
  if (tok.startsWith('fld:')) return { kind: 'folder', folderId: tok.slice(4) };
  return { kind: 'symbol', symbolId: tok };
}

function build(
  id: string,
  title: string,
  ids: string[],
  opts?: { prev?: string; next?: string }
): Page {
  const slots: string[] = new Array(ROWS * COLS).fill('.');
  slots[0] = 'home';
  slots[1 * COLS + COLS - 1] = 'lock';
  slots[(ROWS - 1) * COLS] = 'back';
  if (opts?.next) slots[(ROWS - 1) * COLS + COLS - 1] = `next:${opts.next}`;
  if (opts?.prev) slots[0] = `prev:${opts.prev}`;
  let i = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const idx = r * COLS + c;
      if (slots[idx] !== '.') continue;
      if (i >= ids.length) continue;
      slots[idx] = ids[i++];
    }
  }
  if (opts?.prev) slots[(ROWS - 1) * COLS] = `prev:${opts.prev}`;
  else slots[(ROWS - 1) * COLS] = 'back';
  const rows: string[][] = [];
  for (let r = 0; r < ROWS; r++) rows.push(slots.slice(r * COLS, (r + 1) * COLS));
  const cells = rows.flatMap((row) => row.map(toLocalCell));
  return {
    id,
    title,
    rows: ROWS,
    cols: COLS,
    cells,
    prevPageId: opts?.prev,
    nextPageId: opts?.next,
  };
}

const NOUN_IDS = NOUNS.map(([id]) => id);
const VERB_IDS = VERBS.map(([id]) => id);
const ADJ_IDS = ADJECTIVES.map(([id]) => id);
const PHRASE_IDS = [...PHRASES, ...FEELINGS].map(([id]) => id);

export const COMMON_PAGES: [string, Page][] = [
  [
    'common_nouns_p1',
    build('common_nouns_p1', 'Common Words: Nouns', NOUN_IDS, { next: 'common_verbs_p1' }),
  ],
  [
    'common_verbs_p1',
    build('common_verbs_p1', 'Common Words: Verbs', VERB_IDS.slice(0, 47), {
      prev: 'common_nouns_p1',
      next: 'common_verbs_p2',
    }),
  ],
  [
    'common_verbs_p2',
    build('common_verbs_p2', 'Common Words: Verbs (page 2)', VERB_IDS.slice(47), {
      prev: 'common_verbs_p1',
      next: 'common_adjectives_p1',
    }),
  ],
  [
    'common_adjectives_p1',
    build('common_adjectives_p1', 'Common Words: Descriptors', ADJ_IDS, {
      prev: 'common_verbs_p2',
      next: 'common_phrases_p1',
    }),
  ],
  [
    'common_phrases_p1',
    build('common_phrases_p1', 'Common Words: Phrases', PHRASE_IDS, {
      prev: 'common_adjectives_p1',
    }),
  ],
];

export const COMMON_FOLDERS: [string, FolderDef][] = [
  [
    'more_words',
    {
      id: 'more_words',
      name: 'MORE WORDS',
      emoji: '📚',
      color: '#fb923c',
      rootPageId: 'common_nouns_p1',
    },
  ],
];
