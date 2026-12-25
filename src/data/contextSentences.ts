import type { VocabWord } from './types';

const VERBS = new Set([
  'RUE', 'HEED', 'LOFT', 'WANE', 'CHIDE', 'COVET', 'DAUNT', 'ELATE', 'FEIGN', 'INFER',
  'QUASH', 'ROUST', 'USURP', 'ENDEAR', 'IMPEDE', 'REVOKE', 'UPHOLD', 'THRIVE', 'REFLECT',
  'RELEASE', 'STRIVE', 'SUSTAIN', 'SHINE', 'SLEEP', 'SMILE', 'CHECK', 'DELAY', 'MERGE',
  'DEPLOY', 'BUILD', 'DEBUG', 'FETCH', 'SYNC', 'LOGIN', 'ACT', 'WISH', 'HOPE', 'BOARD',
  'ADAPT', 'ADMIT', 'ALTER', 'ARGUE', 'AVOID', 'BLAME', 'BOOST', 'LEARN', 'READ', 'SWIM',
  'JUMP', 'PLAY', 'WALK', 'RUN', 'CRY', 'DIG', 'FIX', 'FLY', 'HUG', 'MIX', 'CLIMB',
  'DEFER', 'DEIGN', 'DEMUR', 'ELIDE', 'ELUDE', 'EVADE', 'EXALT', 'EXTOL', 'FLOUT', 'FOIST',
  'FORGO', 'GLEAN', 'HOVER', 'INURE', 'MINCE', 'PARRY', 'PLEAD', 'PRATE', 'PURGE', 'QUAIL',
  'QUELL', 'REMIT', 'REPAY', 'REPEL', 'SCOUR', 'SEIZE', 'SEVER', 'SHIRK', 'SKULK', 'SMITE',
  'SPURN', 'TAUNT', 'WAIVE', 'WIZEN', 'WREAK', 'YEARN', 'BEGUILE', 'CAJOLE', 'COERCE', 'CONDONE',
  'CONJURE', 'CURTAIL', 'DEPLETE', 'DERIDE', 'DISCERN', 'DISPEL', 'DIVERGE', 'EFFACE', 'ELICIT',
  'EMULATE', 'FOMENT', 'IMPAIR', 'LAMENT', 'MITIGATE', 'MOLLIFY', 'PLACATE', 'REBUKE', 'RECANT',
  'RENEGE', 'REPROACH', 'REQUITE', 'RESCIND', 'REVERE', 'RUMINATE', 'SATIATE', 'SQUANDER', 'STYMIE',
  'SUCCUMB', 'SUFFUSE', 'SUNDER', 'SUPPLANT', 'SURMISE', 'THWART', 'TRUNCATE', 'UNDULATE', 'UPBRAID',
  'VENERATE', 'VILIFY', 'WALLOW', 'WAYLAY', 'WINNOW', 'WRANGLE', 'WRITHE', 'INVEST', 'LAUNCH', 'SELL',
]);

