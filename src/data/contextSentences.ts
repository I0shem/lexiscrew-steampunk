import type { VocabTrack, VocabWord } from './types';

export interface ContextPair {
  en: string;
  ua: string;
  templateId?: string;
  isCurated?: boolean;
}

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
  'ABJURE', 'ABROGATE', 'ADVOCATE', 'CONQUER', 'ENGRAVE', 'INSPIRE', 'HEAL', 'CARVE', 'SING', 'DRAW',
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
  'ZEALOUS', 'ANXIOUS', 'GRATEFUL', 'PEACEFUL', 'THANKFUL', 'HOPEFUL', 'FURIOUS', 'JEALOUS', 'ATHLETIC',
]);

const OVERRIDES: Record<string, ContextPair> = {
  // Christmas & Winter
  CAROL: {
    en: 'We sang a festive ____ beside the fireplace.',
    ua: 'Біля каміна ми заспівали святковий твір — ____.',
  },
  SNOW: {
    en: 'Fresh white ____ covered the rooftops overnight.',
    ua: 'За ніч дахи вкрив свіжий білий ____.',
  },
  STAR: {
    en: 'A golden ____ shone on top of the tree.',
    ua: 'На верхівці ялинки сяяла золота ____.',
  },
  BELL: {
    en: 'The brass ____ rang softly in the winter air.',
    ua: 'У зимовому повітрі тихо продзвенів латунний ____.',
  },
  GIFT: {
    en: 'She wrapped a ribbon around the holiday ____.',
    ua: 'Вона обвʼязала стрічкою святковий ____.',
  },
  TREE: {
    en: 'They decorated the evergreen ____ with glass globes.',
    ua: 'Вони прикрасили скляними кулями вічнозелене ____.',
  },
  SLEIGH: {
    en: 'The horses pulled the wooden ____ through the pine forest.',
    ua: 'Коні везли сосновим лісом деревʼяні ____.',
  },
  CANDLE: {
    en: 'A single warm ____ flickered on the windowsill.',
    ua: 'На підвіконні мерехтіла тепла ____.',
  },
  GARLAND: {
    en: 'Twinkling lights glowed along the festive ____.',
    ua: 'Святковими вогниками сяяла ____.',
  },
  ORNAMENT: {
    en: 'She hung a fragile glass ____ on the branch.',
    ua: 'Вона повісила на гілку тендітну скляну прикрасу — ____.',
  },
  SOLSTICE: {
    en: 'The winter ____ marks the longest night of the year.',
    ua: 'Найдовшу ніч року позначає зимове ____.',
  },
  MANGER: {
    en: 'The nativity scene featured a wooden ____ in the center.',
    ua: 'У центрі вертепу стояли деревʼяні ____.',
  },
  TINSEL: {
    en: 'Shiny silver ____ sparkled along the stairs.',
    ua: 'Уздовж сходів блищала срібляста ____.',
  },
  LULLABY: {
    en: 'A gentle ____ calmed the sleepy child before midnight.',
    ua: 'Перед північчю дитину заспокоїла ніжна ____.',
  },
  CHIME: {
    en: 'The distant ____ echoed across the snowy square.',
    ua: 'Над засніженою площею лунав далекий ____.',
  },
  HEARTH: {
    en: 'Neighbors gathered beside the glowing ____.',
    ua: 'Сусіди зібралися біля теплого домашнього вогнища — ____.',
  },
  SACKS: {
    en: 'Santa loaded the wooden sleigh with heavy ____ full of toys.',
    ua: 'Санта завантажив у деревʼяні сани важкі ____, повні іграшок.',
  },
  PUDDING: {
    en: 'After dinner, they served a warm plum ____ with cream.',
    ua: 'Після вечері до столу подали теплий сливовий ____ із вершками.',
  },
  SCARF: {
    en: 'She wrapped a knitted wool ____ tightly around her neck.',
    ua: 'Вона щільно обгорнула шию вʼязаним вовняним ____.',
  },
  WREATH: {
    en: 'An evergreen ____ with red berries hung on the front door.',
    ua: 'На вхідних дверях висів вічнозелений ____ із червоними ягодами.',
  },
  STOCKING: {
    en: 'Small candies waited inside the red knitted ____ by the chimney.',
    ua: 'Біля каміна в червоній вʼязаній ____ чекали дрібні солодощі.',
  },
  REINDEER: {
    en: 'A strong ____ pulled the sleigh across the snowy valley.',
    ua: 'Дужий ____ тягнув сани через засніжену долину.',
  },
  COOKIE: {
    en: 'They left a milk glass and a ginger ____ on a plate.',
    ua: 'На тарілці залишили склянку молока й імбирне ____.',
  },
  FROST: {
    en: 'Morning ____ painted silver ferns across the cold windowpane.',
    ua: 'Ранковий ____ намалював сріблясті візерунки на холодній шибці.',
  },
  GLOVE: {
    en: 'He dropped one leather ____ while shoveling fresh powder.',
    ua: 'Він упустив одну шкіряну ____, розчищаючи свіжий сніг.',
  },
  MITTENS: {
    en: 'Her warm red ____ kept every finger cozy during sledding.',
    ua: 'Теплі червоні ____ зігрівали пальці під час катання на санках.',
  },
  MITTEN: {
    en: 'One striped wool ____ was found resting under the bench.',
    ua: 'Одна смугаста вовняна ____ знайшлася під лавою.',
  },
  ANGEL: {
    en: 'A tiny porcelain ____ watched quietly from the highest pine bough.',
    ua: 'Крихітний порцеляновий ____ тихо сяяв на верхній гілці.',
  },
  HOLLY: {
    en: 'Glossy green ____ leaves framed the silver candlestick.',
    ua: 'Блискуче листя ____ обрамляло срібний свічник.',
  },
  BAUBLE: {
    en: 'A painted glass ____ reflected every light on the fir tree.',
    ua: 'Розписана скляна ____ відбивала всі вогники на ялинці.',
  },
  GINGER: {
    en: 'Freshly grated ____ gave the winter biscuits a warm kick.',
    ua: 'Свіжотертий ____ додав зимовому печиву пряної теплоти.',
  },
  MISTLETOE: {
    en: 'Friends smiled beneath the hanging sprig of ____.',
    ua: 'Друзі усміхалися під підвішеною гілочкою ____.',
  },
  COCOA: {
    en: 'After skating, we poured steaming cups of sweet ____.',
    ua: 'Після ковзанки ми налили гарячі чашки солодкого ____.',
  },
  CHIMNEY: {
    en: 'Thin wood smoke drifted gently out of the brick ____.',
    ua: 'Тонкий димок тихо піднімався із цегляного ____.',
  },
  SNOWMAN: {
    en: 'The kids crowned their plump ____ with an old felt hat.',
    ua: 'Діти вдягли на кумедного ____ старий фетровий капелюх.',
  },
  ICICLE: {
    en: 'A crystal ____ sparkled along the edge of the snowy roof.',
    ua: 'Край засніженого даху прикрасила кришталева ____.',
  },
  FIREPLACE: {
    en: 'Oak logs crackled brightly inside the stone ____.',
    ua: 'Дубові поліна весело тріскотіли у камʼяному ____.',
  },
  RIBBON: {
    en: 'She tied a crimson satin ____ around the surprise parcel.',
    ua: 'Вона завʼязала яскраво-червону атласну ____ на подарунку.',
  },
  LANTERN: {
    en: 'A flickering brass ____ guided visitors along the garden path.',
    ua: 'Мерехтливий латунний ____ освітлював гостям садову стежку.',
  },
  ELVES: {
    en: 'Cheerful workshop ____ painted wooden trains late into the night.',
    ua: 'Веселі ____ у майстерні допізна розфарбовували деревʼяні потяги.',
  },
  SANTA: {
    en: 'Children wrote polite wish lists addressed to jolly ____.',
    ua: 'Діти писали листи з побажаннями доброму ____.',
  },
  BOOTS: {
    en: 'Heavy fur-lined ____ left deep prints down the lane.',
    ua: 'Важкі зимові ____ залишали глибокі сліди на доріжці.',
  },
  PRESENTS: {
    en: 'Brightly wrapped ____ piled neatly beneath the glowing spruce.',
    ua: 'Під сяйливою ялинкою охайно лежали загорнуті ____.',
  },
  WINTER: {
    en: 'Short sunny days and crisp evenings define a calm ____.',
    ua: 'Короткі ясні дні й морозні вечори творять тиху ____.',
  },
  PINE: {
    en: 'The hallway smelled fresh with cones and green ____.',
    ua: 'У коридорі свіжо пахло шишками та зеленою ____.',
  },
  SILVER: {
    en: 'Delicate ____ chains glinted between the warm fairy lights.',
    ua: 'Тонкі ____ ланцюжки мерехтіли між теплими вогниками гірлянди.',
  },
  GOLDEN: {
    en: 'A ____ hue lit up every brass bell at sunset.',
    ua: 'На заході сонця ____ відблиск вкрив кожен латунний дзвіночок.',
  },
  FESTIVE: {
    en: 'Bakery windows looked wonderfully ____ with paper stars.',
    ua: 'Вітрини пекарні з паперовими зірками виглядали по-справжньому ____.',
  },
  FROZEN: {
    en: 'Skaters glided safely across the ____ village pond.',
    ua: 'Ковзанярі легко ковзали по ____ сільському ставку.',
  },
  COZY: {
    en: 'Thick rugs and candlelight made the attic remarkably ____.',
    ua: 'Щільні килими й свічки зробили кімнату надзвичайно ____.',
  },
  WARM: {
    en: 'He stepped indoors to find a ____ bowl of soup waiting.',
    ua: 'Зайшовши з морозу, він побачив миску ____ супу.',
  },
  SNOWFLAKE: {
    en: 'A single lace-like ____ rested on her wool sleeve.',
    ua: 'На її вовняному рукаві осіла мереживна ____.',
  },
  JINGLE: {
    en: 'We heard the cheerful ____ of harness bells down the road.',
    ua: 'Із дороги долинув веселий ____ дзвіночків на упряжі.',
  },
  EVERGREEN: {
    en: 'Even in January, the ____ branches stayed deep emerald.',
    ua: 'Навіть у січні ____ гілки лишалися смарагдово-зеленими.',
  },
  COTTAGE: {
    en: 'Light glowed from every window of the snowy wooden ____.',
    ua: 'Із вікон засніженого деревʼяного ____ лилося тепле світло.',
  },
  BLANKET: {
    en: 'She pulled a plaid wool ____ over her knees to read.',
    ua: 'Щоб читати в теплі, вона вкрилася картатою ____.',
  },
  FEAST: {
    en: 'Relatives arrived early to help prepare the twelve-dish ____.',
    ua: 'Родичі приїхали заздалегідь, щоб приготувати святковий ____.',
  },
  SPARKLE: {
    en: 'Fresh crystals on the fence begin to ____ under moonlight.',
    ua: 'Свіжі кристали на паркані починають ____ у місячному сяйві.',
  },
  TWINKLE: {
    en: 'Tiny amber bulbs softly ____ behind the frosted glass.',
    ua: 'Малі бурштинові лампочки тихо ____ за морозним склом.',
  },
  NUTCRACKER: {
    en: 'A painted wooden ____ stood proudly beside the bookcase.',
    ua: 'Біля книжкової шафи гордо стояв деревʼяний ____.',
  },
  CAROLS: {
    en: 'Neighbors went door to door singing cheerful winter ____.',
    ua: 'Сусіди ходили від хати до хати, співаючи радісні ____.',
  },
  PEARS: {
    en: 'Sweet spiced ____ baked gently beside the cinnamon tray.',
    ua: 'Поруч із корицею у печі повільно запікалися пряні ____.',
  },
  GIVER: {
    en: 'A thoughtful ____ leaves a little note inside each parcel.',
    ua: 'Уважний ____ залишає маленьку записку в кожному пакунку.',
  },
  // Steampunk & Core
  CLOCK: {
    en: 'The antique brass ____ struck twelve at midnight.',
    ua: 'Опівночі дванадцяту годину пробив старовинний ____.',
  },
  GEAR: {
    en: 'A tiny copper ____ clicked inside the mechanism.',
    ua: 'Усередині механізму клацнула маленька ____.',
  },
  BRASS: {
    en: 'The typewriter keys were framed in polished ____.',
    ua: 'Клавіші друкарської машинки обрамляла полірована ____.',
  },
  STEAM: {
    en: 'White ____ hissed from the locomotive chimney.',
    ua: 'Із труби локомотива з шипінням вирвалася біла ____.',
  },
  HEART: {
    en: 'He read the handwritten letter with a warm ____.',
    ua: 'Він читав листа, наповнивши теплом своє ____.',
  },
  HOME: {
    en: 'After a long journey, they finally arrived ____.',
    ua: 'Після довгої дороги мандрівники нарешті повернулись у ____.',
  },
  TIME: {
    en: 'Good craftsmanship always takes patience and ____.',
    ua: 'Справжня майстерність потребує терпіння і часу — ____.',
  },
  KEY: {
    en: 'The falling lever unlocked the hanging brass ____.',
    ua: 'Важіль, що впав, відімкнув підвісний латунний ____.',
  },
  BOOK: {
    en: 'She opened the leather-bound ____ to chapter one.',
    ua: 'Вона розгорнула на першому розділі шкіряне видання — ____.',
  },
  // Travel
  SHIP: {
    en: 'The wooden ____ sailed calmly past the harbor.',
    ua: 'Повз гавань спокійно проплив деревʼяний ____.',
  },
  TRAIN: {
    en: 'Our morning ____ arrived on platform three.',
    ua: 'На третю платформу прибув наш ранковий ____.',
  },
  PLANE: {
    en: 'The silver ____ rose gracefully above the clouds.',
    ua: 'Сріблястий ____ плавно піднявся над хмарами.',
  },
  TICKET: {
    en: 'Please keep your boarding ____ ready at the gate.',
    ua: 'Будь ласка, тримайте напоготові свій ____.',
  },
  BRIDGE: {
    en: 'Lanterns lit the stone ____ across the river.',
    ua: 'Ліхтарі освітлювали камʼяний ____ через річку.',
  },
  PASSPORT: {
    en: 'The officer stamped her ____ at the border.',
    ua: 'На кордоні прикордонник поставив штамп у ____.',
  },
  COMPASS: {
    en: 'The hiker checked his brass ____ before turning north.',
    ua: 'Перед поворотом на північ мандрівник звірив ____.',
  },
  LUGGAGE: {
    en: 'She rolled her heavy ____ toward the departures hall.',
    ua: 'Вона покотила у зал вильоту свій важкий багаж — ____.',
  },
  HARBOR: {
    en: 'Fishing boats returned to the quiet ____ at dusk.',
    ua: 'У сутінках човни повернулися у тиху гавань — ____.',
  },
  STATION: {
    en: 'Passengers waited beneath the glass roof of the ____.',
    ua: 'Під скляним дахом пасажири чекали: це головна ____.',
  },
  JOURNEY: {
    en: 'Their autumn ____ across the Alps lasted two weeks.',
    ua: 'Два тижні тривала їхня осіння ____ крізь Альпи.',
  },
  HORIZON: {
    en: 'The orange sun dipped slowly below the ____.',
    ua: 'Сонце повільно опустилося за далекий ____.',
  },
  CONCIERGE: {
    en: 'The helpful ____ booked museum tickets for the guests.',
    ua: 'Квитки до музею для гостей замовив привітний ____.',
  },
  // IT
  CODE: {
    en: 'She pushed clean, well-tested ____ to the repository.',
    ua: 'Розробниця відправила у репозиторій чистий ____.',
  },
  BUG: {
    en: 'A quick test revealed a subtle ____ in the loop.',
    ua: 'Швидкий тест виявив у циклі підступну помилку — ____.',
  },
  SERVER: {
    en: 'The backup ____ responded in under ten milliseconds.',
    ua: 'За десять мілісекунд відповів резервний ____.',
  },
  CLOUD: {
    en: 'All notes synced securely to the ____.',
    ua: 'Усі нотатки безпечно збереглися у сервісі — ____.',
  },
  CACHE: {
    en: 'Clearing the browser ____ fixed the stale layout.',
    ua: 'Очищення памʼяті браузера виправило збій — це ____.',
  },
  SOCKET: {
    en: 'The live game updates arrived over a Web ____.',
    ua: 'Оновлення гри надходили через мережевий ____.',
  },
  QUERY: {
    en: 'An index made the database ____ ten times faster.',
    ua: 'Індекс у десять разів прискорив до бази даних ____.',
  },
  TOKEN: {
    en: 'Each request carried a signed access ____.',
    ua: 'Кожен запит містив підписаний маркер доступу — ____.',
  },
  DEPLOY: {
    en: 'They waited for green tests before the final ____.',
    ua: 'Команда дочекалася зелених тестів перед етапом ____.',
  },
  KERNEL: {
    en: 'The operating system ____ manages memory and hardware.',
    ua: 'Памʼяттю та залізом керує системне ____.',
  },
  DOCKER: {
    en: 'They packaged the app inside a lightweight ____ container.',
    ua: 'Застосунок запакували у легкий контейнер ____.',
  },
  BROWSER: {
    en: 'Open the link in any modern web ____.',
    ua: 'Відкрийте посилання у будь-якому сучасному веб-застосунку — ____.',
  },
  FIREWALL: {
    en: 'A strict ____ blocked suspicious incoming traffic.',
    ua: 'Підозрілий вхідний трафік заблокував надійний ____.',
  },
  NETWORK: {
    en: 'Sensors connected through a secure office ____.',
    ua: 'Датчики працювали через захищену офісну систему — ____.',
  },
  RUNTIME: {
    en: 'The script executes inside a sandboxed ____.',
    ua: 'Скрипт виконується в ізольованому середовищі — ____.',
  },
  // Science
  ATOM: {
    en: 'Every chemical element is built from a unique type of ____.',
    ua: 'Кожен хімічний елемент утворює неповторний ____.',
  },
  ORBIT: {
    en: 'The silver satellite entered a stable ____ around Mars.',
    ua: 'Супутник вийшов на стабільну траєкторію — ____.',
  },
  GALAXY: {
    en: 'Millions of stars swirl inside a spiral ____.',
    ua: 'Мільйони зір кружляють у спіральній системі — ____.',
  },
  PHOTON: {
    en: 'Light travels across space as a tiny ____ of energy.',
    ua: 'Світло мандрує космосом як частинка енергії — ____.',
  },
  QUANTUM: {
    en: 'The lecture introduced ____ physics with clear diagrams.',
    ua: 'Лекція пояснила закони фізики мікросвіту: рівень ____.',
  },
  ECLIPSE: {
    en: 'Crowds gathered outside to watch the solar ____.',
    ua: 'Люди вийшли надвір, щоб побачити сонячне ____.',
  },
  NEBULA: {
    en: 'Telescopes captured a glowing pink ____ deep in space.',
    ua: 'Телескопи зафіксували сяйливу рожеву хмару — ____.',
  },
  GRAVITY: {
    en: 'Earth’s ____ keeps the moon circling our sky.',
    ua: 'Місяць утримує на орбіті земна сила — ____.',
  },
  NUCLEUS: {
    en: 'Protons and neutrons form the dense atomic ____.',
    ua: 'Протони й нейтрони утворюють щільне ____.',
  },
  MOLECULE: {
    en: 'Two hydrogen atoms bind with oxygen to form a water ____.',
    ua: 'Два атоми водню й кисень утворюють воду — ____.',
  },
  SPECTRUM: {
    en: 'The glass prism split white light into a bright ____.',
    ua: 'Призма розклала білий промінь на яскравий ____.',
  },
  TURBINE: {
    en: 'Steam spun the brass ____ inside the generator hall.',
    ua: 'Пара обертала у генераторній залі пристрій — ____.',
  },
  // Business
  BUDGET: {
    en: 'The team trimmed travel costs to stay within ____.',
    ua: 'Щоб утриматись у рамках фінансів, скоротили витрати — ____.',
  },
  PROFIT: {
    en: 'Strong holiday demand boosted quarterly ____ sharply.',
    ua: 'Святковий попит різко підвищив квартальний ____.',
  },
  INVOICE: {
    en: 'Please attach the signed ____ for accounting.',
    ua: 'Для бухгалтерії додайте підписаний документ — ____.',
  },
  STARTUP: {
    en: 'The young ____ pitched its prototype to local angels.',
    ua: 'Інвесторам представив свій прототип молодий ____.',
  },
  REVENUE: {
    en: 'Annual ____ grew faster after launching the mobile app.',
    ua: 'Після релізу застосунку швидко зріс річний ____.',
  },
  EQUITY: {
    en: 'Founders shared early ____ with the core engineers.',
    ua: 'Засновники поділили з командою частку капіталу — ____.',
  },
  DIVIDEND: {
    en: 'Each shareholder received an annual ____ in April.',
    ua: 'У квітні кожен акціонер отримав виплату — ____.',
  },
  MERCHANT: {
    en: 'A careful ____ inspected the silk shipment at dawn.',
    ua: 'На світанку партію шовку оглянув досвідчений ____.',
  },
  // Food
  APPLE: {
    en: 'She sliced a crisp red ____ for the morning snack.',
    ua: 'До сніданку вона нарізала хрумке червоне ____.',
  },
  BREAD: {
    en: 'The bakery smelled of warm sourdough ____.',
    ua: 'У пекарні пахло теплим свіжим випеченим продуктом — ____.',
  },
  COFFEE: {
    en: 'He poured a cup of hot ____ before reading the paper.',
    ua: 'Перед читанням газети він налив гарячий напій — ____.',
  },
  HONEY: {
    en: 'Golden ____ drizzled slowly over the oatmeal.',
    ua: 'Повільно стікав по каші золотистий ____.',
  },
  SALMON: {
    en: 'Grilled ____ with lemon made a quick healthy dinner.',
    ua: 'Смачною вечерею став запечений з лимоном ____.',
  },
  GARLIC: {
    en: 'Roast the ____ until it turns soft and sweet.',
    ua: 'Запікайте до мʼякості духмяний ____.',
  },
  CARAMEL: {
    en: 'Warm ____ covered the baked apple tart.',
    ua: 'Яблучний тарт вкрила тепла золота ____.',
  },
  CINNAMON: {
    en: 'The winter buns smelled sweetly of ____.',
    ua: 'Зимові булочки ніжно пахли пряністю — ____.',
  },
  TRUFFLE: {
    en: 'The chef grated rare black ____ over the risotto.',
    ua: 'Над різото кухар натер рідкісний ____.',
  },
  // Nature
  EAGLE: {
    en: 'A golden ____ soared quietly above the canyon.',
    ua: 'Високо над каньйоном тихо ширяв ____.',
  },
  FOREST: {
    en: 'Sunlight filtered gently through the misty pine ____.',
    ua: 'Крізь туманний сосновий ____ пробивалося сонце.',
  },
  GLACIER: {
    en: 'The ancient ____ carved a wide blue valley.',
    ua: 'Широку блакитну долину виточив давній ____.',
  },
  CANYON: {
    en: 'Echoes traveled cleanly across the red stone ____.',
    ua: 'Червоним камінням дзвінко котилась луна — це ____.',
  },
  WILLOW: {
    en: 'A weeping ____ leaned over the calm pond.',
    ua: 'Над тихим ставом схилилася плакуча ____.',
  },
  PRAIRIE: {
    en: 'Tall golden grass rippled across the wide ____.',
    ua: 'Широкою рівниною хвилювалися трави — це ____.',
  },
  AVALANCHE: {
    en: 'Warning bells sounded before the snowy ____ rolled down.',
    ua: 'Пролунав сигнал тривоги, коли з гір зійшла ____.',
  },
  RAINBOW: {
    en: 'After the shower, a bright ____ arched over the hill.',
    ua: 'Після зливи над пагорбом засяяла ____.',
  },
  VOLCANO: {
    en: 'A thin column of smoke drifted above the dormant ____.',
    ua: 'Над верхівкою піднімався дим: там спить ____.',
  },
  // Medicine
  DOCTOR: {
    en: 'The kind ____ listened carefully before checking the chart.',
    ua: 'Уважний ____ вислухав скарги перед оглядом.',
  },
  NURSE: {
    en: 'The calm ____ prepared the bandage and warm tea.',
    ua: 'Спокійна ____ підготувала бинт і теплий чай.',
  },
  VACCINE: {
    en: 'Researchers developed a safe seasonal ____.',
    ua: 'Науковці створили безпечний засіб профілактики — ____.',
  },
  IMMUNITY: {
    en: 'Good sleep and nutrition support strong ____.',
    ua: 'Здоровий сон і харчування зміцнюють ____.',
  },
  PHARMACY: {
    en: 'We picked up the prescription at the corner ____.',
    ua: 'Ліки за рецептом ми купили на розі — там є ____.',
  },
  FRACTURE: {
    en: 'An X-ray confirmed a small wrist ____.',
    ua: 'Рентген показав невелике ушкодження кістки — ____.',
  },
  BANDAGE: {
    en: 'She wrapped the clean white ____ gently around the ankle.',
    ua: 'Навколо щиколотки акуратно наклали чистий ____.',
  },
  SCALPEL: {
    en: 'The surgeon requested a sterile ____ in the bright room.',
    ua: 'Під час операції хірург попросив стерильний ____.',
  },
  VITAMIN: {
    en: 'Fresh oranges are rich in natural ____ C.',
    ua: 'Свіжі апельсини багаті на корисний ____.',
  },
  THERAPY: {
    en: 'Daily physical ____ restored movement to his shoulder.',
    ua: 'Щоденне відновлення повернуло рухливість — це ____.',
  },
  // Art
  CANVAS: {
    en: 'The painter stretched fresh linen ____ over the frame.',
    ua: 'Художник натягнув на раму лляне ____.',
  },
  PALETTE: {
    en: 'Her wooden ____ held cobalt, ochre, and ivory paint.',
    ua: 'На деревʼяній дощечці сяяли фарби — це ____.',
  },
  PORTRAIT: {
    en: 'The gallery displayed a glowing oil ____ from 1890.',
    ua: 'У залі висів старовинний олійний ____.',
  },
  SYMPHONY: {
    en: 'The orchestra rehearsed the final movement of the ____.',
    ua: 'Оркестр репетирував фінальну частину твору — ____.',
  },
  BAROQUE: {
    en: 'Golden curves define the grand ____ ceiling.',
    ua: 'Пишними золотими візерунками славиться стиль ____.',
  },
  FRESCO: {
    en: 'Sunlight lit the restored ____ on the plaster wall.',
    ua: 'Сонце освітило давній розпис на стіні — ____.',
  },
  VIOLIN: {
    en: 'A warm ____ solo opened the evening concert.',
    ua: 'Вечірній концерт відкрило тепле соло інструмента — ____.',
  },
  GALLERY: {
    en: 'Visitors strolled quietly through the sculpture ____.',
    ua: 'Відвідувачі тихо проходили залами: це ____.',
  },
  SCULPTOR: {
    en: 'The ____ shaped pale marble into a soaring bird.',
    ua: 'З білого мармуру птаха вирізьбив ____.',
  },
  // History
  EMPIRE: {
    en: 'Trade roads linked distant cities across the vast ____.',
    ua: 'Торгові шляхи єднали міста великої держави — ____.',
  },
  CASTLE: {
    en: 'Stone towers guarded the hilltop ____ for centuries.',
    ua: 'Століттями пагорб боронив камʼяний ____.',
  },
  KNIGHT: {
    en: 'A loyal ____ carried the silver banner at dawn.',
    ua: 'Срібне знамено на світанку ніс вірний ____.',
  },
  PAPYRUS: {
    en: 'Ancient scribes wrote tax records on rolled ____.',
    ua: 'Давні писарі вели записи на сувої — ____.',
  },
  CHALICE: {
    en: 'Archaeologists uncovered a gilded ____ inside the vault.',
    ua: 'Археологи знайшли у скарбниці позолочений ____.',
  },
  SCEPTER: {
    en: 'The royal ____ rested on a velvet cushion.',
    ua: 'На оксамитовій подушці лежав символ влади — ____.',
  },
  PHARAOH: {
    en: 'Builders raised the sandstone monument for the ____.',
    ua: 'Монумент із пісковику звели для правителя — ____.',
  },
  DYNASTY: {
    en: 'One noble ____ ruled the northern valley for generations.',
    ua: 'Кілька поколінь долиною правила одна ____.',
  },
  CRUSADE: {
    en: 'Chronicles recorded the arduous medieval ____.',
    ua: 'Середньовічні хроніки описували тривалий ____.',
  },
  // Emotions
  EMPATHY: {
    en: 'True ____ helps friends feel heard without judgment.',
    ua: 'Щиро підтримати друзів допомагає ____.',
  },
  SERENITY: {
    en: 'Evening mist brought deep ____ to the garden.',
    ua: 'Вечірній туман приніс у сад глибокий ____.',
  },
  OPTIMISM: {
    en: 'Her quiet ____ lifted the whole crew during the storm.',
    ua: 'Під час бурі команду підбадьорив її ____.',
  },
  ECSTASY: {
    en: 'The crowd cheered in pure ____ after the final note.',
    ua: 'Після фінального акорду залу охопив ____.',
  },
  REMORSE: {
    en: 'He apologized sincerely, filled with genuine ____.',
    ua: 'Він щиро вибачився, бо відчував ____.',
  },
  COURAGE: {
    en: 'Speaking the truth calmly requires real ____.',
    ua: 'Щоб спокійно сказати правду, потрібна ____.',
  },
  DELIGHT: {
    en: 'The children opened the parcel with sparkling ____.',
    ua: 'Із сяйливими очима діти відчували чистий ____.',
  },
  // Sport
  MARATHON: {
    en: 'Thousands of runners lined up for the city ____.',
    ua: 'Тисячі бігунів вийшли на старт забігу — ____.',
  },
  BIATHLON: {
    en: 'Accurate shooting decides the winter ____ race.',
    ua: 'Влучна стрільба вирішує перемогу у виді спорту — ____.',
  },
  TROPHY: {
    en: 'The captain lifted the silver ____ above her head.',
    ua: 'Капітан високо підняла срібний ____.',
  },
  STADIUM: {
    en: 'Lights illuminated the packed ____ before kickoff.',
    ua: 'Перед початком матчу прожектори освітили ____.',
  },
  TEAMMATE: {
    en: 'She passed the ball smoothly to an open ____.',
    ua: 'Вона точно віддала пас гравцю своєї команди — ____.',
  },
  OARSMAN: {
    en: 'Every ____ pulled in perfect rhythm across the river.',
    ua: 'Ритмічно працював на річці кожен ____.',
  },
  REFEREE: {
    en: 'The ____ blew the whistle to begin overtime.',
    ua: 'Свистком початок овертайму оголосив ____.',
  },
  ENDURANCE: {
    en: 'Long mountain climbs test both focus and ____.',
    ua: 'Тривалі підйоми випробовують силу волі й ____.',
  },
  // Expert C2
  ABYSS: {
    en: 'The diver shone a lamp into the dark ocean ____.',
    ua: 'Водолаз посвітив ліхтарем у темну океанську безодню — ____.',
  },
  AXIOM: {
    en: 'Equality is treated as a fundamental ____ in mathematics.',
    ua: 'У математиці це вважають базовою істиною — ____.',
  },
  BASTION: {
    en: 'The stone fortress stood as a ____ against winter storms.',
    ua: 'Камʼяна фортеця стояла як неприступний ____.',
  },
  BREVITY: {
    en: 'Readers admired the clarity and ____ of her essay.',
    ua: 'Читачі високо оцінили ясність і точність: ____.',
  },
  CIPHER: {
    en: 'The spy decoded the brass ____ hidden in the book.',
    ua: 'Шпигун розкодував захований у книзі код — ____.',
  },
  ENIGMA: {
    en: 'How the ancient clock survived remains an ____.',
    ua: 'Як зберігся давній годинник — досі справжня ____.',
  },
  EPHEMERAL: {
    en: 'Morning frost on windowpanes is bright yet ____.',
    ua: 'Ранковий іній на шибках красивий, проте недовгий: ____.',
  },
  ERUDITE: {
    en: 'Her ____ commentary illuminated every page of the text.',
    ua: 'Її глибокі знання вражали на кожній сторінці: ____.',
  },
  LACONIC: {
    en: 'He gave a ____ nod and returned straight to work.',
    ua: 'Він стримано кивнув і пішов працювати — стиль «____».',
  },
  MYRIAD: {
    en: 'A ____ of stars glittered above the silent observatory.',
    ua: 'Над тихою обсерваторією сяяла безліч зір — ____.',
  },
  NADIR: {
    en: 'Confidence reached its ____ before the remarkable comeback.',
    ua: 'Перед підйомом довіра досягла найнижчої точки — ____.',
  },
  PANACEA: {
    en: 'No single policy works as a universal ____.',
    ua: 'Жодне рішення не працює як універсальний засіб — ____.',
  },
  PARADIGM: {
    en: 'The discovery sparked a bold new scientific ____.',
    ua: 'Відкриття породило нову наукову модель — ____.',
  },
  PARADOX: {
    en: 'Standing still while moving fast felt like a ____.',
    ua: 'Стояти на місці й швидко мчати — це справжній ____.',
  },
  PRISTINE: {
    en: 'Fresh snowfall kept the mountain ridge completely ____.',
    ua: 'Свіжий сніг залишив гірський хребет чистим: ____.',
  },
  SUBLIME: {
    en: 'The choir filled the cathedral with ____ harmony.',
    ua: 'Хор сповнив собор дивовижною гармонією: ____.',
  },
  SYNERGY: {
    en: 'Clear roles created genuine ____ across both teams.',
    ua: 'Чіткий розподіл ролей породив спільну силу — ____.',
  },
  TRANQUIL: {
    en: 'The lake remained ____ under the pale silver moon.',
    ua: 'Під срібним місяцем озеро було тихим: ____.',
  },
  ZENITH: {
    en: 'By midday the bright sun reached its ____.',
    ua: 'Опівдні яскраве сонце досягло вершини — ____.',
  },
  ZEPHYR: {
    en: 'A gentle ____ rustled the paper lanterns.',
    ua: 'Паперові ліхтарики зашелестіли: подув лагідний ____.',
  },
  ELOQUENT: {
    en: 'The speaker delivered an ____ address that hushed the hall.',
    ua: 'Промова вразила зал переконливістю: оратор ____.',
  },
  CHRONICLE: {
    en: 'The leather-bound ____ preserved three centuries of legends.',
    ua: 'Три століття легенд зберегла давня ____.',
  },
  CITADEL: {
    en: 'Above the foggy harbor rose the ancient ____.',
    ua: 'Над туманною гаванню височіла неприступна ____.',
  },
  CHIVALRY: {
    en: 'Old ballads celebrated honor, mercy, and ____.',
    ua: 'Давні балади оспівували честь і шляхетність — ____.',
  },
  HEGEMONY: {
    en: 'Historians debated the maritime ____ of the republic.',
    ua: 'Історики сперечалися про панування на морі — ____.',
  },
};

