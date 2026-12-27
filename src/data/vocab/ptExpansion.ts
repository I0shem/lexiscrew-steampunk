import type { VocabTrack } from '../types';

// Compact format: TERM=Український переклад[=article] separated by ';'
export const PT_EXPANSION_COMPACT: Record<VocabTrack, string> = {
  A1: [
    'IRMÃO=Брат=o;IRMÃ=Сестра=a;FILHA=Донька=a;TIO=Дядько=o;TIA=Тітка=a;AVÔ=Дідусь=o;AVÓ=Бабуся=a;BEBÊ=Малюк=o;HOMEM=Чоловік=o;MULHER=Жінка=a',
    'GENTE=Люди=a;BRANCO=Білий;PRETO=Чорний;AZUL=Синій;VERMELHO=Червоний;AMARELO=Жовтий;CINZA=Сірий;CASTANHO=Коричневий;GRANDE=Великий;PEQUENO=Малий',
    'LONGO=Довгий;CURTO=Короткий;NOVO=Новий;VELHO=Старий;BOM=Добрий;CLARO=Світлий;ESCURO=Темний;FRIO=Холодний;QUENTE=Теплий;CAMA=Ліжко=a',
    'BANHO=Ванна=o;TETO=Дах=o;PAREDE=Стіна=a;COPO=Склянка=o;CAIXA=Коробка=a;SACO=Сумка=o;PAPEL=Папір=o;CANETA=Ручка=a;LÂMPADA=Лампа=a;CARTA=Лист=a',
    'ARMÁRIO=Шафа=o;TAPETE=Килим=o;CORTINA=Штора=a;BANCO=Лава=o;SALA=Кімната=a;CHÃO=Підлога=o;CORPO=Тіло=o;NOME=Імʼя=o;COR=Колір=a;NÚMERO=Число=o',
  ].join(';'),
  A2: [
    'BAIRRO=Район=o;PARQUE=Парк=o;CORREIO=Пошта=o;IGREJA=Церква=a;ESQUINA=Кут=a;VERÃO=Літо=o;OUTONO=Осінь=o;PRIMAVERA=Весна=a;SEGUNDA=Понеділок=a;TERÇA=Вівторок=a',
    'QUARTA=Середа=a;QUINTA=Четвер=a;SEXTA=Пʼятниця=a;SÁBADO=Субота=o;DOMINGO=Неділя=o;MÊS=Місяць=o;MINUTO=Хвилина=o;HORA=Година=a;SEMPRE=Завжди;NUNCA=Ніколи',
    'CEDO=Рано;TARDE=Пізно;CASACO=Пальто=o;SAIA=Спідниця=a;JAQUETA=Куртка=a;CALÇA=Штани=a;CINTO=Ремінь=o;LUVA=Рукавичка=a;ALUGUEL=Оренда=o;VIZINHO=Сусід=o',
    'TROVÃO=Грім=o;CLIMA=Клімат=o;PACOTE=Пакунок=o;SELO=Марка=o;DATA=Дата=a;SABÃO=Мило=o;PENTE=Гребінь=o;PRATO=Тарілка=o;COLHER=Ложка=a;GARFO=Виделка=o',
    'FACA=Ніж=a;PANELA=Каструля=a;PORÃO=Підвал=o;ESCADA=Сходи=a;VARANDA=Балкон=a;VESTIDO=Сукня=o;MEIA=Шкарпетка=a;BONÉ=Кепка=o;BOLSA=Сумочка=a;CHINELO=Капець=o',
  ].join(';'),
  B1: [
    'FALAR=Говорити;OUVIR=Слухати;OLHAR=Дивитися;COMER=Їсти;BEBER=Пити;DORMIR=Спати;VIVER=Жити;LER=Читати;ESCREVER=Писати;CORRER=Бігти',
    'ANDAR=Ходити;JOGAR=Грати;CANTAR=Співати;DANÇAR=Танцювати;AJUDAR=Допомагати;COMPRAR=Купувати;PAGAR=Платити;VIAJAR=Подорожувати;ESCOLHER=Обирати;MUDAR=Змінювати',
    'EXEMPLO=Приклад=o;DETALHE=Деталь=o;ASSUNTO=Тема=o;MOMENTO=Момент=o;FUTURO=Майбутнє=o;PASSADO=Минуле=o;HÁBITO=Звичка=o;DEVER=Обовʼязок=o;DIREITO=Право=o;MENTIRA=Брехня=a',
    'OPINIÃO=Думка=a;CONFLITO=Конфлікт=o;DIÁLOGO=Діалог=o;MENSAGEM=Повідомлення=a;GRUPO=Група=o;CONCEITO=Поняття=o;PRAZER=Задоволення=o;RESPOSTA=Відповідь=a;PERGUNTA=Питання=a;CAMINHO=Шлях=o',
    'PROCURAR=Шукати;ACHAR=Знаходити;ABRIR=Відкривати;FECHAR=Закривати;ENVIAR=Надсилати;PLANEJAR=Планувати;TESTAR=Перевіряти;PROTEGER=Захищати;DIVIDIR=Ділитися;CRESCER=Рости',
  ].join(';'),
  B2: [
    'ANÁLISE=Аналіз=a;ORÇAMENTO=Бюджет=o;CHARME=Шарм=o;FORMATO=Формат=o;CRÍTICA=Критика=a;FALTA=Нестача=a;NORMA=Норма=a;OPÇÃO=Опція=a;FASE=Фаза=a;PRÁTICA=Практика=a',
    'PRINCÍPIO=Принцип=o;PROCESSO=Процес=o;REFORMA=Реформа=a;REGIÃO=Регіон=a;RESERVA=Резерв=a;PAPEL=Роль=o;SETOR=Сектор=o;SÉRIE=Серія=a;SOMA=Сума=a;TÁTICA=Тактика=a',
    'TENDÊNCIA=Тенденція=a;TEMA=Тема=o;CAUSA=Причина=a;PERDA=Збиток=a;CHANCE=Шанс=a;IMPULSO=Поштовх=o;MEIO=Засіб=o;ESTRATÉGIA=Стратегія=a;VANTAGEM=Перевага=a;ESQUEMA=Схема=o',
    'NOÇÃO=Поняття=a;ATITUDE=Ставлення=a;CONDUTA=Поведінка=a;RIGOR=Суворість=o;ALCANCE=Охоплення=o;PADRÃO=Стандарт=o;STATUS=Статус=o;EXIGÊNCIA=Вимога=a;SERVIÇO=Послуга=o;QUALIDADE=Якість=a',
    'CRESCIMENTO=Ріст=o;DESEMPENHO=Результат=o;DESPESA=Витрата=a;ESFORÇO=Зусилля=o;ESTILO=Стиль=o;ETAPA=Етап=a;EXCESSO=Надлишок=o;FUNÇÃO=Функція=a;GARANTIA=Гарантія=a;LIMPEZA=Чистота=a',
  ].join(';'),
  C1: [
    'SOTAQUE=Акцент=o;ANALOGIA=Аналогія=a;ASPECTO=Аспект=o;AUTONOMIA=Автономія=a;AXIOMA=Аксіома=o;DECRETO=Декрет=o;DOUTRINA=Доктрина=a;EFEITO=Ефект=o;ELEMENTO=Елемент=o;EMPATIA=Емпатія=a',
    'FACULDADE=Факультет=a;HARMONIA=Гармонія=a;HIPÓTESE=Гіпотеза=a;INTEGRIDADE=Цілісність=a;INTUIÇÃO=Інтуїція=a;IRONIA=Іронія=a;CONTEXTO=Контекст=o;LÓGICA=Логіка=a;MÁXIMA=Максима=a;METÁFORA=Метафора=a',
    'OBJETIVO=Ціль=o;ÓTICA=Оптика=a;PARADIGMA=Парадигма=o;POÉTICA=Поетика=a;POTENCIAL=Потенціал=o;COTA=Квота=a;RADICAL=Радикальний;RESSONÂNCIA=Резонанс=a;RETÓRICA=Риторика=a;ESPECTRO=Спектр=o',
    'COERÊNCIA=Звʼязність=a;PREÂMBULO=Преамбула=o;CLAREZA=Ясність=a;DISTINÇÃO=Відзнака=a;PANORAMA=Панорама=o;AMBÍGUO=Двозначний;TENACIDADE=Стійкість=a;SINTAXE=Синтаксис=a;CONJETURA=Здогад=a;VIGOR=Енергія=o',
    'SUBTILEZA=Витонченість=a;ABSTRAÇÃO=Абстракція=a;COESÃO=Згуртованість=a;CONTRASTE=Контраст=o;EQUIDADE=Справедливість=a;IDIOMÁTICO=Ідіоматичний;LEGADO=Спадщина=o;NUANCE=Нюанс=a;PRESTÍGIO=Престиж=o;VERSÁTIL=Гнучкий',
  ].join(';'),
  XMAS: [
    'BOLA=Кулька=a;BOLO=Різдвяний пиріг=o;CARILHÃO=Передзвін=o;CHALÉ=Шале=o;CHAMINÉ=Камін=a;CHOCOLATE=Шоколад=o;CONTO=Казка=o;DECORAÇÃO=Декор=a;DEZEMBRO=Грудень=o;FAÍSCA=Іскра=a',
    'FLOCO=Сніжинка=o;GEADA=Іній=a;GUIRLANDA=Гірлянда=a;LANTERNA=Ліхтар=a;LENHA=Дрова=a;LUZES=Вогники=as;MEIA=Панчоха=a;PAZ=Мир=a;PRESÉPIO=Вертеп=o;RABANADA=Грінка=a',
    'REFEIÇÃO=Святкова трапеза=a;RENDEIRA=Оленятко=a;SINO=Дзвіночок=o;SONHO=Пундик=o;TERNO=Теплий;TESOURO=Скарб=o;TOUCA=Ковпак=o;VÉSPERA=Святвечір=a;VISCO=Омела=a;FITAS=Стрічки=as',
    'ABRAÇO=Обійми=o;AZEVINHO=Гостролист=o;BROA=Пряник=a;CALOR=Тепло=o;CHAMAS=Полумʼя=as;CREME=Крем=o;DOÇURA=Ніжність=a;ESTAÇÃO=Сезон=a;FOGUEIRA=Вогнище=a;MANTEIGA=Масло=a',
  ].join(';'),
  IT: [
    'ENDEREÇO=Адреса=o;ALGORITMO=Алгоритм=o;ARQUIVOS=Файли=os;BLOCO=Блок=o;CACHE=Кеш=o;CLIENTE=Клієнт=o;CONSOLE=Консоль=a;DADOS=Дані=os;EDITOR=Редактор=o;FÓRUM=Форум=o',
    'ÍNDICE=Індекс=o;PROGRAMA=Програма=o;MEMÓRIA=Памʼять=a;MENU=Меню=o;MODEM=Модем=o;BYTE=Байт=o;FERRAMENTA=Інструмент=a;PORTAL=Портал=o;PERFIL=Профіль=o;ROBÔ=Робот=o',
    'SCRIPT=Скрипт=o;MOUSE=Миша=a;ROTEADOR=Роутер=o;BINÁRIO=Двійковий;MATRIZ=Матриця=a;FORMATO=Формат=o;CIFRA=Шифр=a;CONTADOR=Лічильник=o;MÉTRICA=Метрика=a;SENSOR=Сенсор=o',
    'ETIQUETA=Мітка=a;PROXY=Проксі=o;DISCO=Диск=o;DRIVER=Драйвер=o;FLUXO=Потік=o;VERSÃO=Версія=a;TELA=Монітор=a;BACKUP=Резерв=o;BANNER=Банер=o;NUVENS=Хмари=as',
  ].join(';'),
  TRAVEL: [
    'AEROPORTO=Аеропорт=o;CHEGADA=Прибуття=a;ATLAS=Атлас=o;CABINE=Каюта=a;CANAL=Канал=o;CATEDRAL=Собор=a;BAÚ=Скриня=o;COLINA=Пагорб=a;CRUZEIRO=Круїз=o;PARTIDA=Відправлення=a',
    'DESERTO=Пустеля=o;ESCALA=Зупинка=a;FALÉSIA=Скеля=a;FIORDE=Фіорд=o;FRONTEIRA=Кордон=a;GELEIRA=Льодовик=o;LAGOA=Лагуна=a;OÁSIS=Оаза=o;PASSAGEM=Квиток=a;PASSAPORTE=Паспорт=o',
    'TRILHA=Стежка=a;POUSADA=Гостиниця=a;BAÍA=Затока=a;HORIZONTE=Горизонт=o;ROTEIRO=Маршрут=o;QUIOSQUE=Кіоск=o;MARINA=Марина=a;BARCO=Човен=o;PEDÁGIO=Мито=o;ABRIGO=Притулок=o',
    'VISITA=Візит=a;PONTO=Точка=o;ESTRADA=Шосе=a;TÚNEL=Тунель=o;VILAREJO=Село=o;LADEIRA=Схил=o;MIRANTE=Оглядовий=o;PRAÇA=Сквер=a;BÚSSOLAS=Компаси=as;MALA=Саквояж=a',
  ].join(';'),
  SCIENCE: [
    'ÁCIDO=Кислота=o;ÁLGEBRA=Алгебра=a;ÂNODO=Анод=o;EIXO=Вісь=o;BASE=Основа=a;CARBONO=Вуглець=o;CROMO=Хром=o;COSMOS=Космос=o;CRISTAL=Кристал=o;COBRE=Мідь=o',
    'DENSIDADE=Густина=a;ENZIMA=Фермент=a;FLUIDO=Рідина=o;FUSÃO=Синтез=a;GENOMA=Геном=o;GLOBO=Глобус=o;GRAVIDADE=Гравітація=a;HÉLIO=Гелій=o;ÍON=Іон=o;ISÓTOPO=Ізотоп=o',
    'METAL=Метал=o;MINERAL=Мінерал=o;MOLÉCULA=Молекула=a;NÊUTRON=Нейтрон=o;NÍQUEL=Нікель=o;ÓXIDO=Оксид=o;PRÓTON=Протон=o;ELÉTRON=Електрон=o;CÁTODO=Катод=o;LIGA=Сплав=a',
    'COBALTO=Кобальт=o;FLÚOR=Фтор=o;FOCO=Фокус=o;DIPOLO=Диполь=o;POLO=Полюс=o;ESPECTRO=Спектр=o;MAGNETO=Магніт=o;CHAMA=Полумʼя=a;ÁTOMOS=Атоми=os;RADAR=Радар=o',
  ].join(';'),
  BUSINESS: [
    'AÇÃO=Акція=a;AGÊNCIA=Агенція=a;AUDITORIA=Аудит=a;BÔNUS=Бонус=o;CAUÇÃO=Застава=a;COMÉRCIO=Торгівля=o;CONTRATO=Контракт=o;EMPREGO=Робота=o;EMPRESA=Фірма=a;EXPORTAÇÃO=Експорт=a',
    'FILIAL=Філія=a;FINANÇAS=Фінанси=as;GARANTIA=Гарантія=a;MARGEM=Маржа=a;PATENTE=Патент=a;PREJUÍZO=Збиток=o;RECIBO=Квитанція=o;CAIXA=Каса=a;CHEQUE=Чек=o;CORRETORA=Брокер=a',
    'DÉFICIT=Дефіцит=o;DIVIDENDO=Дивіденд=o;PRAZO=Строк=o;FALÊNCIA=Банкрутство=a;PACOTE=Пакет=o;TARIFA=Тариф=a;GANHO=Заробіток=o;BALCÃO=Стійка=o;RECEITA=Дохід=a;JUROS=Відсотки=os',
    'TAXA=Збір=a;COTAS=Паї=as;CÂMBIO=Обмін=o;RENDA=Прибуток=a;PATRIMÔNIO=Актив=o;DESCONTO=Знижка=o;FUSÃO=Злиття=a;PARCEIRO=Колега=o;CARGO=Посада=o;OFÍCIO=Ремесло=o',
  ].join(';'),
  FOOD: [
    'DAMASCO=Абрикос=o;ABACAXI=Ананас=o;MANJERICÃO=Базилік=o;CACAU=Какао=o;CENOURA=Морква=a;CREME=Вершки=o;PANQUECA=Млинець=a;TÂMARA=Фінік=a;ESPECIARIA=Спеція=a;FARINHA=Борошно=a',
    'FIGO=Інжир=o;MORANGO=Полуниця=o;FEIJÃO=Квасоля=o;MANGA=Манго=a;MELÃO=Диня=o;HORTELÃ=Мʼята=a;MOSTARDA=Гірчиця=a;AZEITONA=Оливка=a;PIMENTA=Перець=a;AMEIXA=Слива=a',
    'ESPINAFRE=Шпинат=o;CORDEIRO=Баранина=o;ALHO=Часник=o;ALCACHOFRA=Артишок=a;ASPARGO=Спаржа=o;ABACATE=Авокадо=o;BIFE=Яловичина=o;BRÓCOLIS=Броколі=o;PATO=Качка=o;AIPO=Селера=o',
    'PEPINO=Огірок=o;CARANGUEJO=Краб=o;CAMARÃO=Креветка=o;FUNCHO=Фенхель=o;FRAMBOESA=Малина=a;GENGIBRE=Імбир=o;LAGOSTA=Омар=a;ALFACE=Латук=a;CHÁ=Чай=o;AMÊNDOA=Мигдаль=a',
  ].join(';'),
  NATURE: [
    'ALGA=Водорість=a;BÉTULA=Береза=a;CASTOR=Бобер=o;CORAL=Корал=o;SAPO=Ропуха=o;CISNE=Лебідь=o;GOLFINHO=Дельфін=o;DUNA=Дюна=a;BORDO=Клен=o;FALCÃO=Сокіл=o',
    'SAMAMBAIA=Папороть=a;LAGARTIXA=Ящірка=a;BOLOTA=Жолудь=a;CORUJA=Сова=a;LEBRES=Зайці=as;MUSGO=Мох=o;BORBOLETA=Метелик=a;PINHO=Сосна=o;RAPOSA=Лис=a;TARTARUGA=Черепаха=a',
    'ACÁCIA=Акація=a;ALBATROZ=Альбатрос=o;BISÃO=Бізон=o;TEXUGO=Борсук=o;ARBUSTO=Кущ=o;CARDO=Будяк=o;CORVO=Ворон=o;COIOTE=Койот=o;CIPRESTE=Кипарис=o;ESQUILO=Білка=o',
    'GAZELA=Газель=a;RÃ=Жаба=a;ANDORINHA=Ластівка=a;JUNCO=Очерет=o;LONTRA=Видра=a;MEDUSA=Медуза=a;TIGRE=Тигр=o;VEADO=Олень=o;CARVALHO=Дуб=o;TRONCO=Стовбур=o',
  ].join(';'),
  MEDICINE: [
    'ALERGIA=Алергія=a;AMPOLA=Ампула=a;ANEMIA=Анемія=a;ANGINA=Ангіна=a;ARTÉRIA=Артерія=a;ASMA=Астма=a;BÁLSAMO=Бальзам=o;BOCA=Рот=a;COTOVELO=Лікоть=o;CRÂNIO=Череп=o',
    'DEDO=Палець=o;FÍGADO=Печінка=o;JOELHO=Коліно=o;QUADRIL=Стегно=o;BOCHECHA=Щока=a;LÁBIO=Губа=o;MÚSCULO=Мʼяз=o;ORELHA=Вухо=a;REMÉDIO=Ліки=o;COSTAS=Спина=as',
    'TESTA=Чоло=a;QUEIXO=Підборіддя=o;PESCOÇO=Шия=o;OMBRO=Плече=o;PUNHO=Запʼястя=o;TORNOZELO=Щиколотка=o;CALCANHAR=Пʼята=o;UNHA=Ніготь=a;BAÇO=Селезінка=o;RIM=Нирка=o',
    'ESTÔMAGO=Шлунок=o;BRÔNQUIO=Бронх=o;CURA=Лікування=a;CURATIVO=Повʼязка=o;SERINGA=Шприц=a;BRAÇO=Рука=o;PERNA=Нога=a;GARGANTA=Горло=a;BARRIGA=Живіт=a;CINTURA=Талія=a',
  ].join(';'),
  ART: [
    'AQUARELA=Акварель=a;ÁRIA=Арія=a;ARTISTA=Митець=o;ATELIÊ=Ательє=o;BALÉ=Балет=o;BARROCO=Бароко=o;BAIXO=Бас=o;BRONZE=Бронза=o;MOLDURA=Рама=a;CANTO=Спів=o',
    'PALHAÇO=Клоун=o;COLAGEM=Колаж=a;DESENHO=Малюнок=o;DUETO=Дует=o;ECO=Луна=o;ELEGIA=Елегія=a;ESMALTE=Емаль=o;ENSAIO=Есе=o;FÁBULA=Байка=a;FLAUTA=Флейта=a',
    'FUGA=Фуга=a;GRAVURA=Гравюра=a;HARPA=Арфа=a;ÍCONE=Ікона=o;LIRA=Ліра=a;PASTEL=Пастель=o;LÁPIS=Олівець=o;ESTAMPA=Естамп=a;FACHADA=Фасад=a;GUACHE=Гуаш=o',
    'OBOÉ=Гобой=o;ALAÚDE=Лютня=o;MÁRMORE=Мармур=o;MÁSCARA=Маска=a;MOTIVO=Мотив=o;PALETA=Палітра=a;TEXTURA=Текстура=a;RIMA=Рима=a;SOMBRAS=Тіні=as;VERSO=Рядок=o',
  ].join(';'),
  HISTORY: [
    'ABADIA=Абатство=a;ANCESTRAL=Предок=o;ÂNCORA=Якір=a;EXÉRCITO=Армія=o;ARMADURA=Обладунок=a;ESTANDARTE=Стяг=o;BARÃO=Барон=o;BASTIÃO=Бастіон=o;BRASÃO=Герб=o;CIDADELA=Цитадель=a',
    'ADAGA=Кинджал=a;BANDEIRA=Прапор=a;FORTE=Форт=o;GALÉ=Галера=a;LEGADO=Спадок=o;ARAUTO=Герольд=o;ALIANÇA=Союз=a;ARMADA=Армада=a;ELMO=Шолом=o;BIGA=Колісниця=a',
    'TORREÃO=Донжон=o;ESCUDEIRO=Зброєносець=o;FEUDO=Фʼєф=o;FORTALEZA=Фортеця=a;FUNDA=Праща=a;GRAÇA=Милість=a;SOLAR=Маєток=o;MONARCA=Монарх=o;NOBRE=Шляхтич=o;FARAÓ=Фараон=o',
    'RELÍQUIA=Реліквія=a;SERVO=Кріпак=o;CAVALEIRO=Лицар=o;EMBLEMA=Знак=o;GLÁDIO=Меч=o;PRÍNCIPE=Князь=o;BATALHA=Битва=a;CRUZADA=Похід=a;CORRENTE=Ланцюг=a;TÚMULO=Гробниця=o',
  ].join(';'),
  EMOTIONS: [
    'AFETO=Прихильність=o;AMIZADE=Дружба=a;ANGÚSTIA=Тривога=a;ARDENTE=Палкий;RECEIO=Боязнь=o;ESPERANÇA=Надія=a;ESTIMA=Повага=a;FÚRIA=Лють=a;GRAÇA=Грація=a;ÓDIO=Ненависть=o',
    'HUMOR=Настрій=o;IDÍLIO=Ідилія=o;CIÚME=Ревнощі=o;LAMENTO=Скарга=o;DESPREZO=Зневага=o;PENA=Жаль=a;PESAR=Шкода=o;SABEDORIA=Мудрість=a;SURPRESA=Сюрприз=a;TERROR=Жах=o',
    'VIRTUDE=Чеснота=a;ZELO=Запал=o;ABATIDO=Пригнічений;ENCANTO=Захоплення=o;AMARGURA=Гіркота=a;AUDÁCIA=Зухвалість=a;CARIDADE=Милосердя=a;CLEMÊNCIA=Поблажливість=a;CONFORTO=Комфорт=o;DESDÉM=Презирство=o',
    'EMOÇÕES=Емоції=as;NOJO=Огида=o;PRUDÊNCIA=Обачність=a;CALOROSO=Щирий;CORAÇÃO=Душа=o;CORAGEM=Відвага=a;FELICIDADE=Щастя=a;VONTADE=Воля=a;MÁGOA=Смуток=a;AFEIÇÃO=Теплота=a',
  ].join(';'),
  SPORT: [
    'ARENA=Арена=a;CAMPO=Поле=o;GOLPE=Удар=o;DÉRBI=Дербі=o;DISCO=Диск=o;DUELO=Дуель=o;ESGRIMA=Фехтування=a;LUVA=Рукавиця=a;GOLFE=Гольф=o;HALTERE=Гантель=o',
    'PISTA=Доріжка=a;RALI=Ралі=o;PLACAR=Рахунок=o;BASQUETE=Баскетбол=o;CAVALO=Кінь=o;CIRCUITO=Траса=o;TREINADOR=Тренер=o;ETAPA=Етап=a;FLORETE=Рапіра=o;TRIBUNA=Трибуна=a',
    'JÓQUEI=Жокей=o;LUTA=Боротьба=a;MARATONA=Марафон=a;LÍDER=Лідер=o;PATIM=Ковзан=o;ESTAFETA=Естафета=a;RÂGUEBI=Регбі=o;VELOCIDADE=Швидкість=a;RECORDE=Рекорд=o;CHUTE=Удар ногою=o',
    'TRAVE=Перекладина=a;PASSE=Пас=o;PLACARES=Рахунки=os;SPRINT=Спринт=o;VOLTA=Коло=a;CORREDOR=Бігун=o;GOLAÇO=Шедевр-гол=o;TROFÉU=Трофей=o;PENALIDADE=Пенальті=a;PARTIDA=Матч=a',
  ].join(';'),
  EXPERT: [
    'ABISMO=Безодня=o;ÉGIDE=Егіда=a;ALEGORIA=Алегорія=a;AMULETO=Амулет=o;ANAGRAMA=Анаграма=o;AFORISMO=Афоризм=o;AURA=Аура=a;CÁLICE=Чаша=o;LABIRINTO=Лабіринт=o;DIADEMA=Діадема=o',
    'ECLIPSE=Затемнення=o;EPITÁFIO=Епітафія=o;EQUINÓCIO=Рівнодення=o;EREMITA=Пустельник=o;ÉTER=Ефір=o;FANTASMA=Фантом=o;GÊNIO=Геній=o;GNOSE=Гнозис=a;GRAAL=Грааль=o;HINO=Гімн=o',
    'MIRAGEM=Міраж=a;ALQUIMISTA=Алхімік=o;APOLOGIA=Апологія=a;ASTRAL=Астральний;AUGÚRIO=Передвістя=o;CRISTALINO=Кришталевий;ELEMENTAL=Стихійний;EMPÍREO=Емпірей=o;ERUDITO=Ерудит=o;ETÉREO=Ефірний',
    'ÍCARO=Ікар=o;FÊNIX=Фенікс=a;HERÁLDICA=Геральдика=a;MISTÉRIO=Містерія=o;SOBERANO=Суверенний;SOLSTÍCIO=Сонцестояння=o;TALISMÃ=Талісман=o;ORÁCULO=Віщун=o;CRÔNICAS=Хроніки=as;MAGNÂNIMO=Великодушний',
  ].join(';'),
};
