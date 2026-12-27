import type { VocabTrack } from '../types';

// Compact format: TERM=Український переклад[=article] separated by ';'
export const CZ_EXPANSION_COMPACT: Record<VocabTrack, string> = {
  A1: [
    'OTEC=Батько=m.;MATKA=Мати=ž.;SYN=Син=m.;DCERA=Донька=ž.;BRATR=Брат=m.;SESTRA=Сестра=ž.;STRÝC=Дядько=m.;TETA=Тітка=ž.;DĚDEK=Дідусь=m.;BABIČKA=Бабуся=ž.',
    'MIMINKO=Малюк=s.;MUŽ=Чоловік=m.;ŽENA=Жінка=ž.;LIDÉ=Люди=m.;BÍLÝ=Білий;ČERNÝ=Чорний;MODRÝ=Синій;ČERVENÝ=Червоний;ŽLUTÝ=Жовтий;ZELENÝ=Зелений',
    'ŠEDÝ=Сірий;HNĚDÝ=Коричневий;VELKÝ=Великий;MALÝ=Малий;DLOUHÝ=Довгий;KRÁTKÝ=Короткий;NOVÝ=Новий;STARÝ=Старий;DOBRÝ=Добрий;SVĚTLÝ=Світлий',
    'TMAVÝ=Темний;STUDENÝ=Холодний;TEPLÝ=Теплий;POSTEL=Ліжко=ž.;VANA=Ванна=ž.;STŘECHA=Дах=ž.;ZEĎ=Стіна=ž.;PODLAHA=Підлога=ž.;SKLENICE=Склянка=ž.;KRABICE=Коробка=ž.',
    'TAŠKA=Сумка=ž.;PAPÍR=Папір=m.;PERO=Ручка=s.;LAMPA=Лампа=ž.;DOPIS=Лист=m.;SKŘÍŇ=Шафа=ž.;KOBEREC=Килим=m.;ZÁCLONA=Штора=ž.;LAVIČKA=Лава=ž.;POKOJ=Кімната=m.',
  ].join(';'),
  A2: [
    'ČTVRŤ=Район=ž.;PARK=Парк=m.;POŠTA=Пошта=ž.;KOSTEL=Церква=m.;ROH=Кут=m.;LÉTO=Літо=s.;PODZIM=Осінь=m.;JARO=Весна=s.;PONDĚLÍ=Понеділок=s.;ÚTERÝ=Вівторок=s.',
    'STŘEDA=Середа=ž.;ČTVRTEK=Четвер=m.;PÁTEK=Пʼятниця=m.;SOBOTA=Субота=ž.;NEDĚLE=Неділя=ž.;MĚSÍC=Місяць=m.;MINUTA=Хвилина=ž.;HODINA=Година=ž.;VŽDY=Завжди;NIKDY=Ніколи',
    'BRZY=Скоро;ČASTO=Часто;KABÁT=Пальто=m.;SUKNĚ=Спідниця=ž.;BUNDA=Куртка=ž.;KALHOTY=Штани=m.;OPASEK=Ремінь=m.;RUKAVICE=Рукавичка=ž.;NÁJEM=Оренда=m.;SOUSED=Сусід=m.',
    'BOUŘKA=Гроза=ž.;HROM=Грім=m.;KLIMA=Клімат=s.;BALÍK=Пакунок=m.;ZNÁMKA=Марка=ž.;MINCE=Монета=ž.;DATUM=Дата=s.;MÝDLO=Мило=s.;HŘEBEN=Гребінь=m.;TALÍŘ=Тарілка=m.',
    'LŽÍCE=Ложка=ž.;VIDLIČKA=Виделка=ž.;NŮŽ=Ніж=m.;HRNEC=Каструля=m.;PÁNEV=Сковорідка=ž.;SKLEP=Підвал=m.;PŮDA=Горище=ž.;SCHODY=Сходи=m.;CHODBA=Коридор=ž.;BALKON=Балкон=m.',
  ].join(';'),
  B1: [
    'MLUVIT=Говорити;POSLOUCHAT=Слухати;HLEDĚT=Дивитися;JÍST=Їсти;PÍT=Пити;SPÁT=Спати;ŽÍT=Жити;ČÍST=Читати;PSÁT=Писати;BĚŽET=Бігти',
    'CHODIT=Ходити;HRÁT=Грати;ZPÍVAT=Співати;TANČIT=Танцювати;POMOCI=Допомагати;KOUPIT=Купувати;PLATIT=Платити;CESTOVAT=Подорожувати;VYBRAT=Обирати;ZMĚNIT=Змінювати',
    'PŘÍKLAD=Приклад=m.;DETAIL=Деталь=m.;TÉMA=Тема=s.;OKAMŽIK=Момент=m.;BUDOUCNOST=Майбутнє=ž.;MINULOST=Минуле=ž.;ZVYK=Звичка=m.;POVINNOST=Обовʼязок=ž.;PRÁVO=Право=s.;LEŽ=Брехня=ž.',
    'NÁZOR=Думка=m.;KONFLIKT=Конфлікт=m.;DIALOG=Діалог=m.;ZPRÁVA=Повідомлення=ž.;SKUPINA=Група=ž.;POTŘEBA=Потреба=ž.;POTĚŠENÍ=Задоволення=s.;ODPOVĚĎ=Відповідь=ž.;OTÁZKA=Питання=ž.;ZKUŠENOST=Досвід=ž.',
    'HLEDÁNÍ=Пошук=s.;POKUS=Спроба=m.;OTEVŘÍT=Відкривати;ZAVŘÍT=Закривати;POSLAT=Надсилати;PLÁNOVAT=Планувати;OVĚŘIT=Перевіряти;CHRÁNIT=Захищати;SDÍLET=Ділитися;RŮST=Рости',
  ].join(';'),
  B2: [
    'ANALÝZA=Аналіз=ž.;ROZPOČET=Бюджет=m.;ŠARM=Шарм=m.;FORMÁT=Формат=m.;KRITIKA=Критика=ž.;NEDOSTATEK=Нестача=m.;NORMA=Норма=ž.;MOŽNOST=Опція=ž.;FÁZE=Фаза=ž.;PRAXE=Практика=ž.',
    'PRINCIP=Принцип=m.;PROCES=Процес=m.;REFORMA=Реформа=ž.;REGION=Регіон=m.;REZERVA=Резерв=ž.;ROLE=Роль=ž.;SEKTOR=Сектор=m.;SÉRIE=Серія=ž.;SUMA=Сума=ž.;TAKTIKA=Тактика=ž.',
    'TREND=Тренд=m.;PŘÍČINA=Причина=ž.;ZTRÁTA=Збиток=ž.;ŠANCE=Шанс=ž.;IMPULS=Імпульс=m.;PROSTŘEDEK=Засіб=m.;STRATEGIE=Стратегія=ž.;SCHÉMA=Схема=s.;POJEM=Поняття=m.;POSTOJ=Ставлення=m.',
    'CHOVÁNÍ=Поведінка=s.;PŘÍSNOST=Суворість=ž.;ROZSAH=Охоплення=m.;STANDARD=Стандарт=m.;STATUS=Статус=m.;POŽADAVEK=Вимога=m.;SLUŽBA=Послуга=ž.;KVALITA=Якість=ž.;NÁRŮST=Ріст=m.;VÝSLEDEK=Результат=m.',
    'VÝDAJ=Витрата=m.;ÚSILÍ=Зусилля=s.;STYL=Стиль=m.;ETAPA=Етап=ž.;NADBYTEK=Надлишок=m.;FUNKCE=Функція=ž.;ZÁRUKA=Гарантія=ž.;ČISTOTA=Чистота=ž.;ZVYŠIT=Підвищити;ODHAD=Оцінка=m.',
  ].join(';'),
  C1: [
    'PŘÍZVUK=Акцент=m.;ANALOGIE=Аналогія=ž.;ASPEKT=Аспект=m.;AUTONOMIE=Автономія=ž.;AXIOM=Аксіома=m.;DEKRET=Декрет=m.;DOKTRÍNA=Доктрина=ž.;EFEKT=Ефект=m.;PRVEK=Елемент=m.;EMPATIE=Емпатія=ž.',
    'FAKULTA=Факультет=ž.;HARMONIE=Гармонія=ž.;HYPOTÉZA=Гіпотеза=ž.;INTEGRITA=Цілісність=ž.;INTUICE=Інтуїція=ž.;IRONIE=Іронія=ž.;KONTEXT=Контекст=m.;LOGIKA=Логіка=ž.;MAXIMA=Максима=ž.;METAFORA=Метафора=ž.',
    'OPTIKA=Оптика=ž.;PARADIGMA=Парадигма=s.;POETIKA=Поетика=ž.;POTENCIÁL=Потенціал=m.;KVÓTA=Квота=ž.;RADIKÁLNÍ=Радикальний;REZONANCE=Резонанс=ž.;RÉTORIKA=Риторика=ž.;SPEKTRUM=Спектр=s.;KOHERENCE=Звʼязність=ž.',
    'PREAMBULE=Преамбула=ž.;JASNOST=Ясність=ž.;VYZNAMENÁNÍ=Відзнака=s.;PANORAMA=Панорама=s.;NEJASNÝ=Двозначний;VYTRVALOST=Стійкість=ž.;SYNTAX=Синтаксис=m.;DOMNĚNKA=Здогад=ž.;ZDATNOST=Енергія=ž.;ABSTRAKCE=Абстракція=ž.',
    'SOUDRŽNOST=Згуртованість=ž.;KONTRAST=Контраст=m.;SPRAVEDLNOST=Справедливість=ž.;PROSTŘEDÍ=Середовище=s.;PRESTIŽ=Престиж=m.;VŠESTRANNÝ=Гнучкий;DŮSLEDNÝ=Послідовний;OBSAŽNÝ=Змістовний;VZESTUP=Підйом=m.;ZÁBĚR=Розмах=m.',
  ].join(';'),
  XMAS: [
    'BAŇKA=Кулька=ž.;VÁNOČKA=Святкова булка=ž.;ZVONEK=Дзвіночок=m.;CHALUPA=Хатинка=ž.;KOMÍN=Комін=m.;ČOKOLÁDA=Шоколад=ž.;POHÁDKA=Казка=ž.;OZDOBA=Прикраса=ž.;PROSINEC=Грудень=m.;JISKRY=Іскри=ž.',
    'VLOČKA=Сніжинка=ž.;JINOVATKA=Іній=ž.;GIRLANDA=Гірлянда=ž.;LUCERNA=Ліхтар=ž.;DŘEVO=Дрова=s.;SVĚTLA=Вогники=s.;PUNČOCHA=Панчоха=ž.;BETLÉM=Вертеп=m.;PERNÍK=Пряник=m.;POKLAD=Скарб=m.',
    'ŠTĚDRÝ=Щедрий;JMELÍ=Омела=s.;CESMÍNA=Гостролист=ž.;STUHA=Стрічка=ž.;KAPR=Короп=m.;CUKROVÍ=Печиво різдв.=s.;SÁŇKY=Санки=ž.;PLAMEN=Полумʼя=m.;TEPLO=Тепло=s.;PUNČ=Пунш=m.',
    'SVAŘÁK=Глінтвейн=m.;POKOJNÝ=Тихий;HODOVÁNÍ=Бенкет=s.;ZÁZRAK=Диво=s.;HVĚZDIČKA=Зірочка=ž.;JEHLÍ=Хвоя=s.;STROMEČEK=Ялинка мала=m.;KOŘENÍ=Спеції=s.;ZÁŘE=Сяйво=ž.;ŠTĚSTÍ=Щастя=s.',
  ].join(';'),
  IT: [
    'ADRESA=Адреса=ž.;ALGORITMUS=Алгоритм=m.;SOUBORY=Файли=m.;BLOK=Блок=m.;MEZIPAMĚŤ=Кеш=ž.;KLIENT=Клієнт=m.;KONZOLE=Консоль=ž.;EDITOR=Редактор=m.;FÓRUM=Форум=m.;INDEX=Індекс=m.',
    'SOFTWARE=Програма=m.;MENU=Меню=s.;MODEM=Модем=m.;BAJT=Байт=m.;NÁSTROJ=Інструмент=m.;PORTÁL=Портал=m.;PROFIL=Профіль=m.;ROBOT=Робот=m.;SKRIPT=Скрипт=m.;ROUTER=Роутер=m.',
    'BINÁRNÍ=Двійковий;MATICE=Матриця=ž.;ŠIFRA=Шифр=ž.;ČÍTAČ=Лічильник=m.;METRIKA=Метрика=ž.;SENZOR=Сенсор=m.;ŠTÍTEK=Мітка=m.;PROXY=Проксі=m.;DISK=Диск=m.;OVLADAČ=Драйвер=m.',
    'TOK=Потік=m.;VERZE=Версія=ž.;MONITOR=Монітор=m.;ZÁLOHA=Резерв=ž.;BANNER=Банер=m.;PIXEL=Піксель=m.;ARCHIV=Архів=m.;SÍŤOVÝ=Мережевий;VSTUP=Ввід=m.;VÝSTUP=Вивід=m.',
  ].join(';'),
  TRAVEL: [
    'LETIŠTĚ=Аеропорт=s.;PŘÍLET=Прибуття=m.;ATLAS=Атлас=m.;KAJUTA=Каюта=ž.;KANÁL=Канал=m.;KATEDRÁLA=Собор=ž.;TRUHLA=Скриня=ž.;KOPEC=Пагорб=m.;PLAVBA=Круїз=ž.;ODJEZD=Відправлення=m.',
    'POUŠŤ=Пустеля=ž.;ZASTÁVKA=Зупинка=ž.;ÚTES=Скеля=m.;FJORD=Фіорд=m.;LEDOVEC=Льодовик=m.;LAGUNA=Лагуна=ž.;OÁZA=Оаза=ž.;JÍZDA=Поїздка=ž.;STEZKA=Стежка=ž.;HOSTINEC=Гостиниця=m.',
    'ZÁTOKA=Затока=ž.;OBZOR=Горизонт=m.;KIOSK=Кіоск=m.;MARÍNA=Марина=ž.;ČLUN=Човен=m.;MÝTO=Мито=s.;ÚTOČIŠTĚ=Притулок=s.;NÁVŠTĚVA=Візит=ž.;BOD=Точка=m.;SILNICE=Шосе=ž.',
    'TUNEL=Тунель=m.;OSADA=Селище=ž.;SVAH=Схил=m.;VYHLÍDKA=Оглядовий=ž.;SÁL=Зала=m.;PERÓN=Перон=m.;VLAKY=Потяги=m.;LETENKA=Авіаквиток=ž.;VÍZUM=Віза=s.;KUFRY=Валізи=m.',
  ].join(';'),
  SCIENCE: [
    'KYSELINA=Кислота=ž.;ALGEBRA=Алгебра=ž.;ANODA=Анод=ž.;OSA=Вісь=ž.;ZÁKLAD=Основа=m.;UHLÍK=Вуглець=m.;CHROM=Хром=m.;KOSMOS=Космос=m.;KRYSTAL=Кристал=m.;MĚĎ=Мідь=ž.',
    'HUSTOTA=Густина=ž.;ENZYM=Фермент=m.;TEKUTINA=Рідина=ž.;FÚZE=Синтез=ž.;GENOM=Геном=m.;GLÓBUS=Глобус=m.;GRAVITACE=Гравітація=ž.;HELIUM=Гелій=s.;ION=Іон=m.;IZOTOP=Ізотоп=m.',
    'KOV=Метал=m.;MINERÁL=Мінерал=m.;MOLEKULA=Молекула=ž.;NEUTRON=Нейтрон=m.;NIKL=Нікель=m.;OXID=Оксид=m.;PROTON=Протон=m.;ELEKTRON=Електрон=m.;KATODA=Катод=ž.;SLITINA=Сплав=ž.',
    'KOBALT=Кобальт=m.;FLUOR=Фтор=m.;OHNISKO=Фокус=s.;DIPÓL=Диполь=m.;PÓL=Полюс=m.;SPEKTRUM=Спектр=s.;RADAR=Радар=m.;SVĚTLO=Світло=s.;PROUD=Струм=m.;JISKŘENÍ=Іскріння=s.',
  ].join(';'),
  BUSINESS: [
    'AKCIE=Акція=ž.;AGENTURA=Агенція=ž.;AUDIT=Аудит=m.;BONUS=Бонус=m.;KAUCE=Застава=ž.;OBCHOD=Торгівля=m.;ZAMĚSTNÁNÍ=Робота=s.;PODNIK=Фірма=m.;EXPORT=Експорт=m.;POBOČKA=Філія=ž.',
    'FINANCE=Фінанси=ž.;MARŽE=Маржа=ž.;PATENT=Патент=m.;ÚČTENKA=Квитанція=ž.;POKLADNA=Каса=ž.;ŠEK=Чек=m.;MAKLÉŘ=Брокер=m.;DEFICIT=Дефіцит=m.;DIVIDENDA=Дивіденд=ž.;LHŮTA=Строк=ž.',
    'ÚPADEK=Банкрутство=m.;TARIF=Тариф=m.;VÝDĚLEK=Заробіток=m.;PULT=Стійка=m.;PŘÍJEM=Дохід=m.;ÚROK=Відсоток=m.;POPLATEK=Збір=m.;PODÍL=Частка=m.;SMĚNA=Обмін=ž.;MAJETEK=Актив=m.',
    'SLEVA=Знижка=ž.;FÚZE=Злиття=ž.;KOLEGA=Колега=m.;FUNKCE=Посада=ž.;ŘEMESLO=Ремесло=s.;NÁJEM=Оренда=m.;RENTA=Рента=ž.;OBRAT=Оборот=m.;BILANCE=Баланс=ž.;TRŽBA=Виручка=ž.',
  ].join(';'),
  FOOD: [
    'MERUŇKA=Абрикос=ž.;ANANAS=Ананас=m.;BAZALKA=Базилік=ž.;KAKAO=Какао=s.;MRKEV=Морква=ž.;SMETANA=Вершки=ž.;PALAČINKA=Млинець=ž.;DATLE=Фінік=ž.;KOŘENÍ=Спеція=s.;MOUKA=Борошно=ž.',
    'FÍK=Інжир=m.;FAZOLE=Квасоля=ž.;MANGO=Манго=s.;MELOUN=Диня=m.;MÁTA=Мʼята=ž.;HOŘČICE=Гірчиця=ž.;OLIVA=Оливка=ž.;PEPŘ=Перець=m.;ŠVESTKA=Слива=ž.;ŠPENÁT=Шпинат=m.',
    'JEHNĚ=Баранина=s.;ČESNEK=Часник=m.;ARTYČOK=Артишок=m.;CHŘEST=Спаржа=m.;AVOKÁDO=Авокадо=s.;HOVĚZÍ=Яловичина=s.;BROKOLICE=Броколі=ž.;KACHNA=Качка=ž.;CELER=Селера=m.;OKURKA=Огірок=ž.',
    'KRAB=Краб=m.;KREVETA=Креветка=ž.;FENYKL=Фенхель=m.;MALINA=Малина=ž.;ZÁZVOR=Імбир=m.;HUMR=Омар=m.;CHLÉB=Хліб=m.;MANDLE=Мигдаль=ž.;OCET=Оцет=m.;KEČUP=Кетчуп=m.',
  ].join(';'),
  NATURE: [
    'ŘASA=Водорість=ž.;BŘÍZA=Береза=ž.;BOBR=Бобер=m.;KORÁL=Корал=m.;ROPUCHA=Ропуха=ž.;LABUŤ=Лебідь=ž.;DELFÍN=Дельфін=m.;DUNA=Дюна=ž.;JAVOR=Клен=m.;SOKOL=Сокіл=m.',
    'KAPRADÍ=Папороть=s.;JEŠTĚRKA=Ящірка=ž.;ŽALUD=Жолудь=m.;SOVA=Сова=ž.;ZAJÍC=Заєць=m.;MECH=Мох=m.;BOROVICE=Сосна=ž.;ŽELVA=Черепаха=ž.;AKÁCIE=Акація=ž.;ALBATROS=Альбатрос=m.',
    'BIZON=Бізон=m.;JEZEVEC=Борсук=m.;KEŘ=Кущ=m.;BODLÁK=Будяк=m.;HAVRAN=Ворон=m.;KOJOT=Койот=m.;CYPŘIŠ=Кипарис=m.;VEVERKA=Білка=ž.;GAZELA=Газель=ž.;ŽÁBA=Жаба=ž.',
    'VLAŠTOVKA=Ластівка=ž.;RÁKOS=Очерет=m.;VYDRA=Видра=ž.;MEDÚZA=Медуза=ž.;TYGR=Тигр=m.;JELEN=Олень=m.;BŘEČŤAN=Плющ=m.;KMEN=Стовбур=m.;SMRK=Ялина=m.;MODŘÍN=Модрина=ž.',
  ].join(';'),
  MEDICINE: [
    'ALERGIE=Алергія=ž.;AMPULE=Ампула=ž.;ANÉMIE=Анемія=ž.;ANGÍNA=Ангіна=ž.;TEPNA=Артерія=ž.;ASTMA=Астма=s.;BALZÁM=Бальзам=m.;ÚSTA=Рот=s.;LOKET=Лікоть=m.;LEBKA=Череп=ž.',
    'PRST=Палець=m.;JÁTRA=Печінка=s.;KOLENO=Коліно=s.;KYČEL=Стегно=ž.;TVÁŘ=Щока=ž.;RET=Губа=m.;SVAL=Мʼяз=m.;UCHO=Вухо=s.;LÉK=Ліки=m.;ZÁDA=Спина=s.',
    'ČELO=Чоло=s.;BRADA=Підборіддя=ž.;KRK=Шия=m.;RAMENO=Плече=s.;ZÁPĚSTÍ=Запʼястя=s.;KOTNÍK=Щиколотка=m.;PATA=Пʼята=ž.;NEHET=Ніготь=m.;SLEZINA=Селезінка=ž.;LEDVINA=Нирка=ž.',
    'ŽALUDEK=Шлунок=m.;PRŮDUŠKA=Бронх=ž.;LÉČBA=Лікування=ž.;OBVAZ=Повʼязка=m.;STŘÍKAČKA=Шприц=ž.;HRUDNÍK=Груди=m.;BŘICHO=Живіт=s.;PAS=Талія=m.;KLOUB=Суглоб=m.;JIZVA=Шрам=ž.',
  ].join(';'),
  ART: [
    'AKVAREL=Акварель=m.;ÁRIE=Арія=ž.;UMĚLEC=Митець=m.;ATELIÉR=Ательє=m.;BALET=Балет=m.;BAROKO=Бароко=s.;BAS=Бас=m.;BRONZ=Бронза=m.;RÁM=Рама=m.;ZPĚV=Спів=m.',
    'KLAUN=Клоун=m.;KOLÁŽ=Колаж=ž.;KRESBA=Малюнок=ž.;DUET=Дует=m.;OZVĚNA=Луна=ž.;ELEGIE=Елегія=ž.;SMALT=Емаль=m.;ESEJ=Есе=ž.;BAJKA=Байка=ž.;FLÉTNA=Флейта=ž.',
    'FUGA=Фуга=ž.;RYTINA=Гравюра=ž.;HARFA=Арфа=ž.;IKONA=Ікона=ž.;LYRA=Ліра=ž.;PASTEL=Пастель=m.;TUŽKA=Олівець=ž.;TISK=Естамп=m.;FASÁDA=Фасад=ž.;KVAŠ=Гуаш=m.',
    'HOBOJ=Гобой=m.;LOUTNA=Лютня=ž.;MRAMOR=Мармур=m.;MASKA=Маска=ž.;MOTIV=Мотив=m.;PALETA=Палітра=ž.;RÝM=Рима=m.;STÍNY=Тіні=m.;VERŠ=Рядок=m.;SOCHY=Статуї=ž.',
  ].join(';'),
  HISTORY: [
    'OPATSTVÍ=Абатство=s.;PŘEDEK=Предок=m.;KOTVA=Якір=ž.;ARMÁDA=Армія=ž.;ZBROJ=Обладунок=ž.;PRAPOR=Стяг=m.;BARON=Барон=m.;BASTA=Бастіон=ž.;ERB=Герб=m.;CITADELA=Цитадель=ž.',
    'DÝKA=Кинджал=ž.;VLAJKA=Прапор=ž.;PEVNOST=Форт=ž.;GALÉRA=Галера=ž.;DĚDICTVÍ=Спадок=s.;HEROLD=Герольд=m.;ALIANCE=Союз=ž.;ARMADA=Армада=ž.;PŘILBA=Шолом=ž.;KOČÁR=Колісниця=m.',
    'VĚŽICE=Донжон=ž.;PANOŠ=Зброєносець=m.;LÉNO=Фʼєф=s.;TVRZ=Фортеця=ž.;PRAK=Праща=m.;MILOST=Милість=ž.;STATEK=Маєток=m.;MONARCHA=Монарх=m.;ŠLECHTIC=Шляхтич=m.;FARAON=Фараон=m.',
    'RELIKVIE=Реліквія=ž.;NEVOLNÍK=Кріпак=m.;RYTÍŘ=Лицар=m.;BITVA=Битва=ž.;VÝPRAVA=Похід=ž.;ŘETĚZ=Ланцюг=m.;HROBKA=Гробниця=ž.;KNÍŽE=Князь=m.;SEKYRA=Сокира=ž.;DRAK=Дракон=m.',
  ].join(';'),
  EMOTIONS: [
    'NÁKLONNOST=Прихильність=ž.;PŘÁTELSTVÍ=Дружба=s.;ÚZKOST=Тривога=ž.;VÁŠNIVÝ=Палкий;OBAVA=Боязнь=ž.;NADĚJE=Надія=ž.;ÚCTA=Повага=ž.;VZTEK=Лють=m.;PŮVAB=Грація=m.;NENÁVIST=Ненависть=ž.',
    'ROZMAR=Настрій=m.;IDYLA=Ідилія=ž.;ŽÁRLIVOST=Ревнощі=ž.;STÍŽNOST=Скарга=ž.;OPOVRŽENÍ=Зневага=s.;LÍTOST=Жаль=ž.;LÍTO=Шкода=s.;MOUDROST=Мудрість=ž.;PŘEKVAPENÍ=Сюрприз=s.;HRŮZA=Жах=ž.',
    'CTNOST=Чеснота=ž.;ZÁPAL=Запал=m.;SKLESLÝ=Пригнічений;OBDIV=Захоплення=m.;HOŘKOST=Гіркота=ž.;ODVÁŽNOST=Зухвалість=ž.;SOUCIT=Милосердя=m.;SHOVÍVAVOST=Поблажливість=ž.;KOMFORT=Комфорт=m.;POHRDÁNÍ=Презирство=s.',
    'CHVĚNÍ=Хвилювання=s.;OPATRNOST=Обачність=ž.;SRDEČNÝ=Щирий;VŮLE=Воля=ž.;SMUTEK=Смуток=m.;LASKAVOST=Ласкавість=ž.;TRPKOST=Терпкість=ž.;VĚRNOST=Вірність=ž.;TĚŠENÍ=Радість=s.;POHODA=Гармонія=ž.',
  ].join(';'),
  SPORT: [
    'ARÉNA=Арена=ž.;HŘIŠTĚ=Поле=s.;ÚDER=Удар=m.;DERBY=Дербі=s.;DISK=Диск=m.;DUEL=Дуель=m.;ŠERM=Фехтування=m.;RUKAVICE=Рукавиця=ž.;GOLF=Гольф=m.;ČINKA=Гантель=ž.',
    'DRÁHA=Доріжка=ž.;RALLYE=Ралі=ž.;SKÓRE=Рахунок=s.;BASKETBAL=Баскетбол=m.;KŮŇ=Кінь=m.;OKRUH=Траса=m.;TRENÉR=Тренер=m.;FLERET=Рапіра=m.;TRIBUNA=Трибуна=ž.;ŽOKEJ=Жокей=m.',
    'ZÁPAS=Боротьба=m.;MARATON=Марафон=m.;LÍDR=Лідер=m.;BRUSLE=Ковзан=ž.;ŠTAFETA=Естафета=ž.;RAGBY=Регбі=s.;RYCHLOST=Швидкість=ž.;REKORD=Рекорд=m.;KOP=Удар ногою=m.;BŘEVNO=Перекладина=s.',
    'PŘIHRÁVKA=Пас=ž.;SPRINT=Спринт=m.;KOLO=Коло=s.;BĚŽEC=Бігун=m.;TROFEJ=Трофей=ž.;PENALTA=Пенальті=ž.;UTKÁNÍ=Матч=s.;PÁSMO=Смуга=s.;VESLOVÁNÍ=Веслування=s.;HOKEJ=Хокей=m.',
  ].join(';'),
  EXPERT: [
    'PROPAST=Безодня=ž.;EGIDA=Егіда=ž.;ALEGORIE=Алегорія=ž.;AMULET=Амулет=m.;ANAGRAM=Анаграма=m.;AFORISMUS=Афоризм=m.;AURA=Аура=ž.;KALICH=Чаша=m.;LABYRINT=Лабіринт=m.;DIADÉM=Діадема=m.',
    'ZATMĚNÍ=Затемнення=s.;EPITAF=Епітафія=m.;ROVNODENNOST=Рівнодення=ž.;POUSTEVNÍK=Пустельник=m.;ÉTER=Ефір=m.;PŘELUD=Фантом=m.;GÉNIUS=Геній=m.;GNOZE=Гнозис=ž.;GRÁL=Грааль=m.;HYMNA=Гімн=ž.',
    'FATAMORGÁNA=Міраж=ž.;ALCHYMISTA=Алхімік=m.;APOLOGIE=Апологія=ž.;ASTRÁLNÍ=Астральний;PŘEDZVĚST=Передвістя=ž.;KŘIŠŤÁLOVÝ=Кришталевий;ŽIVELNÝ=Стихійний;ERUDIT=Ерудит=m.;ÉTERICKÝ=Ефірний;IKAROS=Ікар=m.',
    'FÉNIX=Фенікс=m.;HERALDIKA=Геральдика=ž.;TAJEMSTVÍ=Містерія=s.;SUVÉRÉN=Суверенний;SLUNOVRAT=Сонцестояння=m.;TALISMAN=Талісман=m.;VĚŠTEC=Віщун=m.;VELIKÝ=Величний;MYSTIKA=Містика=ž.;KOUZELNÝ=Чарівний',
  ].join(';'),
};