export interface ContextQueryOptions {
  excludeTemplateIds?: ReadonlySet<string>;
}

const VERB_TEMPLATES_EN: ContextPair[] = [
  { en: 'They chose to ____ with calm precision and skill.', ua: 'Вони вирішили діяти впевнено й майстерно: «____».' },
  { en: 'Before nightfall, the team planned to ____ carefully.', ua: 'Перед заходом сонця команда вирішила ____ уважно.' },
  { en: 'A true craftsman learns when to ____ without rushing.', ua: 'Справжній майстер знає, коли варто ____ без поспіху.' },
  { en: 'Every morning gives us another chance to ____ better.', ua: 'Кожен ранок дає нам шанс ____ ще краще.' },
  { en: 'It takes patience and steady practice to ____ well.', ua: 'Щоб добре ____, потрібні терпіння та практика.' },
  { en: 'She asked her friend to ____ before making a decision.', ua: 'Вона попросила друга ____ перед рішенням.' },
];

const ADJ_TEMPLATES_EN: ContextPair[] = [
  { en: 'Everyone remarked how genuinely ____ the moment felt.', ua: 'Усі відзначили, наскільки мить була «____».' },
  { en: 'The guide described the old hall as remarkably ____.', ua: 'Гід описав стару залу як надзвичайно «____».' },
  { en: 'Under the lantern light, the scene looked oddly ____.', ua: 'У світлі ліхтаря краєвид здавався доволі «____».' },
  { en: 'Her tone stayed unexpectedly ____ throughout the talk.', ua: 'Упродовж розмови її тон лишався напрочуд «____».' },
  { en: 'We paused to admire the ____ view from the balcony.', ua: 'Ми зупинилися помилуватися, який із балкона «____» вид.' },
  { en: 'The vintage notebook had a distinctly ____ character.', ua: 'Старий записник мав виразно «____» характер.' },
];

