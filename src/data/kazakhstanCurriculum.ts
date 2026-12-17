import { Subject, Topic, Language } from '../types';

export interface GradeConfig {
  id: string; // e.g. "5 класс"
  name: {
    ru: string;
    kz: string;
    en: string;
  };
  levelRu: string; // "Основная школа (5-6 классы)"
  levelKz: string; // "Негізгі орта мектеп (5-6 сынып)"
  levelEn: string; // "Middle School (Grades 5-6)"
  focusRu: string;
  focusKz: string;
  focusEn: string;
  pedagogicalPromptRu: string;
  pedagogicalPromptKz: string;
  subjects: Subject[];
  defaultTopics: Omit<Topic, 'id' | 'date' | 'reviewCount'>[];
  aiQuickPrompts: {
    ru: string[];
    kz: string[];
    en: string[];
  };
}

export const KAZAKHSTAN_GRADES: GradeConfig[] = [
  // ==========================================
  // 5 КЛАСС / 5-СЫНЫП
  // ==========================================
  {
    id: '5 класс',
    name: {
      ru: '5 класс',
      kz: '5-сынып',
      en: 'Grade 5',
    },
    levelRu: 'Негізгі мектепке бейімделу (5-сынып)',
    levelKz: 'Негізгі орта білімге бейімделу',
    levelEn: 'Middle School Entry (Grade 5)',
    focusRu: 'Математика (дроби, проценты), Жаратылыстану, История Казахстана, Цифровая грамотность',
    focusKz: 'Математика (бөлшектер, пайыздар), Жаратылыстану, Қазақстан тарихы, Цифрлық сауаттылық',
    focusEn: 'Mathematics (fractions), Natural Science, History of Kazakhstan, Digital Literacy',
    pedagogicalPromptRu:
      'Ученик учится в 5 КЛАССЕ школы Казахстана. ОБЪЯСНЯЙ МАКСИМАЛЬНО ПРОСТО, ДОБРОЖЕЛАТЕЛЬНО И НАГЛЯДНО! Используй жизненные аналогии (пицца, яблоки, весы, путешествия), разбивай решение на короткие простые шаги. Избегай громоздких вузовских формул и абстрактных рассуждений. Хвали за стремление учиться!',
    pedagogicalPromptKz:
      'Оқушы Қазақстан мектебінің 5-СЫНЫБЫНДА оқиды. ТҮСІНДІРМЕНІ БАЛАҒА ЫҢҒАЙЛЫ, ЖЕҢІЛ ӘРІ ҚЫЗЫҚТЫ ЕТІП ЖАСА! Күнделікті өмірден мысалдар келтір (алма, бәліш, қадамдар), күрделі терминдерді қарапайым сөзбен жеткіз. Оқуға деген қызығушылығын арттыр!',
    subjects: [
      {
        id: 'sub-g5-math',
        code: 'MATH-5',
        name: { ru: 'Математика (5 класс)', kz: 'Математика (5-сынып)', en: 'Mathematics (Grade 5)' },
        color: '#4F46E5',
        icon: 'Sigma',
        isDefault: true,
      },
      {
        id: 'sub-g5-sci',
        code: 'SCI-5',
        name: { ru: 'Естествознание (Жаратылыстану)', kz: 'Жаратылыстану (5-сынып)', en: 'Natural Science' },
        color: '#16A34A',
        icon: 'Compass',
        isDefault: true,
      },
      {
        id: 'sub-g5-kzh',
        code: 'KZ-H5',
        name: { ru: 'История Казахстана (рассказы)', kz: 'Қазақстан тарихы (5-сынып)', en: 'History of Kazakhstan' },
        color: '#D97706',
        icon: 'Landmark',
        isDefault: true,
      },
      {
        id: 'sub-g5-kzl',
        code: 'KZ-L5',
        name: { ru: 'Казахский язык и литература', kz: 'Қазақ тілі мен әдебиеті', en: 'Kazakh Language' },
        color: '#0D9488',
        icon: 'BookOpenText',
        isDefault: true,
      },
      {
        id: 'sub-g5-rul',
        code: 'RU-L5',
        name: { ru: 'Русский язык и литература', kz: 'Орыс тілі мен әдебиеті', en: 'Russian Language' },
        color: '#64748B',
        icon: 'BookMarked',
        isDefault: true,
      },
      {
        id: 'sub-g5-eng',
        code: 'ENG-5',
        name: { ru: 'Английский язык (English)', kz: 'Ағылшын тілі (5-сынып)', en: 'English Language' },
        color: '#2563EB',
        icon: 'Languages',
        isDefault: true,
      },
      {
        id: 'sub-g5-inf',
        code: 'INF-5',
        name: { ru: 'Цифровая грамотность (Информатика)', kz: 'Цифрлық сауаттылық (Информатика)', en: 'Digital Literacy' },
        color: '#0891B2',
        icon: 'Code2',
        isDefault: true,
      },
    ],
    defaultTopics: [],
    aiQuickPrompts: {
      ru: [
        'Как легко складывать обыкновенные дроби с разными знаменателями?',
        'Как переводить десятичную дробь в обыкновенную и обратно?',
        'Объясни, кто такие саки и чем прославился «Золотой человек»?',
        'Что такое экосистема и почему важно беречь природу Казахстана?',
        'Как найти процент от числа (например, 20% от 1500 тенге)?',
      ],
      kz: [
        'Бөлімдері әртүрлі жай бөлшектерді қалай тез қосуға болады?',
        'Ондық бөлшектерді көбейту мен бөлу ережесін түсіндірші',
        'Сақтар кімдер және Томирис патшайым туралы әңгімелеп берші',
        'Күн жүйесіндегі ғаламшарлар және Жердің құрылысы',
        'Санның пайызын қалай табады (мысалы 1500 теңгенің 20%-ы)?',
      ],
      en: [
        'How to add fractions with different denominators easily?',
        'Explain how to calculate percentages with real money examples',
        'Who were the Saka people and the Golden Man of Kazakhstan?',
        'What are the planets in our solar system and the layers of Earth?',
      ],
    },
  },

  // ==========================================
  // 6 КЛАСС / 6-СЫНЫП
  // ==========================================
  {
    id: '6 класс',
    name: {
      ru: '6 класс',
      kz: '6-сынып',
      en: 'Grade 6',
    },
    levelRu: 'Базовая математика и начала наук (6 класс)',
    levelKz: 'Негізгі математика және ғылым бастамалары',
    levelEn: 'Middle School (Grade 6)',
    focusRu: 'Пропорции, рациональные числа (плюс и минус), Линейные уравнения, Средневековый Казахстан',
    focusKz: 'Пропорция, рационал сандар (оң және теріс), Сызықтық теңдеулер, Орта ғасырлық Қазақстан',
    focusEn: 'Proportions, negative numbers, linear equations, medieval history',
    pedagogicalPromptRu:
      'Ученик учится в 6 КЛАССЕ школы Казахстана. Сфокусируйся на понятном переходе к абстрактным концепциям: отрицательные числа, координатная прямая, пропорции и линейные уравнения. Объясняй правила знаков (+ и -) наглядно с температурой или долгом/балансом.',
    pedagogicalPromptKz:
      'Оқушы Қазақстан мектебінің 6-СЫНЫБЫНДА оқиды. Оң және теріс сандар, пропорция, қарапайым сызықтық теңдеулерді түсінікті тілмен түсіндір. Белгілер (+ және -) ережелерін ауа райы немесе баланс арқылы көрсет.',
    subjects: [
      {
        id: 'sub-g6-math',
        code: 'MATH-6',
        name: { ru: 'Математика (6 класс)', kz: 'Математика (6-сынып)', en: 'Mathematics (Grade 6)' },
        color: '#4F46E5',
        icon: 'Sigma',
        isDefault: true,
      },
      {
        id: 'sub-g6-sci',
        code: 'SCI-6',
        name: { ru: 'Естествознание (6 класс)', kz: 'Жаратылыстану (6-сынып)', en: 'Natural Science' },
        color: '#16A34A',
        icon: 'Compass',
        isDefault: true,
      },
      {
        id: 'sub-g6-kzh',
        code: 'KZ-H6',
        name: { ru: 'История Казахстана (Средневековье)', kz: 'Қазақстан тарихы (Орта ғасырлар)', en: 'History of Kazakhstan' },
        color: '#D97706',
        icon: 'Landmark',
        isDefault: true,
      },
      {
        id: 'sub-g6-wh',
        code: 'WH-6',
        name: { ru: 'Всемирная история (Рыцари, Византия)', kz: 'Дүниежүзі тарихы (6-сынып)', en: 'World History' },
        color: '#EA580C',
        icon: 'Globe',
        isDefault: true,
      },
      {
        id: 'sub-g6-inf',
        code: 'INF-6',
        name: { ru: 'Информатика (Python негіздері)', kz: 'Информатика (6-сынып)', en: 'Computer Science' },
        color: '#0891B2',
        icon: 'Code2',
        isDefault: true,
      },
      {
        id: 'sub-g6-kzl',
        code: 'KZ-L6',
        name: { ru: 'Казахский язык и литература', kz: 'Қазақ тілі мен әдебиеті', en: 'Kazakh Language' },
        color: '#0D9488',
        icon: 'BookOpenText',
        isDefault: true,
      },
      {
        id: 'sub-g6-eng',
        code: 'ENG-6',
        name: { ru: 'Английский язык (English)', kz: 'Ағылшын тілі (6-сынып)', en: 'English Language' },
        color: '#2563EB',
        icon: 'Languages',
        isDefault: true,
      },
    ],
    defaultTopics: [],
    aiQuickPrompts: {
      ru: [
        'Как не путаться в знаках при сложении и умножении отрицательных чисел?',
        'Как решать пропорции методом крест-накрест?',
        'Объясни перенос слагаемых при решении уравнений вида 3x - 5 = 2x + 7',
        'Какую роль играл Великий Шёлковый путь для городов Отрар и Тараз?',
      ],
      kz: [
        'Оң және теріс сандарды қосқанда және көбейткенде таңбаларды қалай шатастырмау керек?',
        'Пропорцияның негізгі қасиетін қолданып белгісізді қалай табамыз?',
        'Сызықтық теңдеулерді шешу (3x - 5 = 2x + 7) алгоритмін көрсетші',
        'Ұлы Жібек жолының Қазақстан қалалары үшін маңызы қандай болды?',
      ],
      en: [
        'How to work with negative numbers without confusing signs?',
        'How to solve proportions and linear equations step by step?',
        'What was the role of the Silk Road in Kazakhstan cities?',
      ],
    },
  },

  // ==========================================
  // 7 КЛАСС / 7-СЫНЫП (СТАРТ ТОЧНЫХ НАУК)
  // ==========================================
  {
    id: '7 класс',
    name: {
      ru: '7 класс',
      kz: '7-сынып',
      en: 'Grade 7',
    },
    levelRu: 'Старт профильных предметов: Алгебра, Геометрия, Физика, Химия, Биология',
    levelKz: 'Бейіндік пәндер бастауы: Алгебра, Геометрия, Физика, Химия, Биология',
    levelEn: 'Specialized Subjects Entry (Grade 7)',
    focusRu: 'Формулы сокращенного умножения, признаки равенства треугольников, Механика и давление, Закон Гука',
    focusKz: 'Қысқаша көбейту формулалары, үшбұрыштар теңдігі, Механика және қысым, Гук заңы',
    focusEn: 'Algebraic identities, triangles, kinematics, density, pressure, Hooke’s law',
    pedagogicalPromptRu:
      'Ученик учится в 7 КЛАССЕ школы Казахстана. Здесь впервые разделяются Алгебра и Геометрия, начинается Физика и Химия. Обязательно объясняй физический смысл формул (v = s/t, p = F/S, ρ = m/V), единицы измерения СИ и пошаговые доказательства в геометрии!',
    pedagogicalPromptKz:
      'Оқушы Қазақстан мектебінің 7-СЫНЫБЫНДА оқиды. Мұнда Алгебра, Геометрия, Физика, Химия бөлек пән ретінде басталады. Формулалардың физикалық мағынасын, ХБЖ (СИ) бірліктерін және геометриялық дәлелдеулерді анық көрсет!',
    subjects: [
      { id: 'sub-g7-alg', code: 'ALG-7', name: { ru: 'Алгебра (7 класс)', kz: 'Алгебра (7-сынып)', en: 'Algebra 7' }, color: '#4F46E5', icon: 'Sigma', isDefault: true },
      { id: 'sub-g7-geo', code: 'GEO-7', name: { ru: 'Геометрия (7 класс)', kz: 'Геометрия (7-сынып)', en: 'Geometry 7' }, color: '#2563EB', icon: 'Triangle', isDefault: true },
      { id: 'sub-g7-phy', code: 'PHY-7', name: { ru: 'Физика (7 класс)', kz: 'Физика (7-сынып)', en: 'Physics 7' }, color: '#7C3AED', icon: 'Atom', isDefault: true },
      { id: 'sub-g7-chm', code: 'CHM-7', name: { ru: 'Химия (7 класс)', kz: 'Химия (7-сынып)', en: 'Chemistry 7' }, color: '#059669', icon: 'FlaskConical', isDefault: true },
      { id: 'sub-g7-bio', code: 'BIO-7', name: { ru: 'Биология (7 класс)', kz: 'Биология (7-сынып)', en: 'Biology 7' }, color: '#16A34A', icon: 'Dna', isDefault: true },
      { id: 'sub-g7-geog', code: 'GEOG-7', name: { ru: 'География (7 класс)', kz: 'География (7-сынып)', en: 'Geography 7' }, color: '#0284C7', icon: 'Compass', isDefault: true },
      { id: 'sub-g7-kzh', code: 'KZ-H7', name: { ru: 'История Казахстана (Казахское ханство)', kz: 'Қазақстан тарихы (Қазақ хандығы)', en: 'History of Kazakhstan' }, color: '#D97706', icon: 'Landmark', isDefault: true },
      { id: 'sub-g7-inf', code: 'INF-7', name: { ru: 'Информатика (Python: циклы)', kz: 'Информатика (Python циклі)', en: 'Computer Science' }, color: '#0891B2', icon: 'Code2', isDefault: true },
      { id: 'sub-g7-kzl', code: 'KZ-L7', name: { ru: 'Казахский язык и литература', kz: 'Қазақ тілі мен әдебиеті', en: 'Kazakh Language' }, color: '#0D9488', icon: 'BookOpenText', isDefault: true },
      { id: 'sub-g7-eng', code: 'ENG-7', name: { ru: 'Английский язык (English)', kz: 'Ағылшын тілі', en: 'English' }, color: '#3B82F6', icon: 'Languages', isDefault: true },
    ],
    defaultTopics: [],
    aiQuickPrompts: {
      ru: [
        'Как быстро запомнить формулы сокращенного умножения (a + b)² и (a - b)(a + b)?',
        'Объясни 3 признака равенства треугольников с простыми чертежами',
        'Как правильно решать задачи по физике на плотность ρ = m / V и давление?',
        'Как образовалось Казахское ханство и почему важны ханы Керей и Жанибек?',
      ],
      kz: [
        'Қысқаша көбейту формулаларын қалай оңай жаттап алуға болады?',
        'Үшбұрыштардың теңдігінің 3 белгісін мысалдармен түсіндірші',
        'Тығыздық пен қысымға есептер шығару тәсілдері (ХБЖ жүйесімен)',
        'Қазақ хандығының құрылуы (Керей мен Жәнібек, 1465 жыл) туралы конспект',
      ],
      en: [
        'Explain algebraic identities (a + b)^2 and difference of squares with examples',
        'Explain the 3 triangle congruence postulates clearly',
        'How to calculate density and hydrostatic pressure in physics?',
      ],
    },
  },

  // ==========================================
  // 8 КЛАСС / 8-СЫНЫП
  // ==========================================
  {
    id: '8 класс',
    name: {
      ru: '8 класс',
      kz: '8-сынып',
      en: 'Grade 8',
    },
    levelRu: 'Углубление: Квадратные уравнения, Теорема Пифагора, Тепловые явления и Электричество',
    levelKz: 'Квадрат теңдеулер, Пифагор теоремасы, Жылу құбылыстары және Электр тогы',
    levelEn: 'Intermediate High School (Grade 8)',
    focusRu: 'Дискриминант, теорема Виета, закон Ома, количество теплоты Q = cmΔt, анатомия человека',
    focusKz: 'Дискриминант, Виет теоремасы, Ом заңы, жылу мөлшері Q = cmΔt, адам анатомиясы',
    focusEn: 'Quadratic equations, Pythagorean theorem, thermodynamics, Ohm’s law',
    pedagogicalPromptRu:
      'Ученик учится в 8 КЛАССЕ школы Казахстана. Акцент на строгий расчет: дискриминант (D = b² - 4ac), закон Ома (I = U/R), формулы теплоты (Q = cmΔt, Q = λm) и теорему Пифагора. Требуй аккуратной записи «Дано/Найти/Решение»!',
    pedagogicalPromptKz:
      'Оқушы Қазақстан мектебінің 8-СЫНЫБЫНДА оқиды. Квадрат теңдеулерді шешу (дискриминант, Виет), Ом заңы (I = U/R), жылу мөлшері формулалары және Пифагор теоремасын анық талда. «Берілгені / Формула / Шешуі» ретін сақта!',
    subjects: [
      { id: 'sub-g8-alg', code: 'ALG-8', name: { ru: 'Алгебра (8 класс)', kz: 'Алгебра (8-сынып)', en: 'Algebra 8' }, color: '#4F46E5', icon: 'Sigma', isDefault: true },
      { id: 'sub-g8-geo', code: 'GEO-8', name: { ru: 'Геометрия (8 класс)', kz: 'Геометрия (8-сынып)', en: 'Geometry 8' }, color: '#2563EB', icon: 'Triangle', isDefault: true },
      { id: 'sub-g8-phy', code: 'PHY-8', name: { ru: 'Физика (8 класс)', kz: 'Физика (8-сынып)', en: 'Physics 8' }, color: '#7C3AED', icon: 'Atom', isDefault: true },
      { id: 'sub-g8-chm', code: 'CHM-8', name: { ru: 'Химия (8 класс)', kz: 'Химия (8-сынып)', en: 'Chemistry 8' }, color: '#059669', icon: 'FlaskConical', isDefault: true },
      { id: 'sub-g8-bio', code: 'BIO-8', name: { ru: 'Биология (Анатомия человека)', kz: 'Биология (Адам анатомиясы)', en: 'Biology 8' }, color: '#16A34A', icon: 'Dna', isDefault: true },
      { id: 'sub-g8-geog', code: 'GEOG-8', name: { ru: 'География Казахстана', kz: 'Қазақстан физикалық географиясы', en: 'Geography' }, color: '#0284C7', icon: 'Compass', isDefault: true },
      { id: 'sub-g8-kzh', code: 'KZ-H8', name: { ru: 'История Казахстана (XVIII-XIX вв.)', kz: 'Қазақстан тарихы (XVIII-XIX ғғ.)', en: 'History of Kazakhstan' }, color: '#D97706', icon: 'Landmark', isDefault: true },
      { id: 'sub-g8-inf', code: 'INF-8', name: { ru: 'Информатика (Базы данных, Python)', kz: 'Информатика (8-сынып)', en: 'Computer Science' }, color: '#0891B2', icon: 'Code2', isDefault: true },
      { id: 'sub-g8-kzl', code: 'KZ-L8', name: { ru: 'Казахский язык и литература', kz: 'Қазақ тілі мен әдебиеті', en: 'Kazakh Language' }, color: '#0D9488', icon: 'BookOpenText', isDefault: true },
      { id: 'sub-g8-eng', code: 'ENG-8', name: { ru: 'Английский язык (English)', kz: 'Ағылшын тілі', en: 'English' }, color: '#3B82F6', icon: 'Languages', isDefault: true },
    ],
    defaultTopics: [],
    aiQuickPrompts: {
      ru: [
        'Как быстро решать квадратные уравнения по теореме Виета без дискриминанта?',
        'Разбери типовую задачу на уравнение теплового баланса Q = cm(t₂ - t₁)',
        'Как находить общее сопротивление при параллельном и последовательном соединении проводников?',
        'Объясни понятие количества вещества и формулу n = m / M с примерами',
      ],
      kz: [
        'Виет теоремасы бойынша квадрат теңдеулердің түбірлерін ауызша қалай табуға болады?',
        'Жылу балансы теңдеуіне күрделі есепті қалай шығарамыз?',
        'Өткізгіштерді тізбектей және параллель қосқанда жалпы кедергіні табу тәсілі',
        'Зат мөлшері (моль) және n = m / M формуласын химиялық есеппен түсіндірші',
      ],
      en: [
        'How to quickly solve quadratic equations using Vieta’s formulas?',
        'Explain heat capacity formula Q = mcΔT with step by step problems',
        'How to calculate equivalent resistance in series and parallel circuits?',
      ],
    },
  },

  // ==========================================
  // 9 КЛАСС / 9-СЫНЫП (ПОДГОТОВКА К ГОСЭКЗАМЕНАМ)
  // ==========================================
  {
    id: '9 класс',
    name: {
      ru: '9 класс',
      kz: '9-сынып',
      en: 'Grade 9',
    },
    levelRu: 'Финал основной школы: Подготовка к ГОС-экзаменам 9 класса',
    levelKz: 'Негізгі мектеп аяқталуы: 9-сынып мемлекеттік емтиханына дайындық',
    levelEn: 'Graduation from Basic School (Grade 9)',
    focusRu: 'Прогрессии, тригонометрия, законы Ньютона, органическая химия, Основы права',
    focusKz: 'Прогрессиялар, тригонометрия, Ньютон заңдары, органикалық химия, Құқық негіздері',
    focusEn: 'Progressions, trigonometry, Newton’s laws, momentum, basic organic chemistry',
    pedagogicalPromptRu:
      'Ученик учится в 9 КЛАССЕ школы Казахстана. ОСОБЫЙ ФОКУС: подготовка к государственным выпускным экзаменам 9 класса (математика, казахский/русский языки, предмет по выбору). Давай разборы экзаменационных билетов, строгие критерии оценивания и типовые задания СОР/СОЧ.',
    pedagogicalPromptKz:
      'Оқушы Қазақстан мектебінің 9-СЫНЫБЫНДА оқиды. БАСТЫ НАЗАР: 9-сынып мемлекеттік қорытынды аттестаттау емтихандарына (математика, тілдер, таңдау пәні) дайындық. Емтихандық есептердің шешімін, балл қою критерийлерін нақты көрсет!',
    subjects: [
      { id: 'sub-g9-alg', code: 'ALG-9', name: { ru: 'Алгебра (9 класс)', kz: 'Алгебра (9-сынып)', en: 'Algebra 9' }, color: '#4F46E5', icon: 'Sigma', isDefault: true },
      { id: 'sub-g9-geo', code: 'GEO-9', name: { ru: 'Геометрия (9 класс)', kz: 'Геометрия (9-сынып)', en: 'Geometry 9' }, color: '#2563EB', icon: 'Triangle', isDefault: true },
      { id: 'sub-g9-phy', code: 'PHY-9', name: { ru: 'Физика (Динамика, Законы Ньютона)', kz: 'Физика (Динамика, Ньютон заңдары)', en: 'Physics 9' }, color: '#7C3AED', icon: 'Atom', isDefault: true },
      { id: 'sub-g9-chm', code: 'CHM-9', name: { ru: 'Химия (Электролиты, металлы)', kz: 'Химия (Электролиттік диссоциация)', en: 'Chemistry 9' }, color: '#059669', icon: 'FlaskConical', isDefault: true },
      { id: 'sub-g9-bio', code: 'BIO-9', name: { ru: 'Биология (Генетика, клетка)', kz: 'Биология (Генетика негіздері)', en: 'Biology 9' }, color: '#16A34A', icon: 'Dna', isDefault: true },
      { id: 'sub-g9-geog', code: 'GEOG-9', name: { ru: 'Экономическая география РК', kz: 'Қазақстанның экономикалық географиясы', en: 'Geography 9' }, color: '#0284C7', icon: 'Compass', isDefault: true },
      { id: 'sub-g9-law', code: 'LAW-9', name: { ru: 'Основы права (9 класс)', kz: 'Құқық негіздері (9-сынып)', en: 'Fundamentals of Law' }, color: '#9333EA', icon: 'Scale', isDefault: true },
      { id: 'sub-g9-kzh', code: 'KZ-H9', name: { ru: 'История Казахстана (XX век)', kz: 'Қазақстан тарихы (XX ғасыр)', en: 'History of Kazakhstan' }, color: '#D97706', icon: 'Landmark', isDefault: true },
      { id: 'sub-g9-inf', code: 'INF-9', name: { ru: 'Информатика (Web, Python)', kz: 'Информатика (9-сынып)', en: 'Computer Science' }, color: '#0891B2', icon: 'Code2', isDefault: true },
      { id: 'sub-g9-kzl', code: 'KZ-L9', name: { ru: 'Казахский язык и литература', kz: 'Қазақ тілі мен әдебиеті', en: 'Kazakh Language' }, color: '#0D9488', icon: 'BookOpenText', isDefault: true },
      { id: 'sub-g9-eng', code: 'ENG-9', name: { ru: 'Английский язык (English)', kz: 'Ағылшын тілі', en: 'English' }, color: '#3B82F6', icon: 'Languages', isDefault: true },
    ],
    defaultTopics: [],
    aiQuickPrompts: {
      ru: [
        'Как решать задачи на арифметическую и геометрическую прогрессии из экзаменов 9 класса?',
        'Разбери теорему синусов и косинусов: в каких случаях какую теорему применять?',
        'Объясни закон сохранения импульса и реактивное движение на понятных примерах',
        'Как писать полные и сокращенные ионные уравнения реакций по химии?',
      ],
      kz: [
        '9-сынып емтиханындағы арифметикалық және геометриялық прогрессия есептерін талдау',
        'Синустар мен косинустар теоремаларын қалай дұрыс таңдап қолдану керек?',
        'Импульстің сақталу заңы мен Ньютон заңдарына күрделі есепті шығарып берші',
        'Химиядан толық және қысқартылған иондық теңдеулерді жазу алгоритмі',
      ],
      en: [
        'How to solve arithmetic and geometric progression exam problems?',
        'When to use the Law of Sines vs the Law of Cosines?',
        'Explain momentum conservation with real-life collision examples',
      ],
    },
  },

  // ==========================================
  // 10 КЛАСС / 10-СЫНЫП (ЕМН И ОГН)
  // ==========================================
  {
    id: '10 класс',
    name: {
      ru: '10 класс (ЕМН)',
      kz: '10-сынып (ЖМБ)',
      en: 'Grade 10 (Science & Math)',
    },
    levelRu: 'Старшая школа: Естественно-математическое направление (ЕМН)',
    levelKz: 'Жоғары мектеп: Жаратылыстану-математикалық бағыт (ЖМБ)',
    levelEn: 'Senior High School (Science & Math Track)',
    focusRu: 'Производные, тригонометрия, МКТ и термодинамика, органическая химия, СОР и СОЧ',
    focusKz: 'Туынды, тригонометрия, МКТ және термодинамика, органикалық химия, БЖБ және ТЖБ',
    focusEn: 'Calculus (derivatives), stereometry, thermodynamics, organic chemistry',
    pedagogicalPromptRu:
      'Ученик учится в 10 КЛАССЕ школы Казахстана (профиль ЕМН — углубленная математика и естественные науки). Требуются полные математические выкладки, доказательства теорем стереометрии, физические формулы МКТ и термодинамики, уравнения органических реакций с указанием условий (t°, катализатор). Приводи критерии СОР и СОЧ!',
    pedagogicalPromptKz:
      'Оқушы Қазақстан мектебінің 10-СЫНЫБЫНДА (ЖМБ — жаратылыстану-математикалық бағыт) оқиды. Күрделі туынды табу, стереометрия теоремалары, МКТ және термодинамика теңдеулері, органикалық химия реакциялары талап етіледі. БЖБ/ТЖБ дескрипторларын қоса көрсет!',
    subjects: [
      { id: 'sub-g10-alg', code: 'ALG-10', name: { ru: 'Алгебра и начала анализа (ЕМН)', kz: 'Алгебра және анализ бастамалары (ЖМБ)', en: 'Calculus & Algebra 10' }, color: '#4F46E5', icon: 'Sigma', isDefault: true },
      { id: 'sub-g10-geo', code: 'GEO-10', name: { ru: 'Геометрия (Стереометрия 10)', kz: 'Геометрия (Стереометрия 10-сынып)', en: 'Stereometry 10' }, color: '#2563EB', icon: 'Triangle', isDefault: true },
      { id: 'sub-g10-phy', code: 'PHY-10', name: { ru: 'Физика (МКТ, Электростатика)', kz: 'Физика (МКТ, Электростатика)', en: 'Physics 10' }, color: '#7C3AED', icon: 'Atom', isDefault: true },
      { id: 'sub-g10-chm', code: 'CHM-10', name: { ru: 'Химия (Органическая химия)', kz: 'Химия (Органикалық химия)', en: 'Chemistry 10' }, color: '#059669', icon: 'FlaskConical', isDefault: true },
      { id: 'sub-g10-bio', code: 'BIO-10', name: { ru: 'Биология (Цитология, Генетика)', kz: 'Биология (Жасушалық биология)', en: 'Biology 10' }, color: '#16A34A', icon: 'Dna', isDefault: true },
      { id: 'sub-g10-inf', code: 'INF-10', name: { ru: 'Информатика (Python ООП, ИИ)', kz: 'Информатика (ЖИ негіздері, ООП)', en: 'Computer Science 10' }, color: '#0891B2', icon: 'Code2', isDefault: true },
      { id: 'sub-g10-kzh', code: 'KZ-H10', name: { ru: 'История Казахстана (10 класс)', kz: 'Қазақстан тарихы (10-сынып)', en: 'History of Kazakhstan' }, color: '#D97706', icon: 'Landmark', isDefault: true },
      { id: 'sub-g10-geog', code: 'GEOG-10', name: { ru: 'География (Геополитика)', kz: 'География (Геосаясат)', en: 'Geography 10' }, color: '#0284C7', icon: 'Compass', isDefault: true },
      { id: 'sub-g10-law', code: 'LAW-10', name: { ru: 'Основы права (10 класс)', kz: 'Құқық негіздері (10-сынып)', en: 'Law 10' }, color: '#9333EA', icon: 'Scale', isDefault: true },
      { id: 'sub-g10-kzl', code: 'KZ-L10', name: { ru: 'Казахский язык и литература', kz: 'Қазақ тілі мен әдебиеті', en: 'Kazakh Language' }, color: '#0D9488', icon: 'BookOpenText', isDefault: true },
      { id: 'sub-g10-eng', code: 'ENG-10', name: { ru: 'Английский язык (English)', kz: 'Ағылшын тілі', en: 'English' }, color: '#3B82F6', icon: 'Languages', isDefault: true },
    ],
    defaultTopics: [],
    aiQuickPrompts: {
      ru: [
        'Как находить производную сложной функции вида y = (3x² - 5x)⁴ или y = sin(2x)?',
        'Объясни теорему о трёх перпендикулярах с наглядным пространственным рисунком',
        'Как применять уравнение Менделеева-Клапейрона pV = νRT в задачах на изопроцессы?',
        'Разбери составление уравнений реакций алканов и алкенов с механизмами',
      ],
      kz: [
        'Күрделі функцияның туындысын табу ережелерін мысалдармен түсіндірші',
        'Үш перпендикуляр туралы теореманы кеңістіктік сызба арқылы дәлелдеу',
        'Менделеев-Клапейрон pV = νRT теңдеуі мен изопроцестерге есептер талдауы',
        'Алкандар мен алкендердің изомериясы және IUPAC номенклатурасы',
      ],
      en: [
        'How to differentiate composite functions using the chain rule with examples?',
        'Explain the three perpendiculars theorem in 3D geometry clearly',
        'How to solve thermodynamics gas law problems using pV = nRT?',
      ],
    },
  },

  // ==========================================
  // 11 КЛАСС / 11-СЫНЫП (ФОКУС: ЕНТ / ҰБТ)
  // ==========================================
  {
    id: '11 класс',
    name: {
      ru: '11 класс (ЕНТ)',
      kz: '11-сынып (ҰБТ)',
      en: 'Grade 11 (UNT Focus)',
    },
    levelRu: 'Выпускной класс: Подготовка к ЕНТ (ҰБТ) и итоговой аттестации',
    levelKz: 'Бітіруші сынып: ҰБТ-ға (ЕНТ) және қорытынды аттестаттауға қарқынды дайындық',
    levelEn: 'Graduating Senior Class (UNT Exam)',
    focusRu: 'Интегралы, объемы тел вращения, квантовая физика, Матграмотность ЕНТ, История Казахстана ЕНТ',
    focusKz: 'Интеграл, айналу денелері, кванттық физика, Математикалық сауаттылық ҰБТ, Қазақстан тарихы ҰБТ',
    focusEn: 'Integrals, volumes of solids, electromagnetic induction, UNT Math Literacy',
    pedagogicalPromptRu:
      'Ученик учится в 11 ВЫПУСКНОМ КЛАССЕ школы Казахстана. ГЛАВНАЯ ЦЕЛЬ: сдача ЕНТ на 130+ баллов и получение государственного гранта! Давай разбор тестовых ловушек ЕНТ, быстрые лайфхаки для Математической грамотности, точные формулы интегралов, объёмов тел вращения и ядерной физики. Указывай контекст контекстных заданий ЕНТ!',
    pedagogicalPromptKz:
      'Оқушы Қазақстанның 11 БІТІРУШІ СЫНЫБЫНДА оқиды. БАСТЫ МАҚСАТ: ҰБТ-ны (ЕНТ) 130+ балға тапсырып, мемлекеттік грант иегері атандыру! ҰБТ тесттеріндегі құпия әдістерді, Математикалық сауаттылық лайфхактарын, интеграл формулаларын, айналу денелері көлемдерін және Қазақстан тарихы сұрақтарын талда!',
    subjects: [
      { id: 'sub-g11-alg', code: 'ALG-11', name: { ru: 'Алгебра (Интеграл, ЕНТ)', kz: 'Алгебра (Интеграл, ҰБТ)', en: 'Calculus (UNT)' }, color: '#4F46E5', icon: 'Sigma', isDefault: true },
      { id: 'sub-g11-geo', code: 'GEO-11', name: { ru: 'Геометрия (Тела вращения)', kz: 'Геометрия (Айналу денелері, Көлемдер)', en: 'Stereometry 11' }, color: '#2563EB', icon: 'Triangle', isDefault: true },
      { id: 'sub-g11-ml', code: 'ML-11', name: { ru: 'Математическая грамотность (ЕНТ)', kz: 'Математикалық сауаттылық (ҰБТ)', en: 'UNT Math Literacy' }, color: '#EA580C', icon: 'Lightbulb', isDefault: true },
      { id: 'sub-g11-rl', code: 'RL-11', name: { ru: 'Грамотность чтения (ЕНТ)', kz: 'Оқу сауаттылығы (ҰБТ)', en: 'Reading Literacy' }, color: '#0D9488', icon: 'BookOpenText', isDefault: true },
      { id: 'sub-g11-kzh', code: 'KZ-H11', name: { ru: 'История Казахстана (Обязательный ЕНТ)', kz: 'Қазақстан тарихы (Міндетті ҰБТ)', en: 'History of Kazakhstan UNT' }, color: '#D97706', icon: 'Landmark', isDefault: true },
      { id: 'sub-g11-phy', code: 'PHY-11', name: { ru: 'Физика (Профильный ЕНТ)', kz: 'Физика (Бейіндік ҰБТ)', en: 'Physics UNT' }, color: '#7C3AED', icon: 'Atom', isDefault: true },
      { id: 'sub-g11-chm', code: 'CHM-11', name: { ru: 'Химия (Профильный ЕНТ)', kz: 'Химия (Бейіндік ҰБТ)', en: 'Chemistry UNT' }, color: '#059669', icon: 'FlaskConical', isDefault: true },
      { id: 'sub-g11-bio', code: 'BIO-11', name: { ru: 'Биология (Профильный ЕНТ)', kz: 'Биология (Бейіндік ҰБТ)', en: 'Biology UNT' }, color: '#16A34A', icon: 'Dna', isDefault: true },
      { id: 'sub-g11-inf', code: 'INF-11', name: { ru: 'Информатика (Профильный ЕНТ)', kz: 'Информатика (Бейіндік ҰБТ)', en: 'Informatics UNT' }, color: '#0891B2', icon: 'Code2', isDefault: true },
      { id: 'sub-g11-geog', code: 'GEOG-11', name: { ru: 'География (Профильный ЕНТ)', kz: 'География (Бейіндік ҰБТ)', en: 'Geography UNT' }, color: '#0284C7', icon: 'Compass', isDefault: true },
      { id: 'sub-g11-law', code: 'LAW-11', name: { ru: 'Человек. Общество. Право (ЕНТ)', kz: 'Адам. Қоғам. Құқық (ҰБТ)', en: 'Law & Society UNT' }, color: '#9333EA', icon: 'Scale', isDefault: true },
      { id: 'sub-g11-eng', code: 'ENG-11', name: { ru: 'Английский язык (Профильный ЕНТ)', kz: 'Ағылшын тілі (Бейіндік ҰБТ)', en: 'English UNT' }, color: '#3B82F6', icon: 'Languages', isDefault: true },
    ],
    defaultTopics: [],
    aiQuickPrompts: {
      ru: [
        'Как быстро вычислять площади криволинейных трапеций через интеграл на ЕНТ?',
        'Лайфхаки решения сложных задач по Математической грамотности ЕНТ',
        'Как запомнить формулы объемов тел вращения: конус, усеченный конус, шар?',
        'Разбери фотоэффект Эйнштейна hν = A_вых + E_k и красную границу фотоэффекта',
        'Топ-10 дат по Истории Казахстана, которые постоянно попадаются на ЕНТ',
      ],
      kz: [
        'ҰБТ-да интеграл көмегімен қисықсызықты трапеция ауданын тез табу әдісі',
        'Математикалық сауаттылықтан 15/15 алуға арналған басты лайфхактар',
        'Айналу денелерінің (конус, шар, цилиндр) көлемдері мен бетінің аудандары формулалары',
        'Эйнштейннің фотоэффект теңдеуі hν = A_шығу + E_к және қызыл шекарасы',
        'ҰБТ Қазақстан тарихынан жиі кездесетін шешуші даталар мен тұлғалар жинағы',
      ],
      en: [
        'How to quickly find definite integrals and areas in national entrance tests?',
        'Tips for solving complex Math Literacy logic and puzzle problems',
        'Explain Einstein’s photoelectric equation and threshold frequency step by step',
      ],
    },
  },
];