const ADJS = new Set([
  'GREEN', 'HAPPY', 'BRAVE', 'CLEAN', 'FRESH', 'QUIET', 'SWEET', 'HONEST', 'FIRM', 'KEEN',
  'VAST', 'VAGUE', 'ALERT', 'SHEER', 'WORTHY', 'CANDID', 'SINCERE', 'STABLE', 'APT', 'COY',
  'DEFT', 'ADEPT', 'LUCID', 'NOVEL', 'SAVVY', 'TACIT', 'FRUGAL', 'JOVIAL', 'ORNATE', 'SERENE',
  'COHERENT', 'DILIGENT', 'ELOQUENT', 'RESILIENT', 'WARM', 'COZY', 'MERRY', 'CRISP', 'LOCAL',
  'ALOOF', 'BANAL', 'BLAND', 'CRASS', 'DOUR', 'GAUCHE', 'HASTY', 'INANE', 'INEPT', 'INERT',
  'IRATE', 'JADED', 'LIVID', 'LURID', 'PETTY', 'PITHY', 'ROTUND', 'RUEFUL', 'STARK', 'STAID',
  'STOLID', 'SUAVE', 'SULKY', 'TEPID', 'TERSE', 'TIMID', 'TRITE', 'TUMID', 'VAPID', 'VENAL',
  'WANTON', 'ASTUTE', 'AUSTERE', 'BENIGN', 'BRUSQUE', 'CALLOUS', 'CAUSTIC', 'COGENT', 'CONCISE',
  'COPIOUS', 'COVERT', 'CRYPTIC', 'CYNICAL', 'DEFUNCT', 'DEMURE', 'DEVOID', 'DOCILE', 'DORMANT',
  'DUBIOUS', 'ELUSIVE', 'ERRATIC', 'ERUDITE', 'EXIGENT', 'FATUOUS', 'FERVENT', 'FICKLE', 'FURTIVE',
  'HAPLESS', 'HAUGHTY', 'HEINOUS', 'IDYLLIC', 'IGNOBLE', 'IMPUDENT', 'INSOLENT', 'INTREPID', 'KINETIC',
  'LACONIC', 'LANGUID', 'LATENT', 'LAUDABLE', 'LIMPID', 'MOROSE', 'MUNDANE', 'NASCENT', 'NEBULOUS',
  'NOMINAL', 'NOXIOUS', 'OBDURATE', 'OBLIQUE', 'OBSCURE', 'OBSOLETE', 'OBTUSE', 'ODIOUS', 'OMINOUS',
  'ONEROUS', 'OPAQUE', 'OPULENT', 'PALPABLE', 'PEDANTIC', 'PEEVISH', 'PENSIVE', 'PERILOUS', 'PLACID',
  'PLIABLE', 'POIGNANT', 'PRISTINE', 'PRODIGAL', 'PROFANE', 'PROFOUND', 'PROFUSE', 'PROLIFIC', 'PROSAIC',
  'PRUDENT', 'PUNGENT', 'QUIXOTIC', 'RAUCOUS', 'REDOLENT', 'REMISS', 'REPLETE', 'RESOLUTE', 'RESTIVE',
  'RETICENT', 'RIBALD', 'RIGOROUS', 'ROBUST', 'RUSTIC', 'SALIENT', 'SANGUINE', 'SARDONIC', 'SECULAR',
  'SEMINAL', 'SENTIENT', 'SERVILE', 'SINISTER', 'SOLVENT', 'SOMBER', 'SONOROUS', 'SORDID', 'SPARTAN',
  'SPECIOUS', 'SPURIOUS', 'SQUALID', 'STAGNANT', 'STALWART', 'STAUNCH', 'STRIDENT', 'SUBLIME', 'SUBTLE',
  'SUCCINCT', 'SULLEN', 'SUPINE', 'SUPPLE', 'TACITURN', 'TACTILE', 'TANGIBLE', 'TAWDRY', 'TEDIOUS',
  'TEMPORAL', 'TENUOUS', 'TIMOROUS', 'TORRENT', 'TORTUOUS', 'TRANQUIL', 'TURBID', 'TURGID', 'UNCTUOUS',
  'UNGAINLY', 'UNRULY', 'URBANE', 'VACUOUS', 'VALIANT', 'VEHEMENT', 'VENIAL', 'VERBOSE', 'VERDANT',
  'VIABLE', 'VIGILANT', 'VIGOROUS', 'VISCOUS', 'VOLATILE', 'VOLUBLE', 'VULGAR', 'WINSOME', 'WISTFUL',
  'ZEALOUS',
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
  ORNAMENT: 'She hung a fragile glass ____ on the branch.',
  CLOCK: 'The antique brass ____ struck twelve at midnight.',
  GEAR: 'A tiny copper ____ clicked inside the mechanism.',
  BRASS: 'The typewriter keys were framed in polished ____.',
  STEAM: 'White ____ hissed from the locomotive chimney.',
  SHIP: 'The wooden ____ sailed calmly past the harbor.',
  TRAIN: 'Our morning ____ arrived on platform three.',
  PLANE: 'The silver ____ rose gracefully above the clouds.',
  TICKET: 'Please keep your boarding ____ ready at the gate.',
  BRIDGE: 'Lanterns lit the stone ____ across the river.',
  PASSPORT: 'The officer stamped her ____ at the border.',
  COMPASS: 'The hiker checked his brass ____ before turning north.',
  CODE: 'She pushed clean, well-tested ____ to the repository.',
  BUG: 'A quick test revealed a subtle ____ in the loop.',
  SERVER: 'The backup ____ responded in under ten milliseconds.',
  CLOUD: 'All notes synced securely to the ____.',
  CACHE: 'Clearing the browser ____ fixed the stale layout.',
  SOCKET: 'The live game updates arrived over a Web ____.',
  QUERY: 'An index made the database ____ ten times faster.',
  TOKEN: 'Each request carried a signed access ____.',
  DEPLOY: 'They waited for green tests before the final ____.',
  KERNEL: 'The operating system ____ manages memory and hardware.',
  DOCKER: 'They packaged the app inside a lightweight ____ container.',
  HEART: 'He read the handwritten letter with a warm ____.',
  HOME: 'After a long journey, they finally arrived ____.',
  TIME: 'Good craftsmanship always takes patience and ____.',
  KEY: 'The falling lever unlocked the hanging brass ____.',
  BOOK: 'She opened the leather-bound ____ to chapter one.',
  ATOM: 'Every chemical element is built from a unique type of ____.',
  ORBIT: 'The silver satellite entered a stable ____ around Mars.',
  GALAXY: 'Millions of stars swirl inside a spiral ____.',
  PHOTON: 'Light travels across space as a tiny ____ of energy.',
  QUANTUM: 'The lecture introduced ____ physics with clear diagrams.',
  ECLIPSE: 'Crowds gathered outside to watch the solar ____.',
  NEBULA: 'Telescopes captured a glowing pink ____ deep in space.',
  GRAVITY: 'Earth’s ____ keeps the moon circling our sky.',
  BUDGET: 'The team trimmed travel costs to stay within ____.',
  PROFIT: 'Strong holiday demand boosted quarterly ____ sharply.',
  INVOICE: 'Please attach the signed ____ for accounting.',
  STARTUP: 'The young ____ pitched its prototype to local angels.',
  REVENUE: 'Annual ____ grew faster after launching the mobile app.',
  EQUITY: 'Founders shared early ____ with the core engineers.',
  APPLE: 'She sliced a crisp red ____ for the morning snack.',
  BREAD: 'The bakery smelled of warm sourdough ____.',
  COFFEE: 'He poured a cup of hot ____ before reading the paper.',
  HONEY: 'Golden ____ drizzled slowly over the oatmeal.',
  SALMON: 'Grilled ____ with lemon made a quick healthy dinner.',
  GARLIC: 'Roast the ____ until it turns soft and sweet.',
  CARAMEL: 'Warm ____ covered the baked apple tart.',
  EAGLE: 'A golden ____ soared quietly above the canyon.',
  FOREST: 'Sunlight filtered gently through the misty pine ____.',
  GLACIER: 'The ancient ____ carved a wide blue valley.',
  CANYON: 'Echoes traveled cleanly across the red stone ____.',
  WILLOW: 'A weeping ____ leaned over the calm pond.',
  ABYSS: 'The diver shone a lamp into the dark ocean ____.',
  AXIOM: 'Equality is treated as a fundamental ____ in mathematics.',
  BASTION: 'The stone fortress stood as a ____ against winter storms.',
  BREVITY: 'Readers admired the clarity and ____ of her essay.',
  CIPHER: 'The spy decoded the brass ____ hidden in the book.',
  ENIGMA: 'How the ancient clock survived remains an ____.',
  EPHEMERAL: 'Morning frost on windowpanes is bright yet ____.',
  ERUDITE: 'Her ____ commentary illuminated every page of the text.',
  LACONIC: 'He gave a ____ nod and returned straight to work.',
  MYRIAD: 'A ____ of stars glittered above the silent observatory.',
  NADIR: 'Confidence reached its ____ before the remarkable comeback.',
  PANACEA: 'No single policy works as a universal ____.',
  PARADIGM: 'The discovery sparked a bold new scientific ____.',
  PARADOX: 'Standing still while moving fast felt like a ____.',
  PRISTINE: 'Fresh snowfall kept the mountain ridge completely ____.',
  SOLSTICE: 'The winter ____ marks the longest night of the year.',
  SUBLIME: 'The choir filled the cathedral with ____ harmony.',
  SYNERGY: 'Clear roles created genuine ____ across both teams.',
  TRANQUIL: 'The lake remained ____ under the pale silver moon.',
  ZENITH: 'By midday the bright sun reached its ____.',
  ZEPHYR: 'A gentle ____ rustled the paper lanterns.',
};

export function getWordContextSentence(word: VocabWord, masked: boolean): string {
  const w = word.en.toUpperCase();
  let template = OVERRIDES[w];

  if (!template) {
    if (VERBS.has(w)) {
      template = 'They chose to ____ with calm precision and skill.';
    } else if (ADJS.has(w)) {
      template = 'Everyone remarked how genuinely ____ the moment felt.';
    } else if (word.track === 'XMAS') {
      template = 'On Christmas Eve, the warm room was filled with ____.';
    } else if (word.track === 'IT') {
      template = 'The developer carefully configured the ____ before release.';
    } else if (word.track === 'TRAVEL') {
      template = 'Every traveler remembers seeing the ____ along the route.';
    } else if (word.track === 'SCIENCE') {
      template = 'In the observatory notebook, she measured the ____ carefully.';
    } else if (word.track === 'BUSINESS') {
      template = 'During the briefing, the team reviewed the ____ together.';
    } else if (word.track === 'FOOD') {
      template = 'The chef seasoned the fresh ____ right before serving.';
    } else if (word.track === 'NATURE') {
      template = 'At dawn, explorers spotted the ____ beyond the ridge.';
    } else if (word.track === 'EXPERT' || word.track === 'C1' || word.track === 'B2') {
      template = 'Her monograph explored the true nuance of ____.';
    } else {
      template = 'Look closely at the ____ in the sunlit workshop.';
    }
  }

  return masked ? template : template.replace('____', w);
}