const PLURAL_TEMPLATES_EN: ContextPair[] = [
  { en: 'We carefully arranged the ____ across the wooden table.', ua: 'Ми охайно розклали на деревʼяному столі «____».' },
  { en: 'Several ____ waited inside the leather travel satchel.', ua: 'У шкіряній сумці вже чекали «____».' },
  { en: 'The collector sorted all the ____ by shape and age.', ua: 'Колекціонер розсортував усі «____» за формою й віком.' },
  { en: 'Bright afternoon light fell across the ____ on the shelf.', ua: 'Яскраве світло впало на «____» на полиці.' },
  { en: 'Few visitors noticed the tiny ____ near the doorway.', ua: 'Мало хто помітив біля входу «____».' },
  { en: 'She packed extra ____ right before the winter trip.', ua: 'Перед поїздкою вона спакувала додаткові «____».' },
];

const TRACK_TEMPLATES: Record<VocabTrack, ContextPair[]> = {
  A1: [
    { en: 'Look closely at the ____ in the sunlit workshop.', ua: 'Поглянь уважно: у сонячній майстерні є «____».' },
    { en: 'He placed a simple ____ beside the open notebook.', ua: 'Поруч із відкритим зошитом він поклав «____».' },
    { en: 'Every student keeps a familiar ____ close at hand.', ua: 'Кожен учень тримає під рукою «____».' },
    { en: 'My neighbor showed me a new ____ yesterday.', ua: 'Учора сусід показав мені «____».' },
    { en: 'We spotted a neat ____ on the corner shelf.', ua: 'На кутовій полиці ми побачили «____».' },
    { en: 'That small ____ makes the room feel complete.', ua: 'Ця дрібниця доповнює кімнату: «____».' },
  ],
  A2: [
    { en: 'During the afternoon walk, we noticed the ____.', ua: 'Під час денної прогулянки ми помітили «____».' },
    { en: 'Before leaving home, she checked the ____ twice.', ua: 'Перед виходом із дому вона двічі перевірила «____».' },
    { en: 'On the market table lay an old ____.', ua: 'На ярмарковому столі лежало «____».' },
    { en: 'Our cousin brought a useful ____ from the trip.', ua: 'Із поїздки родич привіз корисну річ: «____».' },
    { en: 'At the café window, someone left a ____.', ua: 'Біля вікна кавʼярні хтось залишив «____».' },
    { en: 'You can easily spot the ____ near the door.', ua: 'Біля дверей легко помітити «____».' },
  ],
  B1: [
    { en: 'In daily conversation, people often mention the ____.', ua: 'У повсякденній розмові люди часто згадують «____».' },
    { en: 'The workshop journal devoted a page to the ____.', ua: 'У журналі майстерні цілу сторінку присвятили «____».' },
    { en: 'Over time, everyone learns the value of ____.', ua: 'З часом кожен усвідомлює цінність «____».' },
    { en: 'A brief note reminded the crew about the ____.', ua: 'Коротка записка нагадала команді про «____».' },
    { en: 'Her latest project focuses directly on the ____.', ua: 'Її новий проєкт безпосередньо стосується «____».' },
    { en: 'They paused the meeting to discuss the ____.', ua: 'Зустріч призупинили, щоб обговорити «____».' },
  ],
  B2: [
    { en: 'The detailed report clearly highlighted the ____.', ua: 'У докладному звіті чітко відзначили «____».' },
    { en: 'Analysts debated the long-term impact of the ____.', ua: 'Аналітики сперечалися про наслідки «____».' },
    { en: 'Careful planning prevented any issue with the ____.', ua: 'Уважне планування усунуло проблеми з «____».' },
    { en: 'The editor asked to clarify the ____ in chapter two.', ua: 'Редактор попросив уточнити «____» у другому розділі.' },
    { en: 'Two independent studies pointed toward the ____.', ua: 'Два незалежні дослідження вказали на «____».' },
    { en: 'Their final strategy depended heavily on the ____.', ua: 'Остаточна стратегія залежала від «____».' },
  ],
  C1: [
    { en: 'The keynote essay examined the subtle role of ____.', ua: 'Головний нарис досліджував тонке значення «____».' },
    { en: 'Scholars rarely overlook the complexity of ____.', ua: 'Науковці рідко недооцінюють складність «____».' },
    { en: 'His lecture framed ____ within modern history.', ua: 'Лекція розглянула «____» у контексті сучасної історії.' },
    { en: 'Nuanced writing brings ____ sharply into focus.', ua: 'Влучний текст виразно окреслює «____».' },
    { en: 'Critics praised how honestly the book treated ____.', ua: 'Критики схвалили чесний погляд книги на «____».' },
    { en: 'A single chapter redefined the notion of ____.', ua: 'Один розділ по-новому розкрив поняття «____».' },
  ],
  XMAS: [
    { en: 'By the glowing fir tree rested a charming ____.', ua: 'Біля сяйливої ялинки лежала чудова річ — «____».' },
    { en: 'Grandmother kept a vintage ____ for winter holidays.', ua: 'Бабуся берегла старовинне «____» до зимових свят.' },
    { en: 'Before the snowstorm, everyone admired the ____.', ua: 'Перед хуртовиною всі милувалися святковим «____».' },
    { en: 'Guests smiled when they spotted the ____ near the hearth.', ua: 'Гості усміхнулися, помітивши біля каміна «____».' },
    { en: 'On December mornings, the porch shines with ____.', ua: 'Грудневим ранком на ґанку видніється «____».' },
    { en: 'She packed a tiny ____ inside the holiday parcel.', ua: 'У святковий пакунок вона поклала «____».' },
  ],
  IT: [
    { en: 'The developer carefully configured the ____ before release.', ua: 'Перед релізом розробник уважно налаштував «____».' },
    { en: 'A passing integration test verified the ____.', ua: 'Успішний тест перевірив коректність «____».' },
    { en: 'During code review, they simplified the ____.', ua: 'Під час ревʼю коду спростили «____».' },
    { en: 'Updated logs made debugging the ____ effortless.', ua: 'Оновлені логи полегшили пошук збоїв у «____».' },
    { en: 'The architect documented the ____ inside the wiki.', ua: 'Архітектор описав «____» у внутрішній базі знань.' },
    { en: 'Version two introduced a much faster ____.', ua: 'Друга версія додала значно швидший «____».' },
  ],
  TRAVEL: [
    { en: 'Every traveler remembers seeing the ____ along the route.', ua: 'Кожен мандрівник запамʼятовує на маршруті «____».' },
    { en: 'Our evening train stopped just past the ____.', ua: 'Наш вечірній поїзд зупинився одразу за «____».' },
    { en: 'The pocket map marked the ____ in gold ink.', ua: 'На кишеньковій карті золотим позначили «____».' },
    { en: 'Local guides always pause near the ____ for photos.', ua: 'Місцеві гіди завжди зупиняються біля «____».' },
    { en: 'After crossing the ridge, we finally reached the ____.', ua: 'Перейшовши перевал, ми нарешті дісталися «____».' },
    { en: 'A worn postcard featured the sunlit ____.', ua: 'На старій листівці красувалось «____».' },
  ],
  SCIENCE: [
    { en: 'In the observatory notebook, she measured the ____ carefully.', ua: 'У зошиті обсерваторії ретельно виміряли «____».' },
    { en: 'The microscope revealed the fine structure of ____.', ua: 'Мікроскоп показав тонку будову «____».' },
    { en: 'Students sketched the ____ during the physics lab.', ua: 'На лабораторній студенти замалювали «____».' },
    { en: 'New sensors tracked subtle shifts in the ____.', ua: 'Нові датчики фіксували найменші зміни «____».' },
    { en: 'The textbook diagram labeled every part of the ____.', ua: 'Схема в підручнику підписала всі деталі «____».' },
    { en: 'Clear calculations confirmed the behavior of ____.', ua: 'Точні розрахунки підтвердили поведінку «____».' },
  ],
  BUSINESS: [
    { en: 'During the briefing, the team reviewed the ____ together.', ua: 'На нараді команда разом переглянула «____».' },
    { en: 'Before signing, both partners double-checked the ____.', ua: 'Перед підписом обидві сторони перевірили «____».' },
    { en: 'Quarter four results reflected strong growth in ____.', ua: 'Підсумки кварталу показали зростання «____».' },
    { en: 'The founder outlined the ____ on a single slide.', ua: 'Засновниця коротко змалювала «____» на одному слайді.' },
    { en: 'Finance requested an updated summary of the ____.', ua: 'Фінансовий відділ запросив оновлений огляд «____».' },
    { en: 'Clear deadlines kept the ____ on schedule.', ua: 'Чіткі терміни втримали «____» у графіку.' },
  ],
  FOOD: [
    { en: 'The chef seasoned the fresh ____ right before serving.', ua: 'Просто перед подачею кухар приготував «____».' },
    { en: 'A hint of herbs lifted the flavor of the ____.', ua: 'Дрібка зелені освіжила смак «____».' },
    { en: 'The Sunday market displayed baskets full of ____.', ua: 'На недільному ринку стояли кошики з «____».' },
    { en: 'We paired the roasted ____ with crusty bread.', ua: 'Ми подали «____» разом із хрустким хлібом.' },
    { en: 'Her handwritten recipe started with quality ____.', ua: 'Її рецепт починався з якісного інгредієнта: «____».' },
    { en: 'Warm aroma from the ____ filled the dining room.', ua: 'Із кухні долинув апетитний аромат: «____».' },
  ],
  NATURE: [
    { en: 'At dawn, explorers spotted the ____ beyond the ridge.', ua: 'На світанку за хребтом дослідники помітили «____».' },
    { en: 'Gentle mist drifted slowly across the ____.', ua: 'Над «____» повільно плив легкий туман.' },
    { en: 'The ranger sketched the rare ____ beside the trail.', ua: 'Лісник замалював біля стежки «____».' },
    { en: 'After summer rain, life stirred around the ____.', ua: 'Після літнього дощу все ожило навколо «____».' },
    { en: 'Wild wind brushed softly over the quiet ____.', ua: 'Легкий вітер торкався тихого простору — «____».' },
    { en: 'Photographers camped early to capture the ____.', ua: 'Фотографи приїхали ще вдосвіта, щоб зняти «____».' },
  ],
  MEDICINE: [
    { en: 'In the clinic, the doctor explained the role of ____.', ua: 'У клініці лікар детально пояснив значення «____».' },
    { en: 'The medical chart noted steady progress with ____.', ua: 'У картці пацієнта відзначили позитивну динаміку: «____».' },
    { en: 'Routine checkups often help detect the ____ early.', ua: 'Регулярний огляд допомагає вчасно виявити «____».' },
    { en: 'The nurse carefully labeled the sterile ____.', ua: 'Медсестра охайно підписала стерильний засіб: «____».' },
    { en: 'Research journals published new guidance on ____.', ua: 'Наукові видання оприлюднили рекомендації щодо «____».' },
    { en: 'Good recovery habits work alongside proper ____.', ua: 'Здорова рутина підтримує правильний підхід: «____».' },
  ],
  ART: [
    { en: 'At the museum exhibition, visitors admired the ____.', ua: 'На музейній виставці відвідувачі милувалися «____».' },
    { en: 'Soft gallery lighting highlighted every curve of the ____.', ua: 'Мʼяке світло залу підкреслювало «____».' },
    { en: 'The curator hung a framed note beside the ____.', ua: 'Куратор розмістив опис поруч із твором — «____».' },
    { en: 'Restorers spent months cleaning the delicate ____.', ua: 'Реставратори місяцями відновлювали «____».' },
    { en: 'Art students paused to copy the ____ in charcoal.', ua: 'Студенти зупинилися, щоб змалювати «____».' },
    { en: 'The catalog devoted two color plates to the ____.', ua: 'У каталозі дві сторінки присвятили «____».' },
  ],
  HISTORY: [
    { en: 'Chroniclers recorded the story of the ancient ____.', ua: 'Літописці зберегли в хроніках оповідь про «____».' },
    { en: 'Excavations near the river uncovered an old ____.', ua: 'Розкопки біля річки відкрили давній артефакт — «____».' },
    { en: 'Letters in the archive shed light on the ____.', ua: 'Архівні листи пролили світло на «____».' },
    { en: 'Stone carvings recalled the era of the ____.', ua: 'Камʼяне різьблення нагадувало про добу «____».' },
    { en: 'The historian compared maps showing the ____.', ua: 'Історик порівняв карти, де було «____».' },
    { en: 'A quiet courtyard still preserves the ____.', ua: 'Тихий дворик і досі зберігає «____».' },
  ],
  EMOTIONS: [
    { en: 'Through every word of the letter shone genuine ____.', ua: 'У кожному рядку листа відчувалось справжнє «____».' },
    { en: 'Her quiet voice carried a sense of deep ____.', ua: 'У її спокійному голосі звучало глибоке «____».' },
    { en: 'Shared victories often bring waves of warm ____.', ua: 'Спільні перемоги дарують хвилю щирого «____».' },
    { en: 'He paused to gather composure and release the ____.', ua: 'Він зробив паузу, щоб опанувати «____».' },
    { en: 'Close friends quickly notice a flicker of ____.', ua: 'Близькі друзі одразу помічають «____».' },
    { en: 'Evening music gently softened any trace of ____.', ua: 'Вечірня музика лагідно згладжувала «____».' },
  ],
  SPORT: [
    { en: 'The crowd cheered as the arena focused on the ____.', ua: 'Уся арена вибухнула оплесками: у центрі уваги «____».' },
    { en: 'The coach praised disciplined training for the ____.', ua: 'Тренер відзначив дисципліну в підготовці до «____».' },
    { en: 'Steady breathing helped the athlete master the ____.', ua: 'Рівне дихання допомогло спортсмену опанувати «____».' },
    { en: 'Teammates huddled tightly right before the ____.', ua: 'Команда зібралася разом просто перед «____».' },
    { en: 'New stadium records celebrated an unforgettable ____.', ua: 'Нові рекорди стадіону увічнили «____».' },
    { en: 'Bright banners lined the field along the ____.', ua: 'Яскраві прапори вишикувалися вздовж «____».' },
  ],
  EXPERT: [
    { en: 'Her monograph explored the true nuance of ____.', ua: 'У монографії розкрито глибокий відтінок «____».' },
    { en: 'Only a seasoned specialist grasps the weight of ____.', ua: 'Лише досвідчений фахівець відчуває суть «____».' },
    { en: 'The symposium debated competing views on ____.', ua: 'На симпозіумі порівнювали погляди на «____».' },
    { en: 'Careful rhetoric turns ____ into a memorable argument.', ua: 'Точна риторика перетворює «____» на сильний аргумент.' },
    { en: 'Archival commentary traced the evolution of ____.', ua: 'Наукові коментарі простежили розвиток «____».' },
    { en: 'Few modern texts capture the precision of ____.', ua: 'Небагато текстів точно передають зміст «____».' },
  ],
};

