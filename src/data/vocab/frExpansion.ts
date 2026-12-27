import type { VocabTrack } from '../types';

// Compact format: TERM=Український переклад[=article] separated by ';'
// French avoids ligatures Æ/Œ so every character maps to one keycap.
export const FR_EXPANSION_COMPACT: Record<VocabTrack, string> = {
  A1: [
    'PÈRE=Батько=le;MÈRE=Мати=la;FILS=Син=le;FILLE=Донька=la;FRÈRE=Брат=le;SOEUR=Сестра=la;ONCLE=Дядько=lʼ;TANTE=Тітка=la;BÉBÉ=Малюк=le;HOMME=Чоловік=lʼ',
    'FEMME=Жінка=la;GENS=Люди=les;BLANC=Білий;NOIR=Чорний;BLEU=Синій;ROUGE=Червоний;JAUNE=Жовтий;GRIS=Сірий;BRUN=Коричневий;GRAND=Великий',
    'PETIT=Малий;LONG=Довгий;COURT=Короткий;NOUVEAU=Новий;VIEUX=Старий;BON=Добрий;CLAIR=Світлий;SOMBRE=Темний;FROID=Холодний;CHAUD=Теплий',
    'LIT=Ліжко=le;BAIN=Ванна=le;TOIT=Дах=le;MUR=Стіна=le;VERRE=Склянка=le;BOÎTE=Коробка=la;SAC=Сумка=le;PAPIER=Папір=le;STYLO=Ручка=le;LAMPE=Лампа=la',
    'ARMOIRE=Шафа=lʼ;TAPIS=Килим=le;RIDEAU=Штора=le;LETTRE=Лист=la;CHAPEAU=Капелюх=le;CRÈME=Крем=la;SOIE=Шовк=la;LAINE=Вовна=la;PIÈCE=Кімната=la;BANC=Лава=le',
  ].join(';'),
  A2: [
    'QUARTIER=Район=le;PARC=Парк=le;POSTE=Пошта=la;ÉGLISE=Церква=lʼ;COIN=Кут=le;ÉTÉ=Літо=lʼ;AUTOMNE=Осінь=lʼ;LUNDI=Понеділок=le;MARDI=Вівторок=le;MERCREDI=Середа=le',
    'JEUDI=Четвер=le;VENDREDI=Пʼятниця=le;SAMEDI=Субота=le;DIMANCHE=Неділя=le;MOIS=Місяць=le;MINUTE=Хвилина=la;HEURE=Година=lʼ;SECONDE=Секунда=la;TOUJOURS=Завжди;JAMAIS=Ніколи',
    'BIENTÔT=Скоро;SOUVENT=Часто;MANTEAU=Пальто=le;JUPE=Спідниця=la;VESTE=Куртка=la;PANTALON=Штани=le;CEINTURE=Ремінь=la;GANT=Рукавичка=le;LOYER=Оренда=le;VOISIN=Сусід=le',
    'ORAGE=Гроза=lʼ;CLIMAT=Клімат=le;COLIS=Пакунок=le;TIMBRE=Марка=le;DATE=Дата=la;SAVON=Мило=le;PEIGNE=Гребінь=le;ASSIETTE=Тарілка=la;CUILLER=Ложка=la;FOURCHETTE=Виделка=la',
    'COUTEAU=Ніж=le;CAVE=Підвал=la;GRENIER=Горище=le;ESCALIER=Сходи=lʼ;COULOIR=Коридор=le;PLAFOND=Стеля=le;BALCON=Балкон=le;RIDEAUX=Фіранки=les;ROBE=Сукня=la;PULL=Светр=le',
  ].join(';'),
  B1: [
    'PARLER=Говорити;ÉCOUTER=Слухати;REGARDER=Дивитися;MANGER=Їсти;BOIRE=Пити;DORMIR=Спати;VIVRE=Жити;LIRE=Читати;ÉCRIRE=Писати;COURIR=Бігти',
    'MARCHER=Гуляти;JOUER=Грати;CHANTER=Співати;DANSER=Танцювати;AIDER=Допомагати;ACHETER=Купувати;PAYER=Платити;VOYAGER=Подорожувати;CHOISIR=Обирати;CHANGER=Змінювати',
    'EXEMPLE=Приклад=lʼ;DÉTAIL=Деталь=le;SUJET=Тема=le;MOMENT=Момент=le;FUTUR=Майбутнє=le;PASSÉ=Минуле=le;HABITUDE=Звичка=lʼ;DEVOIR=Обовʼязок=le;DROIT=Право=le;MENSONGE=Брехня=le',
    'AVIS=Думка=lʼ;CONFLIT=Конфлікт=le;DIALOGUE=Діалог=le;MESSAGE=Повідомлення=le;GROUPE=Група=le;BESOIN=Потреба=le;PLAISIR=Задоволення=le;EXPÉRIENCE=Досвід=lʼ;TENTATIVE=Спроба=la;MOISSON=Жнива=la',
    'RÉPONSE=Відповідь=la;QUESTION=Питання=la;CHEMISE=Сорочка=la;HISTOIRE=Історія=lʼ;SÉCURITÉ=Безпека=la;LIBERTÉ=Свобода=la;PARTAGE=Поділ=le;VÉRIFIER=Перевіряти;CHERCHER=Шукати;TROUVER=Знаходити',
  ].join(';'),
  B2: [
    'ANALYSE=Аналіз=lʼ;BUDGET=Бюджет=le;CHARME=Шарм=le;FACTEUR=Фактор=le;FORMAT=Формат=le;POIDS=Вага=le;CONCEPT=Концепція=le;CRITIQUE=Критика=la;GESTION=Керування=la;MANQUE=Нестача=le',
    'NORME=Норма=la;OPTION=Опція=lʼ;PHASE=Фаза=la;PRATIQUE=Практика=la;PRINCIPE=Принцип=le;PROCÈS=Процес=le;QUALITÉ=Якість=la;RÉFORME=Реформа=la;RÉGION=Регіон=la;RÉSERVE=Резерв=la',
    'RÔLE=Роль=le;SECTEUR=Сектор=le;SÉRIE=Серія=la;STATUT=Статус=le;SOMME=Сума=la;TACTIQUE=Тактика=la;TENDANCE=Тенденція=la;THÈME=Тема=le;CAUSE=Причина=la;PERTE=Збиток=la',
    'CHANCE=Шанс=la;ÉQUILIBRE=Баланс=lʼ;IMPULSION=Поштовх=lʼ;MOYEN=Засіб=le;STRATÉGIE=Стратегія=la;ATOUT=Перевага=lʼ;MÉTHODES=Методи=les;CONDUITE=Поведінка=la;DÉCISIF=Вирішальний;EXACT=Точний',
    'NIVEAUX=Рівні=les;SCHÉMA=Схема=le;CONTRIBUTION=Внесок=la;PROPOS=Слова=le;PARCOURS=Шлях=le;STATURE=Статура=la;PRESTATION=Послуга=la;SYNTAXE=Синтаксис=la;VIGUEUR=Енергія=la;NOTION=Поняття=la',
  ].join(';'),
  C1: [
    'ACCENT=Акцент=lʼ;ANALOGIE=Аналогія=lʼ;ASPECT=Аспект=lʼ;AUTONOMIE=Автономія=lʼ;AXIOME=Аксіома=lʼ;DÉCRET=Декрет=le;DOCTRINE=Доктрина=la;EFFET=Ефект=lʼ;ÉLÉMENT=Елемент=lʼ;EMPATHIE=Емпатія=lʼ',
    'ESSENCE=Сутність=lʼ;FACULTÉ=Факультет=la;HARMONIE=Гармонія=lʼ;HYPOTHÈSE=Гіпотеза=lʼ;INTÉGRITÉ=Цілісність=lʼ;INTUITION=Інтуїція=lʼ;IRONIE=Іронія=lʼ;CONTEXTE=Контекст=le;CRITÈRE=Критерій=le;LOGIQUE=Логіка=la',
    'MAXIME=Максима=la;MÉTAPHORE=Метафора=la;OBJECTIF=Ціль=lʼ;OPTIQUE=Оптика=lʼ;PARADIGME=Парадигма=le;POÉTIQUE=Поетика=la;POTENTIEL=Потенціал=le;QUOTA=Квота=le;RADICAL=Радикальний;RÉSONANCE=Резонанс=la',
    'RHÉTORIQUE=Риторика=la;MODÉLISER=Моделювати;SPECTRE=Спектр=le;COHÉRENCE=Звʼязність=la;PRÉAMBULE=Преамбула=le;EXIGENCE=Вимогливість=lʼ;FINESSE=Тонкість=la;CLARTÉ=Ясність=la;DISTINCTION=Відзнака=la;CONCEPTUEL=Концептуальний',
    'PÉRIPLE=Мандрівка=le;RIGUEUR=Суворість=la;DISCOURS=Промова=le;PANORAMA=Панорама=le;AMBIGU=Двозначний;TÉNACITÉ=Стійкість=la;INTENSITÉ=Сила=lʼ;MÉTAPHYSIQUE=Метафізика=la;CONJECTURE=Здогад=la;VERVE=Жвавість=la',
  ].join(';'),
  XMAS: [
    'AVENT=Адвент=lʼ;BOULE=Кулька=la;BÛCHE=Різдвяне поліно=la;CANNE=Тростина=la;CARILLON=Передзвін=le;CHALET=Шале=le;CHANDELLE=Свічка=la;CHEMINÉE=Камін=la;CHOCOLAT=Шоколад=le;CONTE=Казка=le',
    'DÉCOR=Декор=le;DÉCEMBRE=Грудень=le;ÉPINE=Хвоя=lʼ;ÉTINCELLE=Іскра=lʼ;FLOCON=Сніжинка=le;FOYER=Вогнище=le;GÂTEAU=Торт=le;GLAÇON=Бурулька=le;GUI=Омела=le;HOUX=Гостролист=le',
    'LANTERNE=Ліхтар=la;LUGE=Санки=la;RUBAN=Стрічка=le;SOUPER=Святкова вечеря=le;TRÉSOR=Скарб=le;VEILLE=Святвечір=la;VOEU=Бажання=le;CRÈCHE=Вертеп=la;SANTONS=Фігурки=les;GUIRLANDE=Гірлянда=la',
    'MARRON=Каштан=le;ÉPICÉA=Ялина=lʼ;PAINDEPICE=Пряник=le;CLOCHETTE=Дзвіночок=la;FLAMME=Полумʼя=la;MERVEILLE=Диво=la;BONHEUR=Щастя=le;CARAMEL=Карамель=le;CANNELLE=Кориця=la;SAISON=Пора року=la',
  ].join(';'),
  IT: [
    'ADRESSE=Адреса=lʼ;ALGORITHME=Алгоритм=lʼ;APPLI=Застосунок=lʼ;ARCHIVE=Архів=lʼ;BLOC=Блок=le;CACHE=Кеш=le;CLIENT=Клієнт=le;CONSOLE=Консоль=la;DONNÉES=Дані=les;ÉDITEUR=Редактор=lʼ',
    'FORUM=Форум=le;INDEX=Індекс=lʼ;LOGICIEL=Програма=le;MÉMOIRE=Памʼять=la;MENU=Меню=le;MODEM=Модем=le;OCTET=Байт=lʼ;OUTIL=Інструмент=lʼ;PIXEL=Піксель=le;PORTAIL=Портал=le',
    'PROFIL=Профіль=le;ROBOT=Робот=le;SCRIPT=Скрипт=le;SOURIS=Миша=la;ROUTEUR=Роутер=le;SERVEURS=Сервери=les;BINAIRE=Двійковий;MATRICE=Матриця=la;FORMAT=Формат=le;CHIFFRE=Шифр=le',
    'COMPTEUR=Лічильник=le;MÉTRIQUE=Метрика=la;CAPTEUR=Сенсор=le;ÉTIQUETTE=Мітка=lʼ;TÉLÉCOM=Телеком=le;PROXY=Проксі=le;DISQUE=Диск=le;PILOTE=Драйвер=le;FLUX=Потік=le;VERSION=Версія=la',
  ].join(';'),
  TRAVEL: [
    'AÉROPORT=Аеропорт=lʼ;ARRIVÉE=Прибуття=lʼ;ATLAS=Атлас=lʼ;CABINE=Каюта=la;CANAL=Канал=le;CATHÉDRALE=Собор=la;COFFRE=Скриня=le;COLLINE=Пагорб=la;CÔTE=Берег=la;CROISIÈRE=Круїз=la',
    'DÉPART=Відправлення=le;DÉSERT=Пустеля=le;ESCALE=Зупинка=lʼ;FALAISE=Скеля=la;FJORD=Фіорд=le;FRONTIÈRE=Кордон=la;GLACIER=Льодовик=le;LAGUNE=Лагуна=la;OASIS=Оаза=lʼ;PASSAGE=Перехід=le',
    'PASSEPORT=Паспорт=le;SENTIER=Стежка=le;AUBERGE=Гостиниця=lʼ;BAIE=Затока=la;CHEMIN=Дорога=le;CHÂTEAU=Замок=le;DESTINATION=Пункт=la;ÉTAPES=Етапи=les;HORIZON=Горизонт=lʼ;ITINÉRAIRE=Маршрут=lʼ',
    'KIOSQUE=Кіоск=le;LISIÈRE=Узлісся=la;MARINA=Марина=la;MONTAGNE=Гора=la;NAVIRE=Судно=le;PERMIS=Дозвіл=le;PÉAGE=Мито=le;REFUGE=Притулок=le;VALET=Носій=le;VISITE=Візит=la',
  ].join(';'),
  SCIENCE: [
    'ACIDE=Кислота=lʼ;ALGÈBRE=Алгебра=lʼ;ANODE=Анод=lʼ;AXE=Вісь=lʼ;BASE=Основа=la;CARBONE=Вуглець=le;CHROME=Хром=le;COSMOS=Космос=le;CRISTAL=Кристал=le;CUIVRE=Мідь=le',
    'DENSITÉ=Густина=la;ENZYME=Фермент=lʼ;FLUIDE=Рідина=le;FORCE=Сила=la;FUSION=Синтез=la;GÉNOME=Геном=le;GLOBE=Глобус=le;GRAVITÉ=Гравітація=la;HÉLIUM=Гелій=lʼ;ION=Іон=lʼ',
    'ISOTOPE=Ізотоп=lʼ;MÉTAL=Метал=le;MINÉRAL=Мінерал=le;MOLÉCULE=Молекула=la;NEUTRON=Нейтрон=le;NICKEL=Нікель=le;OXYDE=Оксид=lʼ;PROTON=Протон=le;ÉLECTRON=Електрон=lʼ;CATHODE=Катод=la',
    'ALLIAGE=Сплав=lʼ;COBALT=Кобальт=le;FLUOR=Фтор=le;FOYER=Фокус=le;DIPÔLE=Диполь=le;OMBRES=Тіні=les;POLE=Полюс=le;SPECTRE=Спектр=le;SONDE=Зонд=la;VAPEUR=Пара=la',
  ].join(';'),
  BUSINESS: [
    'ACTION=Акція=lʼ;AGENCE=Агенція=lʼ;AUDIT=Аудит=lʼ;BONUS=Бонус=le;CAUTION=Застава=la;COMMERCE=Торгівля=le;COMPTE=Рахунок=le;EMPLOI=Робота=lʼ;ENTREPRISE=Фірма=lʼ;EXPORT=Експорт=lʼ',
    'FILIALE=Філія=la;FINANCE=Фінанси=la;FUSION=Злиття=la;GARANTIE=Гарантія=la;INDEX=Індекс=lʼ;MARGE=Маржа=la;BREVET=Патент=le;PERTE=Збиток=la;PRIME=Премія=la;REÇU=Квитанція=le',
    'ABONNÉ=Передплатник=lʼ;ACOMPTE=Аванс=lʼ;ARRÊTÉ=Постанова=lʼ;BARÈME=Тариф=le;CAISSE=Каса=la;CAHIER=Журнал=le;CESSION=Передача=la;CHÈQUE=Чек=le;COURTAGE=Брокеридж=le;DÉFICIT=Дефіцит=le',
    'DIVIDENDE=Дивіденд=le;ÉCHÉANCE=Строк=lʼ;ENSEIGNE=Вивіска=lʼ;FAILLITE=Банкрутство=la;FORFAIT=Пакет=le;FRAIS=Витрати=les;GAIN=Прибуток=le;GUICHET=Віконце=le;LANCEMENT=Запуск=le;REVENU=Дохід=le',
  ].join(';'),
  FOOD: [
    'ABRICOT=Абрикос=lʼ;ANANAS=Ананас=lʼ;BASILIC=Базилік=le;CACAO=Какао=le;CAROTTE=Морква=la;CRÈME=Вершки=la;CRÊPE=Млинець=la;DATTE=Фінік=la;ÉPICE=Спеція=lʼ;FARINE=Борошно=la',
    'FIGUE=Інжир=la;HARICOT=Квасоля=le;MANGUE=Манго=la;MELON=Диня=le;MENTHE=Мʼята=la;MOUTARDE=Гірчиця=la;OLIVE=Оливка=lʼ;POIVRE=Перець=le;PRUNE=Слива=la;ÉPINARD=Шпинат=lʼ',
    'AGNEAU=Баранина=lʼ;AIL=Часник=lʼ;ANCHOIS=Анчоус=lʼ;ARTICHAUT=Артишок=lʼ;ASPERGE=Спаржа=lʼ;AVOCAT=Авокадо=lʼ;BOEUF=Яловичина=le;BROCOLI=Броколі=le;CANARD=Качка=la;CÉLERI=Селера=le',
    'CONCOMBRE=Огірок=le;COQUILLE=Мушля=la;CRABE=Краб=le;CREVETTE=Креветка=la;ENDIVE=Цикорій=lʼ;FENOUIL=Фенхель=le;FRAMBOISE=Малина=la;GINGEMBRE=Імбир=le;HOMARD=Омар=le;LAITUE=Салат=la',
  ].join(';'),
  NATURE: [
    'ALGUE=Водорість=lʼ;BOULEAU=Береза=le;CASTOR=Бобер=le;CORAIL=Корал=le;CRAPAUD=Ропуха=le;CYGNE=Лебідь=le;DAUPHIN=Дельфін=le;DUNE=Дюна=la;ÉRABLE=Клен=lʼ;FAUCON=Сокіл=le',
    'FOUGÈRE=Папороть=la;GECKO=Гекон=le;GLAND=Жолудь=le;HIBOU=Сова=le;LIÈVRE=Заєць=le;MOUSSE=Мох=la;PAPILLON=Метелик=le;PIN=Сосна=le;PRAIRIE=Луг=la;BOSQUET=Гай=le',
    'ACACIA=Акація=lʼ;ALBATROS=Альбатрос=lʼ;BISON=Бізон=le;BLAIREAU=Борсук=le;BUISSON=Кущ=le;CANARD=Дика качка=le;CHARDON=Будяк=le;CHEVREUIL=Косуля=le;CORBEAU=Ворон=le;COYOTE=Койот=le',
    'CYPRÈS=Кипарис=le;ÉCUREUIL=Білка=lʼ;FAUVETTE=Славка=la;FOUINE=Куниця=la;GAZELLE=Газель=la;GRENOUILLE=Жаба=la;HIRONDELLE=Ластівка=lʼ;JONC=Очерет=le;LOUTRE=Видра=la;MÉDUSE=Медуза=la',
  ].join(';'),
  MEDICINE: [
    'ALLERGIE=Алергія=lʼ;AMPOULE=Ампула=lʼ;ANÉMIE=Анемія=lʼ;ANGINE=Ангіна=lʼ;ARTÈRE=Артерія=lʼ;ASTHME=Астма=lʼ;BAUME=Бальзам=le;BOUCHE=Рот=la;COEUR=Серце=le;COUDE=Лікоть=le',
    'CRÂNE=Череп=le;DOIGT=Палець=le;FOIE=Печінка=le;GENOU=Коліно=le;HANCHE=Стегно=la;JOUES=Щоки=les;LÈVRE=Губа=la;MUSCLE=Мʼяз=le;OREILLE=Вухо=lʼ;PIED=Стопа=le',
    'REMÈDE=Ліки=le;DOS=Спина=le;FRONT=Чоло=le;MENTON=Підборіддя=le;COU=Шия=le;ÉPAULE=Плече=lʼ;POIGNET=Запʼястя=le;CHEVILLE=Щиколотка=la;TALON=Пʼята=la;ONGLE=Ніготь=lʼ',
    'RATE=Селезінка=la;REIN=Нирка=le;ESTOMAC=Шлунок=lʼ;BASSIN=Таз=le;MOELLE=Мозок кістк.=la;OS=Кістка=lʼ;BRONCHE=Бронх=la;CURE=Лікування=la;BANDAGE=Повʼязка=le;SERINGUE=Шприц=la',
  ].join(';'),
  ART: [
    'AQUARELLE=Акварель=lʼ;ARIA=Арія=lʼ;ARTISTE=Митець=lʼ;ATELIER=Ательє=lʼ;BALLET=Балет=le;BAROQUE=Бароко=le;BASSE=Бас=la;BRONZE=Бронза=le;CADRE=Рама=le;CANEVAS=Полотно=le',
    'CHANT=Спів=le;CHOEUR=Хор=le;CLOWN=Клоун=le;COLLAGE=Колаж=le;DESSIN=Малюнок=le;DUO=Дует=le;ÉCHO=Луна=lʼ;ÉLÉGIE=Елегія=lʼ;ÉMAIL=Емаль=lʼ;ESSAI=Есе=lʼ',
    'FABLE=Байка=la;FLÛTE=Флейта=la;FUGUE=Фуга=la;GRAVURE=Гравюра=la;HARPE=Арфа=la;ICÔNE=Ікона=lʼ;LYRE=Ліра=la;PASTEL=Пастель=le;BASSIN=Ритм-бас=le;CRAYON=Олівець=le',
    'CUIVRES=Мідні=les;ESTAMPE=Естамп=lʼ;FAÇADE=Фасад=la;GOUACHE=Гуаш=la;HAUTBOIS=Гобой=le;LUTH=Лютня=le;MARBRE=Мармур=le;MASQUE=Маска=la;MOTIF=Мотив=le;PALETTE=Палітра=la',
  ].join(';'),
  HISTORY: [
    'ABBAYE=Абатство=lʼ;ANCÊTRE=Предок=lʼ;ANCRE=Якір=lʼ;ARMÉE=Армія=lʼ;ARMURE=Обладунок=lʼ;BANNIÈRE=Стяг=la;BARON=Барон=le;BASTION=Бастіон=le;BLASON=Герб=le;CHRONIQUE=Хроніка=la',
    'CITADELLE=Цитадель=la;DAGUE=Кинджал=la;DRAPEAU=Прапор=le;FORT=Форт=le;GALÈRE=Галера=la;LEGS=Спадок=le;GLOIRE=Слава=la;HÉRAUT=Герольд=le;ABONDANCE=Достаток=lʼ;ALLIANCE=Союз=lʼ',
    'ARMADA=Армада=la;BOUCLIER=Щит=le;CASQUE=Шолом=le;CHAR=Колісниця=le;DONJON=Донжон=le;ÉCUYER=Зброєносець=lʼ;FIEF=Фʼєф=le;FORTERESSE=Фортеця=la;FRONDE=Праща=la;GLACIS=Насип=le',
    'GRACE=Милість=la;HAUME=Шолом лицаря=le;IMPÉRIAL=Імперський;MANOIR=Маєток=le;MONARQUE=Монарх=le;NOBLE=Шляхтич=le;PHARAON=Фараон=le;PRÉLAT=Прелат=le;RELIQUE=Реліквія=la;SERF=Кріпак=le',
  ].join(';'),
  EMOTIONS: [
    'AFFECTION=Прихильність=lʼ;AMITIÉ=Дружба=lʼ;ANGOISSE=Тривога=lʼ;ARDENT=Палкий;COURAGE=Відвага=le;CRAINTE=Боязнь=la;DOUCEUR=Ніжність=la;ESPOIR=Надія=lʼ;ESTIME=Повага=lʼ;FIERTÉ=Гордість=la',
    'FUREUR=Лють=la;GAIETÉ=Веселість=la;GRÂCE=Грація=la;HAINE=Ненависть=la;HUMEUR=Настрій=lʼ;IDYLLE=Ідилія=lʼ;JALOUSIE=Ревнощі=la;PLAINTE=Скарга=la;MÉPRIS=Зневага=le;PITIÉ=Жаль=la',
    'REGRET=Шкода=le;SAGESSE=Мудрість=la;SÉRÉNITÉ=Безтурботність=la;SURPRISE=Сюрприз=la;TERREUR=Жах=la;VERTU=Чеснота=la;ZÈLE=Запал=le;ABATTU=Пригнічений;ADMIRATION=Захоплення=lʼ;ALLÉGRESSE=Радість=lʼ',
    'AMERTUME=Гіркота=lʼ;AUDACE=Зухвалість=lʼ;BIENVENUE=Ласкавість=la;CHARITÉ=Милосердя=la;CLÉMENCE=Поблажливість=la;CONFORT=Комфорт=le;DÉDAIN=Зневага=le;ÉMOI=Хвилювання=lʼ;ENVOUTÉ=Зачарований;MÉLANCOLIE=Меланхолія=la',
  ].join(';'),
  SPORT: [
    'ARÈNE=Арена=lʼ;AVIRON=Веслування=lʼ;CAMP=Табір=le;COUP=Удар=le;DERBY=Дербі=le;DISQUE=Диск=le;DUEL=Дуель=le;ÉPREUVE=Змагання=lʼ;ESCRIME=Фехтування=lʼ;FOND=Дистанція=le',
    'FORCE=Сила=la;GANT=Рукавичка=le;GOLF=Гольф=le;HALTÈRE=Гантель=lʼ;PISTE=Доріжка=la;RALLYE=Ралі=le;SCORE=Рахунок=le;BALON=Мʼяч=le;BASKET=Баскетбол=le;CHAMPION=Чемпіон=le',
    'CHEVAUX=Коні=les;CIRCUIT=Траса=le;COACH=Тренер=le;CROSS=Крос=le;ÉCURIE=Стайня=lʼ;ÉLAN=Розбіг=lʼ;ÉTAPE=Етап=lʼ;FLEURET=Рапіра=le;FORFAIT=Відмова=le;GLISSE=Ковзання=la',
    'GRADIN=Трибуна=le;HOCHET=Снаряд=le;JOCKEY=Жокей=le;LUTTE=Боротьба=la;MARATHON=Марафон=le;MENEUR=Лідер=le;PALMARÈS=Здобутки=le;PATIN=Ковзан=le;RELAIS=Естафета=le;RUGBY=Регбі=le',
  ].join(';'),
  EXPERT: [
    'ABÎME=Безодня=lʼ;ÉGIDE=Егіда=lʼ;ALLÉGORIE=Алегорія=lʼ;AMULETTE=Амулет=lʼ;ANAGRAMME=Анаграма=lʼ;APHORISME=Афоризм=lʼ;ARCANES=Таємниці=les;AURA=Аура=lʼ;AURORE=Світанок=lʼ;CALICE=Чаша=le',
    'CLARTÉ=Ясність=la;DÉDALE=Лабіринт=le;DESTIN=Доля=le;DIADÈME=Діадема=le;ÉCLIPSE=Затемнення=lʼ;ÉPITAPHE=Епітафія=lʼ;ÉQUINOXE=Рівнодення=lʼ;ERMITE=Пустельник=lʼ;ÉTHER=Ефір=lʼ;ÉTINCELLE=Спалах=lʼ',
    'FANTÔME=Фантом=le;GÉNIE=Геній=le;GNOSE=Гнозис=la;GRAAL=Грааль=le;HYMNE=Гімн=lʼ;MIRAGE=Міраж=le;ALCHIMISTE=Алхімік=lʼ;AMULET=Талісман=le;APOLOGIE=Апологія=la;ASTRAL=Астральний',
    'AUGURE=Передвістя=lʼ;CHIMIQUE=Магічний;CHRONOS=Хронос=le;CRYSTALLIN=Кришталевий;ÉLÉMENTAL=Стихійний;EMPYRÉE=Емпірей=lʼ;ÉRUDIT=Ерудит=lʼ;ÉTHÉRÉ=Ефірний;ICARE=Ікар=lʼ;PHÉNIX=Фенікс=le',
  ].join(';'),
};
