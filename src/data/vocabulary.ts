import type { VocabTrack, VocabWord } from './types';

function mk(track: VocabTrack, pairs: ReadonlyArray<[string, string]>): VocabWord[] {
  const seen = new Set<string>();
  const out: VocabWord[] = [];
  for (const [enRaw, ua] of pairs) {
    const en = enRaw.toUpperCase();
    if (seen.has(en)) continue;
    seen.add(en);
    out.push({ id: `${track}:${en}`, en, ua, track });
  }
  return out;
}

export const VOCABULARY: Record<VocabTrack, VocabWord[]> = {
  A1: mk('A1', [
    ['SUN', 'Сонце'], ['MAP', 'Карта'], ['KEY', 'Ключ'], ['CUP', 'Чашка'], ['HAT', 'Капелюх'],
    ['CAT', 'Кіт'], ['DOG', 'Пес'], ['PEN', 'Ручка'], ['BUS', 'Автобус'], ['BED', 'Ліжко'],
    ['BOX', 'Коробка'], ['SKY', 'Небо'], ['DAY', 'День'], ['ICE', 'Лід'], ['TEA', 'Чай'],
    ['BOOK', 'Книга'], ['DOOR', 'Двері'], ['WIND', 'Вітер'], ['STAR', 'Зірка'], ['TIME', 'Час'],
    ['SHIP', 'Корабель'], ['LAMP', 'Лампа'], ['RAIN', 'Дощ'], ['TREE', 'Дерево'], ['FISH', 'Риба'],
    ['HOME', 'Дім'], ['HAND', 'Рука'], ['LOCK', 'Замок'], ['MILK', 'Молоко'], ['BIRD', 'Птах'],
    ['MOON', 'Місяць'], ['CAKE', 'Торт'], ['CITY', 'Місто'], ['ROAD', 'Дорога'], ['SONG', 'Пісня'],
    ['SNOW', 'Сніг'], ['FIRE', 'Вогонь'], ['GOLD', 'Золото'], ['RING', 'Кільце'], ['ROOM', 'Кімната'],
    ['CLOCK', 'Годинник'], ['CHAIR', 'Стілець'], ['TABLE', 'Стіл'], ['WATER', 'Вода'], ['LIGHT', 'Світло'],
    ['CLOUD', 'Хмара'], ['HEART', 'Серце'], ['TRAIN', 'Поїзд'], ['APPLE', 'Яблуко'], ['BREAD', 'Хліб'],
    ['GLASS', 'Скло'], ['HOUSE', 'Будинок'], ['GREEN', 'Зелений'], ['HAPPY', 'Щасливий'], ['SMILE', 'Усмішка'],
    ['BRIDGE', 'Міст'], ['SPRING', 'Весна'], ['WINTER', 'Зима'], ['SCHOOL', 'Школа'], ['FRIEND', 'Друг'],
    ['STREET', 'Вулиця'], ['WINDOW', 'Вікно'], ['MORNING', 'Ранок'], ['GARDEN', 'Сад'], ['KITCHEN', 'Кухня'],
  ]),

  A2: mk('A2', [
    ['FOG', 'Туман'], ['OAK', 'Дуб'], ['INK', 'Чорнило'], ['JAM', 'Варення'], ['NUT', 'Гайка'],
    ['OIL', 'Олія'], ['JAR', 'Банка'], ['TOY', 'Іграшка'], ['COAT', 'Пальто'], ['COIN', 'Монета'],
    ['DESK', 'Парта'], ['FARM', 'Ферма'], ['GIFT', 'Подарунок'], ['HILL', 'Пагорб'], ['IRON', 'Залізо'],
    ['LAKE', 'Озеро'], ['LEAF', 'Листок'], ['MAIL', 'Пошта'], ['PATH', 'Стежка'], ['SALT', 'Сіль'],
    ['SHOP', 'Крамниця'], ['SOAP', 'Мило'], ['WALL', 'Стіна'], ['WAVE', 'Хвиля'], ['WOOD', 'Деревина'],
    ['BELL', 'Дзвін'], ['ROOF', 'Дах'], ['FORK', 'Виделка'], ['SOAP', 'Мило'], ['NEWS', 'Новини'],
    ['BRAVE', 'Хоробрий'], ['BRUSH', 'Пензель'], ['CANDY', 'Цукерка'], ['CLEAN', 'Чистий'], ['DREAM', 'Мрія'],
    ['FRESH', 'Свіжий'], ['HONEY', 'Мед'], ['JUICE', 'Сік'], ['KNIFE', 'Ніж'], ['LEMON', 'Лимон'],
    ['MONEY', 'Гроші'], ['MUSIC', 'Музика'], ['NIGHT', 'Ніч'], ['PAPER', 'Папір'], ['PIECE', 'Шматок'],
    ['PLATE', 'Тарілка'], ['QUIET', 'Тихий'], ['RIVER', 'Річка'], ['SHIRT', 'Сорочка'], ['SOUND', 'Звук'],
    ['SPOON', 'Ложка'], ['STONE', 'Камінь'], ['STORE', 'Магазин'], ['SUGAR', 'Цукор'], ['SWEET', 'Солодкий'],
    ['VOICE', 'Голос'], ['WATCH', 'Годинник'], ['WHEEL', 'Колесо'], ['FOREST', 'Ліс'], ['MIRROR', 'Дзеркало'],
    ['PILLOW', 'Подушка'], ['POCKET', 'Кишеня'], ['SILVER', 'Срібло'], ['MARKET', 'Ринок'], ['SUMMER', 'Літо'],
  ]),

  B1: mk('B1', [
    ['ART', 'Мистецтво'], ['AIR', 'Повітря'], ['ACT', 'Дія'], ['LAW', 'Закон'], ['ROW', 'Рядок'],
    ['GEAR', 'Шестерня'], ['COAL', 'Вугілля'], ['ECHO', 'Луна'], ['DUSK', 'Сутінки'], ['GOAL', 'Мета'],
    ['HOPE', 'Надія'], ['MOOD', 'Настрій'], ['PACE', 'Темп'], ['RATE', 'Рівень'], ['RISK', 'Ризик'],
    ['ROLE', 'Роль'], ['SIGN', 'Знак'], ['TASK', 'Завдання'], ['TOOL', 'Інструмент'], ['WISH', 'Бажання'],
    ['STEAM', 'Пара'], ['BRASS', 'Латунь'], ['STEEL', 'Сталь'], ['CRAFT', 'Ремесло'], ['SKILL', 'Навичка'],
    ['MATCH', 'Збіг'], ['CHAIN', 'Ланцюг'], ['SPARK', 'Іскра'], ['SHAPE', 'Форма'], ['TOWER', 'Вежа'],
    ['WORTH', 'Цінність'], ['ALARM', 'Тривога'], ['AWARD', 'Нагорода'], ['BELIEF', 'Віра'], ['CHANCE', 'Шанс'],
    ['CHOICE', 'Вибір'], ['CUSTOM', 'Звичай'], ['DEGREE', 'Ступінь'], ['EFFORT', 'Зусилля'], ['ENGINE', 'Двигун'],
    ['ENERGY', 'Енергія'], ['FLIGHT', 'Політ'], ['GROWTH', 'Зростання'], ['HABIT', 'Звичка'], ['HONEST', 'Чесний'],
    ['IMPACT', 'Вплив'], ['ANCHOR', 'Якір'], ['SHADOW', 'Тінь'], ['SHIELD', 'Щит'], ['SPRING', 'Пружина'],
    ['MEMORY', 'Памʼять'], ['METHOD', 'Метод'], ['NATURE', 'Природа'], ['OPTION', 'Варіант'], ['REASON', 'Причина'],
    ['RESULT', 'Результат'], ['SAFETY', 'Безпека'], ['SECRET', 'Секрет'], ['SIGNAL', 'Сигнал'], ['SUPPLY', 'Запас'],
    ['TRAVEL', 'Подорож'], ['VALLEY', 'Долина'], ['BALANCE', 'Баланс'], ['CHAPTER', 'Розділ'], ['COMFORT', 'Затишок'],
  ]),

  B2: mk('B2', [
    ['AWE', 'Захват'], ['VOW', 'Обітниця'], ['WIT', 'Дотепність'], ['BIAS', 'Упередження'], ['CLUE', 'Підказка'],
    ['DEED', 'Вчинок'], ['FIRM', 'Твердий'], ['GRIT', 'Витримка'], ['HALT', 'Зупинка'], ['KEEN', 'Проникливий'],
    ['LURE', 'Спокуса'], ['MYTH', 'Міф'], ['OATH', 'Клятва'], ['PLEA', 'Прохання'], ['RIFT', 'Розкол'],
    ['VAST', 'Неосяжний'], ['YIELD', 'Віддача'], ['DOUBT', 'Сумнів'], ['PROOF', 'Доказ'], ['SCOPE', 'Масштаб'],
    ['TRAIT', 'Риса'], ['VAGUE', 'Розмитий'], ['ALERT', 'Пильний'], ['ETHIC', 'Етика'], ['FLAW', 'Недолік'],
    ['GRASP', 'Розуміння'], ['IRONY', 'Іронія'], ['MERIT', 'Заслуга'], ['SHEER', 'Суцільний'], ['THORN', 'Колючка'],
    ['THRIVE', 'Процвітати'], ['BURDEN', 'Тягар'], ['WORTHY', 'Гідний'], ['SCHEME', 'Задум'], ['SOURCE', 'Джерело'],
    ['BREACH', 'Порушення'], ['CANDID', 'Щирий'], ['DECADE', 'Десятиліття'], ['DEMAND', 'Попит'], ['DEVICE', 'Пристрій'],
    ['DOMAIN', 'Сфера'], ['FACTOR', 'Фактор'], ['LEGACY', 'Спадщина'], ['MARGIN', 'Межа'], ['MOTION', 'Рух'],
    ['ORIGIN', 'Походження'], ['OUTCOME', 'Підсумок'], ['PATTERN', 'Візерунок'], ['PURPOSE', 'Призначення'], ['QUALITY', 'Якість'],
    ['REFLECT', 'Відображати'], ['RELEASE', 'Випуск'], ['RESOLVE', 'Рішучість'], ['REWARD', 'Винагорода'], ['SINCERE', 'Відвертий'],
    ['STABLE', 'Стійкий'], ['STRIVE', 'Прагнути'], ['SUSTAIN', 'Підтримувати'], ['TENSION', 'Напруга'], ['TRIUMPH', 'Тріумф'],
    ['WITNESS', 'Свідок'], ['WISDOM', 'Мудрість'], ['INSIGHT', 'Осяяння'],
  ]),

  C1: mk('C1', [
    ['APT', 'Влучний'], ['COY', 'Скромний'], ['EBB', 'Спад'], ['IRE', 'Гнів'], ['RUE', 'Жалкувати'],
    ['ZEST', 'Запал'], ['APEX', 'Вершина'], ['BANE', 'Лихо'], ['CRUX', 'Суть'], ['DEFT', 'Вправний'],
    ['FOIL', 'Перешкода'], ['GIST', 'Зміст'], ['HEED', 'Зважати'], ['LOFT', 'Підносити'], ['OMEN', 'Знамення'],
    ['PITH', 'Сутність'], ['RUSE', 'Хитрість'], ['SHAM', 'Обман'], ['WANE', 'Згасати'], ['ZEAL', 'Завзяття'],
    ['ADEPT', 'Майстерний'], ['BLISS', 'Блаженство'], ['CHIDE', 'Докоряти'], ['COVET', 'Жадати'], ['DAUNT', 'Лякати'],
    ['ELATE', 'Окриляти'], ['EPOCH', 'Епоха'], ['FEIGN', 'Вдавати'], ['GUILE', 'Підступ'], ['HAVOC', 'Руйнація'],
    ['INFER', 'Виводити'], ['LUCID', 'Ясний'], ['NOVEL', 'Новаторський'], ['PIVOT', 'Опора'], ['QUASH', 'Скасувати'],
    ['ROUST', 'Пробудити'], ['SAVVY', 'Кмітливий'], ['TACIT', 'Мовчазний'], ['USURP', 'Захопити'], ['VERVE', 'Натхнення'],
    ['CANDOR', 'Відвертість'], ['DEARTH', 'Нестача'], ['ENDEAR', 'Закохувати'], ['FRUGAL', 'Ощадливий'], ['HUBRIS', 'Зарозумілість'],
    ['IMPEDE', 'Перешкоджати'], ['JOVIAL', 'Життєрадісний'], ['MANTLE', 'Мантія'], ['NUANCE', 'Нюанс'], ['ORNATE', 'Вишуканий'],
    ['PLIGHT', 'Скрута'], ['QUORUM', 'Кворум'], ['REVOKE', 'Відкликати'], ['SERENE', 'Безтурботний'], ['THRONG', 'Натовп'],
    ['UPHOLD', 'Відстоювати'], ['VERITY', 'Істина'], ['ALACRITY', 'Жвавість'], ['COHERENT', 'Послідовний'], ['DILIGENT', 'Старанний'],
    ['ELOQUENT', 'Красномовний'], ['RESILIENT', 'Стійкий'],
  ]),

  XMAS: mk('XMAS', [
    ['ELF', 'Ельф'], ['JOY', 'Радість'], ['BOW', 'Бант'], ['EVE', 'Переддень'], ['FIR', 'Ялиця'],
    ['SNOW', 'Сніг'], ['STAR', 'Зірка'], ['BELL', 'Дзвіночок'], ['GIFT', 'Подарунок'], ['SLED', 'Сани'],
    ['GLOW', 'Сяйво'], ['PINE', 'Сосна'], ['NOEL', 'Різдво'], ['GOLD', 'Золото'], ['WISH', 'Бажання'],
    ['WARM', 'Теплий'], ['SONG', 'Колядка'], ['COZY', 'Затишний'], ['DEER', 'Олень'], ['TREE', 'Ялинка'],
    ['CAROL', 'Колядка'], ['SANTA', 'Санта'], ['HOLLY', 'Гостролист'], ['FROST', 'Мороз'], ['ANGEL', 'Ангел'],
    ['COCOA', 'Какао'], ['FEAST', 'Святвечір'], ['LIGHT', 'Вогник'], ['MERRY', 'Веселий'], ['SCARF', 'Шарф'],
    ['SHINE', 'Сяяти'], ['SLEEP', 'Сон'], ['SMILE', 'Посмішка'], ['SPARK', 'Іскра'], ['SWEET', 'Солодкий'],
    ['TREAT', 'Смаколик'], ['CHEER', 'Бадьорість'], ['CANDY', 'Льодяник'], ['CHIME', 'Передзвін'], ['CRISP', 'Морозний'],
    ['GLOBE', 'Кулька'], ['NORTH', 'Північ'], ['PEACE', 'Мир'], ['SLEIGH', 'Сани'], ['WINTER', 'Зима'],
    ['WREATH', 'Вінок'], ['TINSEL', 'Дощик'], ['COOKIE', 'Печиво'], ['CANDLE', 'Свічка'], ['MITTEN', 'Рукавичка'],
    ['RIBBON', 'Стрічка'], ['SILVER', 'Срібло'], ['ICICLE', 'Бурулька'], ['GINGER', 'Імбир'], ['FAMILY', 'Родина'],
    ['HEARTH', 'Камін'], ['SPIRIT', 'Дух свята'], ['SWEATER', 'Светр'], ['SNOWMAN', 'Сніговик'], ['LANTERN', 'Ліхтар'],
    ['CHIMNEY', 'Димар'], ['GARLAND', 'Гірлянда'], ['HOLIDAY', 'Свято'], ['BLESSING', 'Благословення'],
  ]),

  IT: mk('IT', [
    ['APP', 'Додаток'], ['BUG', 'Помилка'], ['BIT', 'Біт'], ['API', 'Інтерфейс'], ['CSS', 'Стилі'],
    ['LOG', 'Журнал'], ['TAB', 'Вкладка'], ['ZIP', 'Архів'], ['CODE', 'Код'], ['DATA', 'Дані'],
    ['FILE', 'Файл'], ['HOST', 'Хост'], ['NODE', 'Вузол'], ['PORT', 'Порт'], ['PING', 'Затримка'],
    ['CHIP', 'Мікросхема'], ['MESH', 'Сітка'], ['ROOT', 'Корінь'], ['SYNC', 'Синхрон'], ['LOOP', 'Цикл'],
    ['BYTE', 'Байт'], ['DISK', 'Диск'], ['FONT', 'Шрифт'], ['HASH', 'Хеш'], ['ICON', 'Іконка'],
    ['LINK', 'Посилання'], ['TASK', 'Задача'], ['VIEW', 'Вигляд'], ['CLOUD', 'Хмара'], ['CACHE', 'Кеш'],
    ['STACK', 'Стек'], ['TOKEN', 'Токен'], ['INPUT', 'Введення'], ['LOGIN', 'Вхід'], ['PROXY', 'Проксі'],
    ['QUERY', 'Запит'], ['SHELL', 'Оболонка'], ['PATCH', 'Латка'], ['FETCH', 'Вибірка'], ['CHAIN', 'Ланцюг'],
    ['BUILD', 'Збірка'], ['DEBUG', 'Відладка'], ['ERROR', 'Помилка'], ['ARRAY', 'Масив'], ['FRAME', 'Кадр'],
    ['INDEX', 'Індекс'], ['QUEUE', 'Черга'], ['ROUTE', 'Маршрут'], ['STATE', 'Стан'], ['THEME', 'Тема'],
    ['CLASS', 'Клас'], ['EVENT', 'Подія'], ['LOGIC', 'Логіка'], ['MERGE', 'Злиття'], ['PIXEL', 'Піксель'],
    ['SHADER', 'Шейдер'], ['BRANCH', 'Гілка'], ['SERVER', 'Сервер'], ['SCRIPT', 'Скрипт'], ['SOCKET', 'Сокет'],
    ['KERNEL', 'Ядро'], ['STREAM', 'Потік'], ['STRING', 'Рядок'], ['BACKUP', 'Резерв'], ['CLIENT', 'Клієнт'],
    ['DEPLOY', 'Деплой'], ['MODULE', 'Модуль'], ['ROUTER', 'Роутер'],
  ]),

  TRAVEL: mk('TRAVEL', [
    ['BAG', 'Сумка'], ['CAB', 'Таксі'], ['WAY', 'Шлях'], ['SEA', 'Море'], ['BAY', 'Затока'],
    ['INN', 'Заїзд'], ['JET', 'Лайнер'], ['SKI', 'Лижі'], ['VAN', 'Фургон'], ['PORT', 'Порт'],
    ['TRIP', 'Поїздка'], ['TOUR', 'Тур'], ['VISA', 'Віза'], ['GATE', 'Вихід'], ['PATH', 'Траса'],
    ['SHIP', 'Корабель'], ['DOCK', 'Причал'], ['CITY', 'Місто'], ['MAPS', 'Мапи'], ['CAMP', 'Табір'],
    ['CAFE', 'Кафе'], ['CREW', 'Екіпаж'], ['LAKE', 'Озеро'], ['MENU', 'Меню'], ['PASS', 'Пропуск'],
    ['RAIL', 'Залізниця'], ['ROOM', 'Номер'], ['SEAT', 'Місце'], ['STOP', 'Зупинка'], ['TAXI', 'Таксі'],
    ['PLANE', 'Літак'], ['TRAIN', 'Потяг'], ['HOTEL', 'Готель'], ['GUIDE', 'Гід'], ['BEACH', 'Пляж'],
    ['COAST', 'Узбережжя'], ['ROUTE', 'Маршрут'], ['LOCAL', 'Місцевий'], ['CHECK', 'Реєстрація'], ['FERRY', 'Пором'],
    ['CABIN', 'Каюта'], ['DELAY', 'Затримка'], ['STAMP', 'Штамп'], ['PLAZA', 'Площа'], ['TOWER', 'Башта'],
    ['SIGHT', 'Памʼятка'], ['OCEAN', 'Океан'], ['TRAIL', 'Стежка'], ['BOARD', 'Посадка'], ['VALET', 'Паркувальник'],
    ['BRIDGE', 'Міст'], ['TICKET', 'Квиток'], ['FLIGHT', 'Рейс'], ['ISLAND', 'Острів'], ['BORDER', 'Кордон'],
    ['HARBOR', 'Гавань'], ['STREET', 'Вулиця'], ['CHURCH', 'Церква'], ['CASTLE', 'Замок'], ['MUSEUM', 'Музей'],
    ['PALACE', 'Палац'], ['STATUE', 'Статуя'], ['VALLEY', 'Долина'], ['AIRPORT', 'Аеропорт'], ['COMPASS', 'Компас'],
    ['LUGGAGE', 'Багаж'], ['JOURNEY', 'Мандрівка'],
  ]),
};