function makeLangTrackPool(
  base: Record<VocabTrack, ContextPair>,
  extra: ContextPair[],
): Record<VocabTrack, ContextPair[]> {
  const out = {} as Record<VocabTrack, ContextPair[]>;
  (Object.keys(base) as VocabTrack[]).forEach((track) => {
    out[track] = [base[track], ...extra];
  });
  return out;
}

const NEUTRAL_ES: ContextPair[] = [
  { en: 'En el cuaderno anotamos el ejemplo con ____.', ua: 'У зошиті ми записали приклад зі словом «____».' },
  { en: 'El guía señaló ____ con una sonrisa tranquila.', ua: 'Гід показав на «____» зі спокійною усмішкою.' },
  { en: 'En la carta de hoy apareció ____.', ua: 'У сьогоднішньому листі трапилось «____».' },
  { en: 'Antes de seguir, conviene recordar ____.', ua: 'Перш ніж іти далі, варто згадати «____».' },
];
const NEUTRAL_IT: ContextPair[] = [
  { en: 'Sul quaderno abbiamo scritto un esempio con ____.', ua: 'У зошиті ми записали приклад із «____».' },
  { en: 'La guida ha indicato ____ lungo il percorso.', ua: 'Гід указав на «____» уздовж маршруту.' },
  { en: 'Nella lettera di ieri si parlava di ____.', ua: 'У вчорашньому листі йшлося про «____».' },
  { en: 'Prima di proseguire, ricordiamo bene ____.', ua: 'Перш ніж продовжити, пригадаймо «____».' },
];
const NEUTRAL_PL: ContextPair[] = [
  { en: 'W zeszycie zapisaliśmy krótki przykład z ____.', ua: 'У зошиті ми записали короткий приклад із «____».' },
  { en: 'Przewodnik zwrócił uwagę na ____ podczas spaceru.', ua: 'Гід звернув увагу на «____» під час прогулянки.' },
  { en: 'W dzisiejszym liście pojawiło się słowo ____.', ua: 'У сьогоднішньому листі зʼявилось слово «____».' },
  { en: 'Przed kolejnym krokiem warto przypomnieć ____.', ua: 'Перед наступним кроком варто згадати «____».' },
];
const NEUTRAL_DE: ContextPair[] = [
  { en: 'Im Notizbuch steht ein klares Beispiel mit ____.', ua: 'У записнику є чіткий приклад із «____».' },
  { en: 'Der Reiseführer zeigte unterwegs auf ____.', ua: 'Екскурсовод дорогою вказав на «____».' },
  { en: 'Im heutigen Brief las man das Wort ____.', ua: 'У сьогоднішньому листі прочитали «____».' },
  { en: 'Vor dem nächsten Schritt merken wir uns ____.', ua: 'Перед наступним кроком запамʼятаймо «____».' },
];
const NEUTRAL_FR: ContextPair[] = [
  { en: 'Dans le carnet figure un exemple avec ____.', ua: 'У записнику є приклад із «____».' },
  { en: 'Le guide a mentionné ____ en chemin.', ua: 'Гід згадав «____» дорогою.' },
  { en: 'Dans cette note, on remarque le mot ____.', ua: 'У цій нотатці помітне слово «____».' },
  { en: 'Avant dʼavancer, retenons bien ____.', ua: 'Перед тим як іти далі, запамʼятаймо «____».' },
];
const NEUTRAL_PT: ContextPair[] = [
  { en: 'No caderno apontámos um exemplo com ____.', ua: 'У зошиті ми занотували приклад із «____».' },
  { en: 'O guia destacou ____ durante o passeio.', ua: 'Гід відзначив «____» під час прогулянки.' },
  { en: 'Na nota de hoje surgiu a palavra ____.', ua: 'У сьогоднішній нотатці зʼявилось слово «____».' },
  { en: 'Antes de avançar, convém lembrar ____.', ua: 'Перш ніж рухатись далі, варто згадати «____».' },
];
const NEUTRAL_CZ: ContextPair[] = [
  { en: 'Do sešitu jsme zapsali příklad se slovem ____.', ua: 'У зошит ми записали приклад зі словом «____».' },
  { en: 'Průvodce cestou upozornil na ____.', ua: 'Гід дорогою звернув увагу на «____».' },
  { en: 'V dnešní poznámce se objevilo ____.', ua: 'У сьогоднішній нотатці зʼявилось «____».' },
  { en: 'Před dalším krokem si připomeňme ____.', ua: 'Перед наступним кроком пригадаймо «____».' },
];

