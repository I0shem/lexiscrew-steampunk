import type { VocabTrack } from '../types';

// Compact format: TERM=Український переклад[=article] separated by ';'
// German uses SS instead of ß because JS toUpperCase() maps ß -> SS.
export const DE_EXPANSION_COMPACT: Record<VocabTrack, string> = {
  A1: [
    'VATER=Батько=der;MUTTER=Мати=die;SOHN=Син=der;TOCHTER=Донька=die;BRUDER=Брат=der;ONKEL=Дядько=der;TANTE=Тітка=die;OPA=Дідусь=der;OMA=Бабуся=die;BABY=Малюк=das',
    'JUNGE=Хлопчик=der;MÄDCHEN=Дівчинка=das;NAME=Імʼя=der;MANN=Чоловік=der;FRAU=Жінка=die;LEUTE=Люди=die;ZAHL=Число=die;SCHWARZ=Чорний;WEISS=Білий;BLAU=Синій',
    'ROT=Червоний;GELB=Жовтий;GRÜN=Зелений;GRAU=Сірий;BRAUN=Коричневий;GROSS=Великий;KLEIN=Малий;LANG=Довгий;KURZ=Короткий;SCHWESTER=Сестра=die',
    'NEU=Новий;ALT=Старий;GUT=Добрий;HELL=Світлий;DUNKEL=Темний;KALT=Холодний;WARM=Теплий;BETT=Ліжко=das;BAD=Ванна=das;DACH=Дах=das',
    'WAND=Стіна=die;BODEN=Підлога=der;GLAS=Склянка=das;TASSE=Чашка=die;STIFT=Ручка=der;PAPIER=Папір=das;BRIEF=Лист=der;KISTE=Коробка=die;SCHRANK=Шафа=der;LAMPE=Лампа=die',
  ].join(';'),
  A2: [
    'VIERTEL=Район=das;PARK=Парк=der;APOTHEKE=Аптека=die;POST=Пошта=die;KIRCHE=Церква=die;ECKE=Кут=die;SOMMER=Літо=der;HERBST=Осінь=der;FRÜHLING=Весна=der;MONTAG=Понеділок=der',
    'DIENSTAG=Вівторок=der;FREITAG=Пʼятниця=der;SONNTAG=Неділя=der;MONAT=Місяць=der;MINUTE=Хвилина=die;SEKUNDE=Секунда=die;STUNDE=Година=die;IMMER=Завжди;NIE=Ніколи;BALD=Скоро',
    'MANTEL=Пальто=der;ROCK=Спідниця=der;JACKE=Куртка=die;HOSE=Штани=die;GÜRTEL=Ремінь=der;TASCHE=Сумка=die;SOCKEN=Шкарпетки=die;MIETE=Оренда=die;NACHBAR=Сусід=der;STURM=Шторм=der',
    'DONNER=Грім=der;KLIMA=Клімат=das;PAKET=Пакунок=das;MÜNZE=Монета=die;DATUM=Дата=das;MITTWOCH=Середа=der;SAMSTAG=Субота=der;OFT=Часто;SELTEN=Рідко;GERN=Охоче',
    'STRICK=Мотузка=der;SEIFE=Мило=die;KAMM=Гребінець=der;TELLER=Тарілка=der;LÖFFEL=Ложка=der;GABEL=Виделка=die;MESSER=Ніж=das;TOPF=Каструля=der;PFANNE=Сковорідка=die;KELLER=Підвал=der',
  ].join(';'),
  B1: [
    'LERNEN=Вчити;LEHREN=Навчати;FINDEN=Знаходити;SUCHEN=Шукати;WARTEN=Чекати;GLAUBEN=Вірити;HOFFEN=Сподіватися;MEINEN=Вважати;BLEIBEN=Залишатися;HELFEN=Допомагати',
    'GEBEN=Давати;NEHMEN=Брати;SENDEN=Надсилати;ÖFFNEN=Відкривати;PLANEN=Планувати;PRÜFEN=Перевіряти;SICHERN=Захищати;TEILEN=Ділитися;MELDEN=Повідомляти;BEISPIEL=Приклад=das',
    'DETAIL=Деталь=das;THEMA=Тема=das;ZWEIFEL=Сумнів=der;LAGE=Ситуація=die;MOMENT=Момент=der;ZUKUNFT=Майбутнє=die;ZWECK=Мета=der;PFLICHT=Обовʼязок=die;RECHT=Право=das;WAHRHEIT=Правда=die',
    'LÜGE=Брехня=die;MEINUNG=Думка=die;DIALOG=Діалог=der;GRUPPE=Група=die;MITTEL=Засіб=das;WACHSTUM=Зростання=das;SCHUTZ=Захист=der;NUTZEN=Користь=der;STIMMUNG=Настрій=die;ERFAHRUNG=Досвід=die',
    'VERSUCH=Спроба=der;GEWOHNHEIT=Звичка=die;ZUKUNFT=Майбутнє=die;BERICHT=Звіт=der;GEGEND=Місцевість=die;BEDARF=Потреба=der;VERGANGEN=Минулий;KÖNNEN=Вміти;WOLLEN=Хотіти;BLEISTIFT=Олівець=der',
  ].join(';'),
  B2: [
    'ANALYSE=Аналіз=die;BILANZ=Баланс=die;BUDGET=Бюджет=das;CHARME=Шарм=der;FAKTOR=Фактор=der;FORMAT=Формат=das;GEWICHT=Вага=das;GRAFIK=Графік=die;KONZEPT=Концепція=die;KRITIK=Критика=die',
    'LEITUNG=Керівництво=die;MANGEL=Нестача=der;MODELL=Модель=das;NORM=Норма=die;OPTION=Опція=die;PHASE=Фаза=die;POLITIK=Політика=die;PRAXIS=Практика=die;PRINZIP=Принцип=das;PROZESS=Процес=der',
    'QUALITÄT=Якість=die;RATE=Ставка=die;REFORM=Реформа=die;REGION=Регіон=der;RESERVE=Резерв=die;RISIKO=Ризик=das;ROLLE=Роль=die;SEKTOR=Сектор=der;SERIE=Серія=die;STANDARD=Стандарт=der',
    'STATUS=Статус=der;SUMME=Сума=die;TAKTIK=Тактика=die;TENDENZ=Тенденція=die;TREND=Тренд=der;URSACHE=Причина=die;VERLUST=Збиток=der;STRATEGIE=Стратегія=die;FOLGE=Наслідок=die;MERKMAL=Ознака=das',
    'BEITRAG=Внесок=der;AUFBAU=Будова=der;WIRKUNG=Дія=die;ANSPRUCH=Вимога=der;ABLAUF=Перебіг=der;ZUSTAND=Становище=der;AUSMASS=Масштаб=das;SICHT=Погляд=die;GRÖSSE=Величина=die;WANDEL=Зміна=der',
  ].join(';'),
  C1: [
    'AKZENT=Акцент=der;ANALOGIE=Аналогія=die;ASPEKT=Аспект=der;AUTONOMIE=Автономія=die;AXIOM=Аксіома=das;DEKRET=Декрет=das;DOKTRIN=Доктрина=die;EFFEKT=Ефект=der;ELEMENT=Елемент=das;EMPATHIE=Емпатія=die',
    'EPOCHAL=Епохальний;ESSENZ=Сутність=die;FAKULTÄT=Факультет=die;HARMONIE=Гармонія=die;HIERARCHIE=Ієрархія=die;HYPOTHESE=Гіпотеза=die;IMPULS=Імпульс=der;INTEGRITÄT=Цілісність=die;INTUITION=Інтуїція=die;IRONIE=Іронія=die',
    'KOHÄRENZ=Звʼязність=die;KONTEXT=Контекст=der;KRITERIUM=Критерій=das;LOGIK=Логіка=die;MAXIME=Максима=die;METAPHER=Метафора=die;OBJEKTIV=Обʼєктивний;OPTIK=Оптика=die;PARADIGMA=Парадигма=das;POETIK=Поетика=die',
    'POTENZ=Потенціал=die;PRÄZISE=Точний;QUOTUM=Квота=das;RADIKAL=Радикальний;RESONANZ=Резонанс=der;RHETORIK=Риторика=die;SCHABLONE=Шаблон=die;SPEKTRUM=Спектр=das;SYMBOLIK=Символіка=die;DISKURS=Дискурс=der',
    'TENDENZIÖS=Упереджений;SUBTIL=Витончений;LUCIDITÄT=Ясність=die;PRÄGNANT=Влучний;STIMMEN=Збігатися;KONSTRUKT=Конструкт=das;SYNTAX=Синтаксис=der;PRÄAMBEL=Преамбула=die;KLARTEXT=Відвертість=der;REFLEXION=Рефлексія=die',
  ].join(';'),
  XMAS: [
    'ADVENT=Адвент=der;BESCHERUNG=Роздача дарів=die;DEKOR=Декор=der;FLOCKE=Сніжинка=die;GARBE=Сніп=die;GANS=Гуска=die;GEBÄCK=Випічка=das;GIRLANDE=Гірлянда=die;GLÜHWEIN=Глінтвейн=der;GRUSS=Вітання=der',
    'HOLZ=Дерево=das;IGEL=Їжачок=der;JUBEL=Радість=der;KAKAO=Какао=der;KÄLTE=Холод=die;KETTE=Ланцюжок=die;KLANG=Звучання=der;KRIPPENSPIEL=Вертеп=das;KUGEL=Кулька=die;LAMETTA=Мішура=das',
    'LATERNE=Ліхтар=die;LEBKUCHEN=Пряник=der;LICHTER=Вогники=die;MANDEL=Мигдаль=die;NELKE=Гвоздика=die;NIKOLAUS=Миколай=der;NUSSKNACKER=Лускунчик=der;PFEFFER=Перець=der;PUNSCH=Пунш=der;PYRAMIDE=Піраміда=die',
    'RAUCH=Дим=der;SACK=Мішок=der;SCHLEIFE=Бант=die;STOLLEN=Штоллен=der;TANNEN=Ялиновий;HEILIG=Святий;WUNSCH=Бажання=der;ZUCKERGUSS=Глазур=der;BRATEN=Печеня=der;DEZEMBER=Грудень=der',
  ].join(';'),
  IT: [
    'ADRESSE=Адреса=die;ALGORITHMUS=Алгоритм=der;ARCHIV=Архів=das;BACKUP=Резерв=das;BANNER=Банер=der;BINÄR=Двійковий;BLOCK=Блок=der;BROWSER=Браузер=der;BYTE=Байт=der;CACHE=Кеш=der',
    'CHAT=Чат=der;CLIENT=Клієнт=der;CLUSTER=Кластер=der;CONSOLE=Консоль=die;COOKIE=Кукі=das;DESIGN=Дизайн=der;DOMAIN=Домен=der;LAUFWERK=Диск=das;EDITOR=Редактор=der;EMAIL=Пошта=die',
    'CHIFFRE=Шифр=die;FRAME=Фрейм=der;SCHNITTSTELLE=Інтерфейс=die;HASH=Хеш=der;INDEX=Індекс=der;EINGABE=Ввід=die;KERNEL=Ядро=das;LABEL=Мітка=das;LOGIN=Вхід=der;MARKER=Маркер=der',
    'MATRIX=Матриця=die;MENÜ=Меню=das;PIXEL=Піксель=der;PLUGIN=Плагін=der;PORTAL=Портал=das;PROXY=Проксі=der;ROUTER=Роутер=der;SKRIPT=Скрипт=das;AUSGABE=Вивід=die;NETZWERK=Мережа=das',
  ].join(';'),
  TRAVEL: [
    'ABFAHRT=Відправлення=die;ANKUNFT=Прибуття=die;ATLAS=Атлас=der;AUTOBAHN=Автобан=die;BADEORT=Курорт=der;BAHNSTEIG=Перон=der;BALKON=Балкон=der;BOOT=Човен=das;BUS=Автобус=der;CAMPING=Кемпінг=das',
    'DAMPFER=Пароплав=der;DEPOT=Депо=das;DOM=Собор=der;ETAPPE=Етап=die;FÄHRE=Пором=die;FERIEN=Канікули=die;FJORD=Фіорд=der;GASSE=Провулок=die;GLETSCHER=Льодовик=der;GONDEL=Гондола=die',
    'HOSTEL=Хостел=der;KABINE=Каюта=die;KAI=Набережна=der;KANAL=Канал=der;KILOMETER=Кілометр=der;KLOSTER=Монастир=das;KÜSTE=Узбережжя=die;LAGUNE=Лагуна=die;LANDUNG=Посадка=die;LEUCHTTURM=Маяк=der',
    'LOUNGE=Лаунж=die;MAUT=Мито=die;MOTEL=Мотель=der;OASE=Оаза=die;PENSION=Пансіон=die;PICKNICK=Пікнік=das;SEILBAHN=Канатка=die;SHUTTLE=Шаттл=der;VISUM=Віза=das;WELTREISE=Кругосвітня=die',
  ].join(';'),
  SCIENCE: [
    'SÄURE=Кислота=die;ÄTHER=Ефір=der;ALGEBRA=Алгебра=die;ANODE=Анод=die;ACHSE=Вісь=die;BASIS=Основа=die;KOHLENSTOFF=Вуглець=der;KATALYSATOR=Каталізатор=der;CHROM=Хром=der;KÖRPER=Тіло=der',
    'KOSMOS=Космос=der;DÄMPFUNG=Згасання=die;DICHTE=Густина=die;DIPOL=Диполь=der;ELEKTRON=Електрон=das;ENZYM=Фермент=das;FLUOR=Фтор=der;FOKUS=Фокус=der;FUSION=Синтез=die;GENOM=Геном=das',
    'GLOBUS=Глобус=der;SCHWERKRAFT=Гравітація=die;HELIUM=Гелій=das;ION=Іон=das;ISOTOP=Ізотоп=das;KATHODE=Катод=die;KOBALT=Кобальт=das;KONTUR=Контур=die;KRISTALL=Кристал=der;KUPFER=Мідь=das',
    'LEGIERUNG=Сплав=die;LIPID=Ліпід=das;MASSE=Маса=die;METALL=Метал=das;MINERAL=Мінерал=das;MOLEKÜL=Молекула=das;NEUTRON=Нейтрон=das;NICKEL=Нікель=das;OXID=Оксид=das;PROTON=Протон=das',
  ].join(';'),
  BUSINESS: [
    'ABSCHLAG=Знижка=der;AGENTUR=Агенція=die;AKTIE=Акція=die;ANTEIL=Частка=der;AUDIT=Аудит=das;BONUS=Бонус=der;BRANCHE=Галузь=die;BROKER=Брокер=der;COUPON=Купон=der;KREDIT=Кредит=der',
    'DEFIZIT=Дефіцит=das;DEVISE=Валюта=die;DIVIDENDE=Дивіденд=die;EXPORT=Експорт=der;FILIALE=Філія=die;FINANZ=Фінанси=die;FOND=Фонд=der;GARANTIE=Гарантія=die;GEBÜHR=Збір=die;GEHALT=Оклад=das',
    'GRÜNDER=Засновник=der;HONORAR=Гонорар=das;IMPORT=Імпорт=der;BELEG=Квитанція=der;KARTELL=Картель=das;KASSE=Каса=die;KAUTION=Застава=die;KONZERN=Концерн=der;LEASING=Лізинг=das;MÄRKTE=Ринки=die',
    'MARGE=Маржа=die;NETTO=Нетто=das;PATENT=Патент=das;PROFIT=Прибуток=der;QUITTUNG=Чек=die;BRUTTO=Брутто=das;RENTE=Пенсія=die;RENDITE=Дохідність=die;AKTIEN=Акції=die;VORSTAND=Правління=der',
  ].join(';'),
  FOOD: [
    'ANANAS=Ананас=die;APRIKOSE=Абрикос=die;BASILIKUM=Базилік=das;BOHNE=Квасоля=die;BREZEL=Брецель=die;BRÖTCHEN=Булочка=das;MÜSLI=Мюслі=das;CURRY=Каррі=das;DATTEL=Фінік=die;DILL=Кріп=der',
    'ERDBEERE=Полуниця=die;ESSIG=Оцет=der;FEIGE=Інжир=die;FORELLE=Форель=die;GARNELE=Креветка=die;GUGELHUPF=Кекс=der;GRAUPEN=Крупа=die;GRILL=Гриль=der;HAFER=Овес=der;HEFE=Дріжджі=die',
    'HIMBEERE=Малина=die;INGWER=Імбир=der;JOGHURT=Йогурт=der;KAROTTE=Морква=die;KARTOFFEL=Картопля=die;KEBAB=Кебаб=der;KNOBLAUCH=Часник=der;KOKOS=Кокос=die;KRABBE=Краб=die;KÜMMEL=Кмин=der',
    'LACHS=Лосось=der;LAUCH=Цибуля-порей=der;LINSE=Сочевиця=die;MANGO=Манго=die;MELONE=Диня=die;MINZE=Мʼята=die;MUFFIN=Мафін=der;OLIVE=Оливка=die;ORANGE=Апельсин=die;SPINAT=Шпинат=der',
  ].join(';'),
  NATURE: [
    'AHORN=Клен=der;ALGE=Водорість=die;BACH=Струмок=der;BAMBUS=Бамбук=der;BIBER=Бобер=der;BIRKE=Береза=die;BLÜTE=Цвіт=die;BODEN=Ґрунт=der;BUCHE=Бук=die;BUSCH=Кущ=der',
    'DACHS=Борсук=der;DELFIN=Дельфін=der;DÜNE=Дюна=die;EICHEL=Жолудь=die;ELSTER=Сорока=die;ENTE=Качка=die;ESCHE=Ясен=der;FALKE=Сокіл=der;FARN=Папороть=der;FELSEN=Скеля=der',
    'FICHTE=Ялина=die;FINK=Зяблик=der;FROSCH=Жаба=der;GEIER=Гриф=der;GRAS=Трава=das;HABICHT=Яструб=der;HASE=Заєць=der;HEIDE=Верес=die;HORNISSE=Шершень=die;HUMUS=Гумус=der',
    'KAKTUS=Кактус=der;KIEFER=Сосна=die;KNOSPE=Брунька=die;KOALA=Коала=der;KORALLE=Корал=die;KRÄHE=Ворона=die;KROKUS=Крокус=der;LÄRCHE=Модрина=die;MOOS=Мох=das;OTTER=Видра=der',
  ].join(';'),
  MEDICINE: [
    'ABZESS=Абсцес=der;ADER=Вена=die;ALLERGIE=Алергія=die;AMPULLE=Ампула=die;ANÄMIE=Анемія=die;ANGINA=Ангіна=die;ARME=Руки=die;ARTERIE=Артерія=die;ASTHMA=Астма=das;ATEM=Дихання=der',
    'BALSAM=Бальзам=der;BAUCH=Живіт=der;BEIN=Нога=das;BINDE=Бинт=die;BRUST=Груди=die;KAPSEL=Капсула=die;DIÄT=Дієта=die;ELLBOGEN=Лікоть=der;FINGER=Палець=der;GELENK=Суглоб=das',
    'GICHT=Подагра=die;GLIED=Кінцівка=das;HALS=Горло=der;HÜFTE=Стегно=die;IMPFSTOFF=Вакцина=der;KEHLE=Гортань=die;KIEFER=Щелепа=der;KNIE=Коліно=das;KRAMPF=Судома=der;KREBS=Рак=der',
    'LEBER=Печінка=die;LIPPE=Губа=die;MAGEN=Шлунок=der;MILZ=Селезінка=die;MUSKEL=Мʼяз=der;NACKEN=Шия=der;NARBE=Шрам=die;NIERE=Нирка=die;RÜCKEN=Спина=der;STIRN=Чоло=die',
  ].join(';'),
  ART: [
    'AKKORDEON=Акордеон=das;AKUSTIK=Акустика=die;ALTAR=Вівтар=der;AQUARELL=Акварель=das;ARIE=Арія=die;ATELIER=Ательє=das;BALLETT=Балет=das;BAROCK=Бароко=der;BASS=Бас=der;BLÄSER=Духові=die',
    'BRONZE=Бронза=die;CELLO=Віолончель=das;CHORAL=Хорал=der;CLOWN=Клоун=der;COLLAGE=Колаж=die;DECKEL=Обкладинка=der;DUETT=Дует=das;ECHO=Луна=das;ELEGIE=Елегія=die;EMAILLE=Емаль=die',
    'EPOS=Епос=das;ESSAY=Есе=der;ÄSTHETIK=Естетика=die;ETÜDE=Етюд=die;FABEL=Байка=die;FARCE=Фарс=die;FLÖTE=Флейта=die;FOLIO=Фоліант=das;FUGE=Фуга=die;GIPS=Гіпс=der',
    'GLOCKEN=Дзвони=die;GOTIK=Готика=die;GRAVUR=Гравюра=die;HARFE=Арфа=die;HORN=Валторна=das;IKONE=Ікона=die;JAZZ=Джаз=der;KANTATE=Кантата=die;LYRA=Ліра=die;PASTELL=Пастель=das',
  ].join(';'),
  HISTORY: [
    'ABTEI=Абатство=die;AHNE=Предок=der;AMULETT=Амулет=das;ANKER=Якір=der;ARMEE=Армія=die;BANNER=Стяг=das;BARON=Барон=der;BASTION=Бастіон=die;BEIL=Сокира=das;BELAGERUNG=Облога=die',
    'WAPPEN=Герб=das;BÜRGER=Містянин=der;CHRONIK=Хроніка=die;DOGE=Дож=der;DOLCH=Кинджал=der;DRACHE=Дракон=der;EDIKT=Едикт=das;ERBE=Спадщина=das;FACKEL=Смолоскип=die;FAHNE=Прапор=die',
    'KRIEGER=Воїн=der;FESTUNG=Фортеця=die;FLECKEN=Поселення=der;FÜRST=Князь=der;GALEERE=Галера=die;GILDE=Гільдія=die;GLORIE=Слава=die;GRABEN=Рів=der;HARNISCH=Лати=der;HEROLD=Герольд=der',
    'HERZOG=Герцог=der;HÜTTE=Хатина=die;IDOL=Ідол=das;KAISER=Імператор=der;KAMPF=Бій=der;KANONE=Гармата=die;KASTELL=Замок=das;KLOSTER=Обитель=das;SÄBEL=Шабля=der;ZITADELLE=Цитадель=die',
  ].join(';'),
  EMOTIONS: [
    'ABSCHEU=Огида=der;AFFEKTE=Емоції=die;AHNUNG=Передчуття=die;ANMUT=Грація=die;BEGEHR=Бажання=das;DEMUT=Смирення=die;EIFER=Завзяття=der;EKEL=Відраза=der;ELEND=Туга=das;RÜHRUNG=Зворушення=die',
    'ERNST=Серйозність=der;FAIBLE=Симпатія=das;FUROR=Захват=der;GABE=Талант=die;GEFALLEN=Прихильність=der;GEMÜT=Душа=das;GENUSS=Насолода=der;GIER=Жадібність=die;GRIMM=Лютий гнів=der;GROLL=Образа=der',
    'GUNST=Ласка=die;HASS=Ненависть=der;HAUCH=Подих=der;HILFLOS=Безпорадний;HOHN=Насмішка=der;HUMOR=Гумор=der;IDYLLE=Ідилія=die;INNIG=Щирий;KÄLTE=Холодність=die;KLAGE=Скарга=die',
    'KÜHN=Сміливий;LAUNE=Настрій=die;LEID=Страждання=das;LUST=Бажання=die;MUTIG=Відважний;NEIDISCH=Заздрісний;REUE=Каяття=die;SCHRECK=Переляк=der;SEHNSUCHT=Туга=die;TUGEND=Чеснота=die',
  ].join(';'),
  SPORT: [
    'ABSTIEG=Виліт=der;ARENA=Арена=die;ATHLET=Атлет=der;BAND=Стрічка=das;BASKET=Кошик=der;SCHLAG=Удар=der;BILLARD=Більярд=das;BOULDER=Боулдер=der;BOWLING=Боулінг=das;BREMSE=Гальмо=die',
    'CAMP=Табір=das;COACH=Тренер=der;CUP=Кубок=der;DART=Дартс=das;DERBY=Дербі=das;DISKUS=Диск=der;DOPING=Допінг=das;DRIBBLING=Дриблінг=das;DUELL=Дуель=das;EILIG=Стрімкий',
    'ZIELBAND=Фінішна стрічка=das;FAIR=Чесний;FAUST=Кулак=die;FECHTEN=Фехтування=das;FINALE=Фінал=das;FITNESS=Фітнес=die;FLAGGE=Прапорець=die;FOUL=Фол=das;FREI=Вільний;GERÄT=Снаряд=das',
    'GOLF=Гольф=das;HANTEL=Гантель=die;HEBEL=Важіль=der;KAMPF=Двобій=der;KÜR=Довільна програма=die;LIGA=Ліга=die;MATTE=Мат=die;PAUSE=Перерва=die;REKORD=Рекорд=der;SPRINT=Спринт=der',
  ].join(';'),
  EXPERT: [
    'ABGRUND=Безодня=der;ÄON=Еон=der;ÄGIDE=Егіда=die;AKME=Акме=die;ALLEGORIE=Алегорія=die;ANAGRAMM=Анаграма=das;ANTINOMIE=Антиномія=die;APHORISMUS=Афоризм=der;ARKAN=Таємний;AURA=Аура=die',
    'AVATAR=Аватар=der;KELCH=Чаша=der;ZEITMESSER=Хронометр=der;ZIFFER=Шифр=die;DELIRIUM=Марення=das;DIADEM=Діадема=das;DYNAST=Династ=der;EKLIPSE=Затемнення=die;EPITAPH=Епітафія=das;EREMIT=Пустельник=der',
    'ETHOS=Етос=das;FAKTUM=Факт=das;PHANTOM=Фантом=das;PHÖNIX=Фенікс=der;GLOSSE=Глоса=die;GNOSIS=Гнозис=die;GOLEM=Голем=der;GRAL=Грааль=der;HERALDIK=Геральдика=die;HERMETIK=Герметизм=die',
    'HYBRIS=Гординя=die;IKARUS=Ікар=der;IMAGO=Образ=die;KARMISCH=Кармічний;LABYRINTH=Лабіринт=das;LEGION=Легіон=die;MIRAGE=Міраж=die;MYSTERIUM=Містерія=das;ZENIT=Зеніт=der;AURORA=Світанок=die',
  ].join(';'),
};