export const ALL_WORDS: VocabWord[] = Object.values(VOCABULARY).flat();

const DIGRAPHS = ['ING', 'TH', 'SH', 'CH', 'OO', 'EE', 'CK', 'EA', 'OR', 'ER'] as const;

export function tokenizeWord(en: string, allowDigraphs: boolean): string[] {
  const upper = en.toUpperCase();
  if (!allowDigraphs) return upper.split('');
  const tokens: string[] = [];
  let i = 0;
  let digraphCount = 0;
  while (i < upper.length) {
    let matched: string | null = null;
    if (digraphCount < 2) {
      for (const dg of DIGRAPHS) {
        if (upper.startsWith(dg, i) && upper.length - dg.length >= 2) {
          matched = dg;
          break;
        }
      }
    }
    if (matched) {
      tokens.push(matched);
      i += matched.length;
      digraphCount += 1;
    } else {
      tokens.push(upper[i]);
      i += 1;
    }
  }
  return tokens;
}

export function isDigraphToken(token: string): boolean {
  return token.length > 1;
}

export function pickWordsForLengths(
  track: VocabTrack,
  targetLengths: number[],
  allowDigraphs: boolean,
  seed: number,
): { words: VocabWord[]; wordTokens: string[][] } {
  const rng = createRng(seed);
  const pool = [...VOCABULARY[track]];
  shuffleInPlace(pool, rng);
  const backupPool = [...ALL_WORDS.filter((w) => w.track !== track)];
  shuffleInPlace(backupPool, rng);

  const usedEn = new Set<string>();
  const words: VocabWord[] = [];
  const wordTokens: string[][] = [];

  for (const desiredLen of targetLengths) {
    let candidate: VocabWord | undefined;
    let candidateTokens: string[] = [];

    const tryList = (list: VocabWord[], dg: boolean, requireDg: boolean) => {
      if (candidate) return;
      for (const w of list) {
        if (usedEn.has(w.en)) continue;
        const toks = tokenizeWord(w.en, dg);
        if (toks.length === desiredLen && (!requireDg || toks.some(isDigraphToken))) {
          candidate = w;
          candidateTokens = toks;
          return;
        }
      }
    };

    if (allowDigraphs) tryList(pool, true, true);
    tryList(pool, allowDigraphs, false);
    if (allowDigraphs) tryList(pool, false, false);
    tryList(backupPool, allowDigraphs, false);
    if (allowDigraphs) tryList(backupPool, false, false);

    // Closest length fallback for exotic long words
    if (!candidate) {
      for (const w of pool) {
        if (usedEn.has(w.en)) continue;
        const toks = tokenizeWord(w.en, false);
        if (Math.abs(toks.length - desiredLen) <= 1) {
          candidate = w;
          candidateTokens = toks.slice(0, desiredLen);
          break;
        }
      }
    }

    if (!candidate) {
      candidate = { id: `${track}:GEAR`, en: 'GEAR', ua: 'Шестерня', track };
      candidateTokens = candidate.en.split('');
    }

    usedEn.add(candidate.en);
    words.push(candidate);
    wordTokens.push(candidateTokens);
  }

  return { words, wordTokens };
}