const TRACK_TEMPLATES_ES = makeLangTrackPool({
  A1: { en: 'En casa usamos la palabra ____ cada día.', ua: 'Удома ми щодня вживаємо слово «____».' },
  A2: { en: 'Durante el paseo en Madrid vi ____.', ua: 'Під час прогулянки Мадридом я побачив(ла) «____».' },
  B1: { en: 'Esta experiencia nos enseñó el valor de ____.', ua: 'Цей досвід навчив нас цінувати «____».' },
  B2: { en: 'En el informe analizaron el papel de ____.', ua: 'У звіті проаналізували роль «____».' },
  C1: { en: 'Su ensayo describe con precisión ____.', ua: 'Його есей точно описує «____».' },
  XMAS: { en: 'En Nochebuena junto al árbol brillaba ____.', ua: 'У Святвечір біля ялинки виднілося «____».' },
  IT: { en: 'El equipo revisó ____ antes de publicar.', ua: 'Команда перевірила «____» перед публікацією.' },
  TRAVEL: { en: 'En nuestro viaje recordaremos siempre ____.', ua: 'У нашій подорожі ми назавжди запамʼятаємо «____».' },
  SCIENCE: { en: 'En el laboratorio estudiaron de cerca ____.', ua: 'У лабораторії уважно дослідили «____».' },
  BUSINESS: { en: 'En la reunión acordaron revisar ____.', ua: 'На зустрічі домовились переглянути «____».' },
  FOOD: { en: 'El cocinero preparó el menú con ____.', ua: 'Кухар приготував страву з «____».' },
  NATURE: { en: 'Al amanecer admiramos el paisaje de ____.', ua: 'На світанку ми милувалися краєвидом «____».' },
  MEDICINE: { en: 'El especialista explicó la función de ____.', ua: 'Фахівець пояснив роль «____».' },
  ART: { en: 'En el museo todos admiraron ____.', ua: 'У музеї всі милувалися «____».' },
  HISTORY: { en: 'Las crónicas antiguas narran la época de ____.', ua: 'Давні хроніки оповідають про «____».' },
  EMOTIONS: { en: 'En su carta se sentía mucho ____.', ua: 'У цьому листі відчувалося справжнє «____».' },
  SPORT: { en: 'Toda la grada celebró ____ en el estadio.', ua: 'Увесь стадіон святкував «____».' },
  EXPERT: { en: 'La monografía explora el matiz de ____.', ua: 'У монографії розкрито відтінок «____».' },
}, NEUTRAL_ES);