/**
 * Finds the matching GradeConfig for any grade string (e.g. "5 класс", "10 класс (ОГН)", "7-сынып").
 */
export function getCurriculumForGrade(gradeStr: string): GradeConfig {
  if (!gradeStr) return KAZAKHSTAN_GRADES[4]; // Default to 10 класс

  const g = gradeStr.toLowerCase();
  if (g.includes('5')) return KAZAKHSTAN_GRADES[0];
  if (g.includes('6')) return KAZAKHSTAN_GRADES[1];
  if (g.includes('7')) return KAZAKHSTAN_GRADES[2];
  if (g.includes('8')) return KAZAKHSTAN_GRADES[3];
  if (g.includes('9')) return KAZAKHSTAN_GRADES[4];
  if (g.includes('11')) return KAZAKHSTAN_GRADES[6];
  // 10 класс or default
  return KAZAKHSTAN_GRADES[5];
}

/**
 * Helper to get quick topic suggestions for AI Tutor based on grade and language
 */
export function getAiQuickTopicsForGrade(gradeStr: string, language: Language): string[] {
  const cfg = getCurriculumForGrade(gradeStr);
  if (language === 'kz') return cfg.aiQuickPrompts.kz;
  if (language === 'en') return cfg.aiQuickPrompts.en;
  return cfg.aiQuickPrompts.ru;
}