export function getQuizOptions(target: VocabWord, track: VocabTrack, seed: number): string[] {
  const rng = createRng(seed);
  const distractors: string[] = [];
  const seenUa = new Set<string>([target.ua.toLowerCase()]);

  const addFrom = (list: VocabWord[]) => {
    const copy = [...list];
    shuffleInPlace(copy, rng);
    for (const w of copy) {
      if (distractors.length >= 3) break;
      const key = w.ua.toLowerCase();
      if (!seenUa.has(key)) {
        seenUa.add(key);
        distractors.push(w.ua);
      }
    }
  };

  addFrom(VOCABULARY[track]);
  if (distractors.length < 3) addFrom(ALL_WORDS);

  const options = [target.ua, ...distractors];
  shuffleInPlace(options, rng);
  return options;
}

export const STARTER_PRACTICE_WORDS: VocabWord[] = [
  { id: 'XMAS:CAROL', en: 'CAROL', ua: 'Колядка', track: 'XMAS' },
  { id: 'XMAS:STAR', en: 'STAR', ua: 'Зірка', track: 'XMAS' },
  { id: 'A2:BRASS', en: 'BRASS', ua: 'Латунь', track: 'A2' },
  { id: 'B1:GEAR', en: 'GEAR', ua: 'Шестерня', track: 'B1' },
];

export function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffleInPlace<T>(arr: T[], rng: () => number): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}