const TRACK_TEMPLATES_IT = makeLangTrackPool({
  A1: { en: 'Ogni giorno impariamo la parola ____ a casa.', ua: 'Щодня ми вивчаємо вдома слово «____».' },
  A2: { en: 'Passeggiando per Roma abbiamo trovato ____.', ua: 'Прогулюючись Римом, ми знайшли «____».' },
  B1: { en: 'Questo percorso mostra lʼimportanza di ____.', ua: 'Цей шлях показує важливість «____».' },
  B2: { en: 'Nel dibattito hanno esaminato ____.', ua: 'Під час дебатів дослідили «____».' },
  C1: { en: 'Il saggio chiarisce il concetto di ____.', ua: 'Есей розкриває поняття «____».' },
  XMAS: { en: 'A Natale vicino allʼalbero cʼera ____.', ua: 'На Різдво біля ялинки було «____».' },
  IT: { en: 'Lo sviluppatore ha configurato ____ prima del lancio.', ua: 'Розробник налаштував «____» перед релізом.' },
  TRAVEL: { en: 'Durante il viaggio abbiamo scoperto ____.', ua: 'Під час подорожі ми відкрили для себе «____».' },
  SCIENCE: { en: 'In laboratorio hanno osservato ____ con cura.', ua: 'У лабораторії уважно спостерігали за «____».' },
  BUSINESS: { en: 'In ufficio la squadra ha valutato ____.', ua: 'В офісі команда оцінила «____».' },
  FOOD: { en: 'Lo chef ha scelto ____ per la ricetta.', ua: 'Шеф обрав «____» для рецепта.' },
  NATURE: { en: 'Allʼalba abbiamo visto ____ oltre la collina.', ua: 'На світанку за пагорбом ми побачили «____».' },
  MEDICINE: { en: 'Il dottore ha descritto il ruolo di ____.', ua: 'Лікар описав значення «____».' },
  ART: { en: 'Alla mostra i visitatori ammiravano ____.', ua: 'На виставці відвідувачі милувалися «____».' },
  HISTORY: { en: 'I cronisti raccontano la storia di ____.', ua: 'Літописці розповідають історію «____».' },
  EMOTIONS: { en: 'Nelle sue parole traspariva ____.', ua: 'У цих словах відчувалося справжнє «____».' },
  SPORT: { en: 'Il pubblico ha applaudito ____ in campo.', ua: 'Глядачі аплодували «____» на полі.' },
  EXPERT: { en: 'Lo studio approfondisce il senso di ____.', ua: 'Дослідження розкриває суть «____».' },
}, NEUTRAL_IT);

const TRACK_TEMPLATES_PL = makeLangTrackPool({
  A1: { en: 'Codziennie używamy słowa ____ w domu.', ua: 'Щодня ми вживаємо слово «____» удома.' },
  A2: { en: 'Podczas spaceru po Krakowie zobaczyłem ____.', ua: 'Під час прогулянки Краковом я побачив «____».' },
  B1: { en: 'To doświadczenie uczy nas znaczenia ____.', ua: 'Цей досвід навчає нас цінності «____».' },
  B2: { en: 'W raporcie omówiono ważną rolę ____.', ua: 'У звіті розглянули важливу роль «____».' },
  C1: { en: 'Autor dokładnie opisuje pojęcie ____.', ua: 'Автор точно описує поняття «____».' },
  XMAS: { en: 'W Wigilię pod choinką leżało ____.', ua: 'У Святвечір під ялинкою лежало «____».' },
  IT: { en: 'Programista sprawdził ____ przed wydaniem.', ua: 'Програміст перевірив «____» перед релізом.' },
  TRAVEL: { en: 'W trakcie podróży zapamiętamy ____.', ua: 'Під час подорожі ми запамʼятаємо «____».' },
  SCIENCE: { en: 'W pracowni dokładnie zbadano ____.', ua: 'У лабораторії ретельно дослідили «____».' },
  BUSINESS: { en: 'Na spotkaniu zespół omówił ____.', ua: 'На нараді команда обговорила «____».' },
  FOOD: { en: 'Kucharz przygotował danie z ____.', ua: 'Кухар приготував страву з «____».' },
  NATURE: { en: 'O świcie podziwialiśmy ____ za wzgórzem.', ua: 'На світанку за пагорбом ми милувалися «____».' },
  MEDICINE: { en: 'Lekarz wyjaśnił znaczenie ____.', ua: 'Лікар пояснив значення «____».' },
  ART: { en: 'Na wystawie goście podziwiali ____.', ua: 'На виставці гості милувалися «____».' },
  HISTORY: { en: 'Dawne kroniki opisują dzieje ____.', ua: 'Давні хроніки описують історію «____».' },
  EMOTIONS: { en: 'W tym liście wyraźnie czuć ____.', ua: 'У цьому листі чітко відчувається «____».' },
  SPORT: { en: 'Kibice świętowali ____ na stadionie.', ua: 'Уболівальники святкували «____» на стадіоні.' },
  EXPERT: { en: 'Monografia bada głęboki sens ____.', ua: 'Монографія досліджує глибокий сенс «____».' },
}, NEUTRAL_PL);

