import type { VocabWord } from './types';

const VERBS = new Set([
  'RUE', 'HEED', 'LOFT', 'WANE', 'CHIDE', 'COVET', 'DAUNT', 'ELATE', 'FEIGN', 'INFER',
  'QUASH', 'ROUST', 'USURP', 'ENDEAR', 'IMPEDE', 'REVOKE', 'UPHOLD', 'THRIVE', 'REFLECT',
  'RELEASE', 'STRIVE', 'SUSTAIN', 'SHINE', 'SLEEP', 'SMILE', 'CHECK', 'DELAY', 'MERGE',
  'DEPLOY', 'BUILD', 'DEBUG', 'FETCH', 'SYNC', 'LOGIN', 'ACT', 'WISH', 'HOPE', 'BOARD',
]);

const ADJS = new Set([
  'GREEN', 'HAPPY', 'BRAVE', 'CLEAN', 'FRESH', 'QUIET', 'SWEET', 'HONEST', 'FIRM', 'KEEN',
  'VAST', 'VAGUE', 'ALERT', 'SHEER', 'WORTHY', 'CANDID', 'SINCERE', 'STABLE', 'APT', 'COY',
  'DEFT', 'ADEPT', 'LUCID', 'NOVEL', 'SAVVY', 'TACIT', 'FRUGAL', 'JOVIAL', 'ORNATE', 'SERENE',
  'COHERENT', 'DILIGENT', 'ELOQUENT', 'RESILIENT', 'WARM', 'COZY', 'MERRY', 'CRISP', 'LOCAL',
]);

const OVERRIDES: Record<string, string> = {
  CAROL: 'We sang a festive ____ beside the fireplace.',
  SNOW: 'Fresh white ____ covered the rooftops overnight.',
  STAR: 'A golden ____ shone on top of the tree.',
  BELL: 'The brass ____ rang softly in the winter air.',
  GIFT: 'She wrapped a ribbon around the holiday ____.',
  TREE: 'They decorated the evergreen ____ with glass globes.',
  SLEIGH: 'The horses pulled the wooden ____ through the pine forest.',
  CANDLE: 'A single warm ____ flickered on the windowsill.',
  GARLAND: 'Twinkling lights glowed along the festive ____.',
  CLOCK: 'The antique brass ____ struck twelve at midnight.',
  GEAR: 'A tiny copper ____ clicked inside the mechanism.',
  BRASS: 'The typewriter keys were framed in polished ____.',
  STEAM: 'White ____ hissed from the locomotive chimney.',
  SHIP: 'The wooden ____ sailed calmly past the harbor.',
  TRAIN: 'Our morning ____ arrived on platform three.',
  PLANE: 'The silver ____ rose gracefully above the clouds.',
  TICKET: 'Please keep your boarding ____ ready at the gate.',
  BRIDGE: 'Lanterns lit the stone ____ across the river.',
  CODE: 'She pushed clean, well-tested ____ to the repository.',
  BUG: 'A quick test revealed a subtle ____ in the loop.',
  SERVER: 'The backup ____ responded in under ten milliseconds.',
  CLOUD: 'All notes synced securely to the ____.',
  CACHE: 'Clearing the browser ____ fixed the stale layout.',
  SOCKET: 'The live game updates arrived over a Web ____.',
  QUERY: 'An index made the database ____ ten times faster.',
  TOKEN: 'Each request carried a signed access ____.',
  HEART: 'He read the handwritten letter with a warm ____.',
  HOME: 'After a long journey, they finally arrived ____.',
  TIME: 'Good craftsmanship always takes patience and ____.',
  KEY: 'The falling lever unlocked the hanging brass ____.',
  BOOK: 'She opened the leather-bound ____ to chapter one.',
};

export function getWordContextSentence(word: VocabWord, masked: boolean): string {
  const w = word.en.toUpperCase();
  let template = OVERRIDES[w];

  if (!template) {
    if (VERBS.has(w)) {
      template = 'They decided to ____ with calm focus and care.';
    } else if (ADJS.has(w)) {
      template = 'Everyone noticed how remarkably ____ the scene felt.';
    } else if (word.track === 'XMAS') {
      template = 'On Christmas Eve, the room was filled with ____.';
    } else if (word.track === 'IT') {
      template = 'The engineer configured the ____ before launch.';
    } else if (word.track === 'TRAVEL') {
      template = 'Every traveler remembers seeing the ____ on their trip.';
    } else if (word.track === 'C1' || word.track === 'B2') {
      template = 'Her essay explored the true meaning of ____.';
    } else {
      template = 'Look closely at the ____ in the sunlit workshop.';
    }
  }

  return masked ? template : template.replace('____', w);
}