const TRACK_TEMPLATES_DE = makeLangTrackPool({
  A1: { en: 'Zu Hause benutzen wir das Wort ____ jeden Tag.', ua: 'Удома ми щодня вживаємо слово «____».' },
  A2: { en: 'Beim Spaziergang durch Berlin sah ich ____.', ua: 'Під час прогулянки Берліном я побачив «____».' },
  B1: { en: 'Diese Erfahrung zeigt die Bedeutung von ____.', ua: 'Цей досвід показує важливість «____».' },
  B2: { en: 'Im Bericht wurde die Rolle von ____ geprüft.', ua: 'У звіті розглянули роль «____».' },
  C1: { en: 'Der Aufsatz beschreibt den Begriff ____ genau.', ua: 'Есей точно описує поняття «____».' },
  XMAS: { en: 'An Heiligabend neben der Tanne lag ____.', ua: 'У Святвечір біля ялинки лежало «____».' },
  IT: { en: 'Das Team prüfte ____ vor der Freigabe.', ua: 'Команда перевірила «____» перед релізом.' },
  TRAVEL: { en: 'Auf der Reise werden wir ____ nie vergessen.', ua: 'У подорожі ми назавжди запамʼятаємо «____».' },
  SCIENCE: { en: 'Im Labor wurde ____ sorgfältig untersucht.', ua: 'У лабораторії ретельно дослідили «____».' },
  BUSINESS: { en: 'In der Besprechung prüfte man ____.', ua: 'На нараді розглянули «____».' },
  FOOD: { en: 'Der Koch wählte frisches ____ für das Gericht.', ua: 'Кухар обрав свіже «____» для страви.' },
  NATURE: { en: 'Bei Sonnenaufgang sahen wir ____ im Tal.', ua: 'На світанку в долині ми побачили «____».' },
  MEDICINE: { en: 'Die Ärztin erklärte die Rolle von ____.', ua: 'Лікарка пояснила значення «____».' },
  ART: { en: 'Im Museum bewunderten alle Besucher ____.', ua: 'У музеї відвідувачі милувалися «____».' },
  HISTORY: { en: 'Alte Chroniken erzählen von ____.', ua: 'Давні хроніки оповідають про «____».' },
  EMOTIONS: { en: 'In jedem Satz des Briefes spürte man ____.', ua: 'У кожному рядку листа відчувалося «____».' },
  SPORT: { en: 'Das Stadion feierte ____ lautstark.', ua: 'Стадіон гучно святкував «____».' },
  EXPERT: { en: 'Die Studie beleuchtet die Nuance von ____.', ua: 'Дослідження розкриває відтінок «____».' },
}, NEUTRAL_DE);

const TRACK_TEMPLATES_FR = makeLangTrackPool({
  A1: { en: 'À la maison, nous utilisons le mot ____ chaque jour.', ua: 'Удома ми щодня вживаємо слово «____».' },
  A2: { en: 'En flânant à Paris, nous avons vu ____.', ua: 'Прогулюючись Парижем, ми побачили «____».' },
  B1: { en: 'Cette expérience révèle la valeur de ____.', ua: 'Цей досвід розкриває цінність «____».' },
  B2: { en: 'Le rapport analyse le rôle de ____.', ua: 'У звіті проаналізовано роль «____».' },
  C1: { en: 'Cet essai précise la notion de ____.', ua: 'Цей есей уточнює поняття «____».' },
  XMAS: { en: 'À Noël, près du sapin, on voyait ____.', ua: 'На Різдво біля ялинки виднілося «____».' },
  IT: { en: 'Lʼéquipe a vérifié ____ avant la sortie.', ua: 'Команда перевірила «____» перед релізом.' },
  TRAVEL: { en: 'Pendant ce voyage, nous retiendrons ____.', ua: 'У цій подорожі ми запамʼятаємо «____».' },
  SCIENCE: { en: 'Au laboratoire, on a mesuré ____ avec soin.', ua: 'У лабораторії уважно виміряли «____».' },
  BUSINESS: { en: 'En réunion, lʼéquipe a revu ____.', ua: 'На зустрічі команда переглянула «____».' },
  FOOD: { en: 'Le chef a préparé le plat avec ____.', ua: 'Шеф приготував страву з «____».' },
  NATURE: { en: 'À lʼaube, nous admirions ____ au loin.', ua: 'На світанку ми милувалися «____» удалині.' },
  MEDICINE: { en: 'Le médecin a expliqué le rôle de ____.', ua: 'Лікар пояснив значення «____».' },
  ART: { en: 'Au musée, les visiteurs admiraient ____.', ua: 'У музеї відвідувачі милувалися «____».' },
  HISTORY: { en: 'Les chroniques anciennes évoquent ____.', ua: 'Давні хроніки згадують про «____».' },
  EMOTIONS: { en: 'Dans sa lettre, on ressentait ____.', ua: 'У його листі відчувалося справжнє «____».' },
  SPORT: { en: 'Le stade a acclamé ____ avec ferveur.', ua: 'Стадіон палко вітав «____».' },
  EXPERT: { en: 'La monographie explore le sens de ____.', ua: 'Монографія розкриває сенс «____».' },
}, NEUTRAL_FR);

const TRACK_TEMPLATES_PT = makeLangTrackPool({
  A1: { en: 'Em casa usamos a palavra ____ todos os dias.', ua: 'Удома ми щодня вживаємо слово «____».' },
  A2: { en: 'Num passeio por Lisboa vimos ____.', ua: 'На прогулянці Лісабоном ми побачили «____».' },
  B1: { en: 'Esta vivência mostra o valor de ____.', ua: 'Цей досвід показує цінність «____».' },
  B2: { en: 'No relatório analisaram o papel de ____.', ua: 'У звіті проаналізували роль «____».' },
  C1: { en: 'O ensaio descreve com rigor ____.', ua: 'Есей точно описує поняття «____».' },
  XMAS: { en: 'No Natal, junto à árvore, havia ____.', ua: 'На Різдво біля ялинки стояло «____».' },
  IT: { en: 'A equipa testou ____ antes de lançar.', ua: 'Команда перевірила «____» перед релізом.' },
  TRAVEL: { en: 'Na viagem vamos recordar sempre ____.', ua: 'У подорожі ми назавжди запамʼятаємо «____».' },
  SCIENCE: { en: 'No laboratório observaram ____ com atenção.', ua: 'У лабораторії уважно дослідили «____».' },
  BUSINESS: { en: 'Na reunião a equipa reviu ____.', ua: 'На зустрічі команда переглянула «____».' },
  FOOD: { en: 'O cozinheiro usou ____ nesta receita.', ua: 'Кухар використав «____» у цьому рецепті.' },
  NATURE: { en: 'Ao amanhecer admirámos ____ no horizonte.', ua: 'На світанку ми милувалися «____» на горизонті.' },
  MEDICINE: { en: 'O médico explicou a função de ____.', ua: 'Лікар пояснив функцію «____».' },
  ART: { en: 'No museu todos admiraram ____.', ua: 'У музеї всі милувалися «____».' },
  HISTORY: { en: 'As crónicas antigas contam sobre ____.', ua: 'Давні хроніки розповідають про «____».' },
  EMOTIONS: { en: 'Na carta sentia-se grande ____.', ua: 'У листі відчувалося справжнє «____».' },
  SPORT: { en: 'O estádio celebrou ____ com alegria.', ua: 'Стадіон радісно святкував «____».' },
  EXPERT: { en: 'A obra aprofunda o sentido de ____.', ua: 'Праця розкриває глибину «____».' },
}, NEUTRAL_PT);

const TRACK_TEMPLATES_CZ = makeLangTrackPool({
  A1: { en: 'Doma používáme slovo ____ každý den.', ua: 'Удома ми щодня вживаємо слово «____».' },
  A2: { en: 'Při procházce Prahou jsem viděl ____.', ua: 'Під час прогулянки Прагою я побачив «____».' },
  B1: { en: 'Tato zkušenost ukazuje hodnotu ____.', ua: 'Цей досвід показує цінність «____».' },
  B2: { en: 'Ve zprávě rozebrali roli ____.', ua: 'У звіті розібрали роль «____».' },
  C1: { en: 'Esej přesně popisuje pojem ____.', ua: 'Есей точно описує поняття «____».' },
  XMAS: { en: 'O Vánocích pod stromečkem čekalo ____.', ua: 'На Різдво під ялинкою чекало «____».' },
  IT: { en: 'Tým prověřil ____ před vydáním.', ua: 'Команда перевірила «____» перед релізом.' },
  TRAVEL: { en: 'Na cestě si navždy zapamatujeme ____.', ua: 'У подорожі ми назавжди запамʼятаємо «____».' },
  SCIENCE: { en: 'V laboratoři pečlivě zkoumali ____.', ua: 'У лабораторії ретельно дослідили «____».' },
  BUSINESS: { en: 'Na poradě tým probral ____.', ua: 'На нараді команда обговорила «____».' },
  FOOD: { en: 'Kuchař připravil pokrm s ____.', ua: 'Кухар приготував страву з «____».' },
  NATURE: { en: 'Za úsvitu jsme obdivovali ____ za kopcem.', ua: 'На світанку за пагорбом ми милувалися «____».' },
  MEDICINE: { en: 'Lékař vysvětlil význam ____.', ua: 'Лікар пояснив значення «____».' },
  ART: { en: 'Na výstavě hosté obdivovali ____.', ua: 'На виставці гості милувалися «____».' },
  HISTORY: { en: 'Staré kroniky vyprávějí o ____.', ua: 'Старі хроніки розповідають про «____».' },
  EMOTIONS: { en: 'V dopise bylo jasně cítit ____.', ua: 'У листі виразно відчувалося «____».' },
  SPORT: { en: 'Diváci oslavovali ____ na stadionu.', ua: 'Глядачі святкували «____» на стадіоні.' },
  EXPERT: { en: 'Studie zkoumá hluboký význam ____.', ua: 'Дослідження вивчає глибокий сенс «____».' },
}, NEUTRAL_CZ);

const OVERRIDES_MULTILANG: Record<string, ContextPair> = {
  'es:SOL': { en: 'El ____ brilla sobre la plaza mayor.', ua: '«____» сяє над головною площею.' },
  'es:LUNA': { en: 'La ____ ilumina el camino en la noche.', ua: '«____» освітлює шлях уночі.' },
  'es:LLAVE': { en: 'Sin la ____ no podemos abrir la puerta.', ua: 'Без «____» ми не зможемо відчинити двері.' },
  'es:NIÑO': { en: 'El ____ lee un cuento muy interesante.', ua: '«____» читає дуже цікаву казку.' },
  'es:MANZANA': { en: 'Cada mañana como una ____ roja y fresca.', ua: 'Щоранку я їм свіже червоне «____».' },
  'es:CORAZÓN': { en: 'Su ____ late rápido por la alegría.', ua: 'Його «____» бʼється швидко від радості.' },
  'it:SOLE': { en: 'Il ____ scalda i tetti di Roma.', ua: '«____» зігріває дахи Рима.' },
  'it:CHIAVE': { en: 'Ho trovato la ____ sul tavolo.', ua: 'Я знайшов «____» на столі.' },
  'it:CAFFÈ': { en: 'Al mattino bevo un ____ caldo.', ua: 'Уранці я пʼю гарячу «____».' },
  'it:CITTÀ': { en: 'Questa ____ antica ha tanti musei.', ua: 'Це давнє «____» має багато музеїв.' },
  'it:LIBRO': { en: 'Apro il ____ alla prima pagina.', ua: 'Я відкриваю «____» на першій сторінці.' },
  'pl:DOM': { en: 'Nasz ____ stoi blisko lasu i rzeki.', ua: 'Наш «____» стоїть біля лісу та річки.' },
  'pl:KLUCZ': { en: 'Ten złoty ____ otwiera stary zamek.', ua: 'Цей золотий «____» відчиняє старий замок.' },
  'pl:KSIĄŻKA': { en: 'Ta ____ uczy wielu nowych słów.', ua: 'Ця «____» навчає багатьох нових слів.' },
  'pl:SŁOŃCE': { en: 'Wiosenne ____ ogrzewa cały ogród.', ua: 'Весняне «____» зігріває весь сад.' },
  'pl:CHLEB': { en: 'Świeży ____ pachnie w całej kuchni.', ua: 'Свіжий «____» пахне на всю кухню.' },
  'de:HAUS': { en: 'Unser ____ steht neben einem alten Park.', ua: 'Наш «____» стоїть біля старого парку.' },
  'de:SCHLÜSSEL': { en: 'Der goldene ____ öffnet das alte Tor.', ua: 'Золотий «____» відчиняє стару браму.' },
  'de:BUCH': { en: 'Dieses ____ enthält viele neue Wörter.', ua: 'Ця «____» містить багато нових слів.' },
  'fr:SOLEIL': { en: 'Le ____ brille au-dessus de la Seine.', ua: '«____» сяє над Сеною.' },
  'fr:LIVRE': { en: 'Jʼouvre ce ____ à la première page.', ua: 'Я відкриваю цю «____» на першій сторінці.' },
  'fr:CLÉ': { en: 'Sans la ____, la porte reste fermée.', ua: 'Без «____» двері залишаються зачиненими.' },
  'pt:SOL': { en: 'O ____ aquece as ruas de Lisboa.', ua: '«____» зігріває вулиці Лісабона.' },
  'pt:CHAVE': { en: 'Esta ____ abre o portão antigo.', ua: 'Цей «____» відчиняє стару браму.' },
  'pt:LIVRO': { en: 'Este ____ ensina muitas palavras novas.', ua: 'Ця «____» навчає багатьох нових слів.' },
  'cz:DŮM': { en: 'Náš ____ stojí blízko řeky a lesa.', ua: 'Наш «____» стоїть біля річки та лісу.' },
  'cz:KLÍČ': { en: 'Zlatý ____ otevírá starou bránu.', ua: 'Золотий «____» відчиняє стару браму.' },
  'cz:KNIHA': { en: 'Tato ____ učí mnoho nových slov.', ua: 'Ця «____» навчає багатьох нових слів.' },
};

const TRACK_TEMPLATES_BY_LANG = {
  es: TRACK_TEMPLATES_ES,
  it: TRACK_TEMPLATES_IT,
  pl: TRACK_TEMPLATES_PL,
  de: TRACK_TEMPLATES_DE,
  fr: TRACK_TEMPLATES_FR,
  pt: TRACK_TEMPLATES_PT,
  cz: TRACK_TEMPLATES_CZ,
} as const;

const NEUTRAL_POOL_BY_LANG = {
  en: [
    { en: 'A careful eye always spots the ____ right away.', ua: 'Уважний погляд одразу помічає «____».' },
    { en: 'Someone sketched the ____ in the margin of the map.', ua: 'На березі карти хтось замалював «____».' },
    { en: 'That quiet detail reminded us of the ____.', ua: 'Ця тиха деталь нагадала нам про «____».' },
    { en: 'We kept a short note describing the ____.', ua: 'Ми залишили коротку нотатку про «____».' },
  ],
  es: NEUTRAL_ES,
  it: NEUTRAL_IT,
  pl: NEUTRAL_PL,
  de: NEUTRAL_DE,
  fr: NEUTRAL_FR,
  pt: NEUTRAL_PT,
  cz: NEUTRAL_CZ,
} as const;

function hashWordKey(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function detectWordCategory(word: VocabWord): 'verb' | 'adj' | 'plural' | 'noun' {
  if (word.pos === 'v') return 'verb';
  if (word.pos === 'adj') return 'adj';
  if (word.pos === 'n_pl') return 'plural';
  if (word.pos === 'n') return 'noun';

  const w = word.en.toUpperCase();
  const lang = word.lang ?? 'en';
  const firstUa = word.ua.split(/[,/]/)[0]?.trim().toLowerCase() ?? '';

  if (lang === 'en') {
    if (VERBS.has(w)) return 'verb';
    if (ADJS.has(w)) return 'adj';
  }
  if (!word.article) {
    if (/(ти|тися|тись)$/.test(firstUa) && firstUa.length > 3) return 'verb';
    if (/(ий|ій)$/.test(firstUa) && firstUa.length > 3) return 'adj';
  }
  if (lang === 'en' && w.endsWith('S') && !/(SS|US|IS|OUS)$/.test(w) && /[иії]$/.test(firstUa)) {
    return 'plural';
  }
  return 'noun';
}

export function hasCuratedContext(word: VocabWord): boolean {
  const w = word.en.toUpperCase();
  const lang = word.lang ?? 'en';
  return lang === 'en' ? Boolean(OVERRIDES[w]) : Boolean(OVERRIDES_MULTILANG[`${lang}:${w}`]);
}

export function fillContextPair(pair: ContextPair, word: VocabWord): ContextPair {
  return {
    ...pair,
    en: pair.en.replace('____', word.en.toUpperCase()),
    ua: pair.ua.replace('____', word.ua),
  };
}

export function getWordContextPair(
  word: VocabWord,
  masked: boolean,
  opts?: ContextQueryOptions,
): ContextPair {
  const w = word.en.toUpperCase();
  const lang = word.lang ?? 'en';
  const curated = lang === 'en' ? OVERRIDES[w] : OVERRIDES_MULTILANG[`${lang}:${w}`];

  let picked: ContextPair;
  if (curated) {
    picked = {
      en: curated.en,
      ua: curated.ua,
      templateId: `curated:${lang}:${w}`,
      isCurated: true,
    };
  } else {
    const candidates: Array<{ pair: ContextPair; id: string }> = [];
    if (lang === 'en') {
      const cat = detectWordCategory(word);
      const trackList = TRACK_TEMPLATES[word.track] ?? TRACK_TEMPLATES.A1;
      if (cat === 'verb') {
        VERB_TEMPLATES_EN.forEach((p, i) => candidates.push({ pair: p, id: `en:v:${i}` }));
      } else if (cat === 'adj') {
        ADJ_TEMPLATES_EN.forEach((p, i) => candidates.push({ pair: p, id: `en:adj:${i}` }));
      } else if (cat === 'plural') {
        PLURAL_TEMPLATES_EN.forEach((p, i) => candidates.push({ pair: p, id: `en:pl:${i}` }));
        trackList.forEach((p, i) => candidates.push({ pair: p, id: `en:${word.track}:${i}` }));
      } else {
        trackList.forEach((p, i) => candidates.push({ pair: p, id: `en:${word.track}:${i}` }));
      }
      NEUTRAL_POOL_BY_LANG.en.forEach((p, i) => candidates.push({ pair: p, id: `en:n:${i}` }));
    } else {
      const map = TRACK_TEMPLATES_BY_LANG[lang] ?? TRACK_TEMPLATES_ES;
      const trackList = map[word.track] ?? map.A1;
      trackList.forEach((p, i) => candidates.push({ pair: p, id: `${lang}:${word.track}:${i}` }));
      // Add cross-track neutral items so long sessions never collide
      const altTrack: VocabTrack = word.track === 'B1' ? 'A2' : 'B1';
      (map[altTrack] ?? []).slice(0, 2).forEach((p, i) => candidates.push({ pair: p, id: `${lang}:${altTrack}:x${i}` }));
    }

    const startIdx = hashWordKey(`${lang}:${word.track}:${w}`) % candidates.length;
    const excluded = opts?.excludeTemplateIds;
    let chosen = candidates[startIdx];
    if (excluded && excluded.size > 0) {
      for (let off = 0; off < candidates.length; off++) {
        const cand = candidates[(startIdx + off) % candidates.length];
        if (!excluded.has(cand.id)) {
          chosen = cand;
          break;
        }
      }
    }
    picked = {
      en: chosen.pair.en,
      ua: chosen.pair.ua,
      templateId: chosen.id,
      isCurated: false,
    };
  }

  return masked ? picked : fillContextPair(picked, word);
}

export function getWordContextSentence(
  word: VocabWord,
  masked: boolean,
  opts?: ContextQueryOptions,
): string {
  return getWordContextPair(word, masked, opts).en;
}
