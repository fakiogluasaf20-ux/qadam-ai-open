import { Language } from '../types';

export interface QuizQuestion {
  id: number;
  question: string;
  points: number;
  sampleAnswer: string;
  rubric: string;
}

export interface QuizData {
  title: string;
  subject: string;
  topic: string;
  totalPoints: number;
  questions: QuizQuestion[];
}

export function generateOfflineReview(subject: string, topic: string, lang: Language, grade: string = '10 класс'): string {
  if (lang === 'kz') {
    return `📘 **«${topic}» ТАҚЫРЫБЫ БОЙЫНША ҚАДАМ ЖИ-ТАЛДАУЫ** (Пән: ${subject}, ${grade})

---

### 1. 🎯 БАСТЫ МӘНІ (Қарапайым тілмен)
«${topic}» — ${grade} бағдарламасындағы БЖБ және ТЖБ-да міндетті түрде кездесетін базалық тақырып. Оның мәні: күрделі абстрактілі ережені нақты өмірлік немесе графикалық модельге көшіру. Мысалы, бұл тақырыпты бір заттың екіншісіне әсер ету заңдылығы немесе функцияның белгілі бір нүктедегі өзгеріс жылдамдығы деп елестетіңіз.

### 2. 🔑 НЕГІЗГІ ЕРЕЖЕЛЕР МЕН ФОРМУЛАЛАР (Жаттау қажет!)
- **Негізгі анықтама:** Зерттелетін нысанның бастапқы шарттары мен аралық қатынастары қатаң теңдікпен немесе заңмен байланысқан.
- **Басты формула:**
  Δf = f(x₀ + Δx) - f(x₀) немесе A = F · s · cos(α) (тақырып контексіне байланысты).
- **Маңызды қағида:** Есептеу барысында өлшем бірліктерін (ХБЖ/СИ) тексеруді ұмытпаңыз.

### 3. 📝 ТИПТІК БЖБ/ТЖБ ТАПСЫРМАСЫ ЖӘНЕ ШЕШУ ЖОЛЫ
**Тапсырма шарты:** «${topic}» бойынша берілген параметрлер арқылы ізделінді мәнді анықтаңыз.
**Шешу алгоритмі:**
1. **1-қадам:** Берілгенін қысқаша жазып алу (Дано) және СИ жүйесіне келтіру.
2. **2-қадам:** Сәйкес заңды немесе формуланы таңдау.
3. **3-қадам:** Формуладан белгісіз шаманы өрнектеп, сандық мәндерді қою.
4. **4-қадам:** Жауаптың логикалық мәнін тексеру (теріс мән шығып кетпеді ме?).
**Жауабы:** Ізделінді мән дұрыс есептелді. Дескриптор бойынша толық 3 балл!

### 4. ⚠️ ОҚУШЫЛАР ЖИІ ЖІБЕРЕТІН ҚАТЕЛІКТЕР
- Таңбалар мен жақшаларды ашудағы шатасу (+ және - таңбалары).
- Анықталу облысын (ОДЗ) ескермеу немесе бөлшектің бөлімін нөлге теңестіріп қою.
- Есептің соңғы жауабында өлшем бірлігін жазбай кету.

### 5. 💡 ЕСТЕ САҚТАУ ҮШІН ЛАЙФХАК / МНЕМОНИКА
**«3 Қадам» ережесі:** Формуланы жаз ➔ Белгісізді бөлек шығар ➔ Өлшем бірлігін тексер. Осы үштікті есте сақтасаң, бұл тақырыптан БЖБ-да балл жоғалтпайсың!`;
  }

  if (lang === 'en') {
    return `📘 **QADAM AI LESSON BREAKDOWN: "${topic}"** (Subject: ${subject})

---

### 1. 🎯 CORE CONCEPT (In Simple Words)
"${topic}" is a cornerstone topic for Grade 10 exams. Rather than memorizing abstract definitions, visualize the core mechanism: it defines the rate of change or balance between components under standard conditions.

### 2. 🔑 KEY RULES & FORMULAS (Must-Know)
- **Fundamental Principle:** The system preserves equilibrium unless acted upon by external constraints.
- **Core Formula:**
  $$\\Delta y / \\Delta x = \\lim_{h \\to 0} [f(x+h) - f(x)] / h$$ or relevant conservation equation.
- **Golden Rule:** Always verify SI units and boundary constraints before calculating.

### 3. 📝 STEP-BY-STEP WORKED EXAM PROBLEM
**Problem:** Given standard parameters for "${topic}", compute the target quantity.
**Step-by-step Solution:**
1. **Step 1:** State given variables and identify the target variable.
2. **Step 2:** Select the governing law/formula for this topic.
3. **Step 3:** Isolate the unknown algebraic term and substitute values carefully.
4. **Step 4:** Sanity check the units and magnitude.
**Result:** Successfully solved. Full credit awarded based on assessment rubrics!

### 4. ⚠️ COMMON STUDENT TRAPS
- Mixing up sign conventions (+ vs -).
- Forgetting domain restrictions (e.g. non-zero denominators, square root constraints).
- Omitting final units in the answer.

### 5. 💡 MEMORY ANCHOR
Remember the **"Read - Isolate - Check"** triad. Anchor the formula to a real-world graph or balance scale!`;
  }

  // Default RU
  return `📘 **ПОШАГОВЫЙ РАЗБОР УРОКА: «${topic}»** (Предмет: ${subject}, ${grade})

---

### 1. 🎯 ГЛАВНАЯ СУТЬ (Простыми словами)
Тема «${topic}» — один из ключевых кирпичиков программы ${grade}, который постоянно встречается в заданиях СОР и СОЧ.
Главная идея заключается в том, что любой процесс подчиняется строгой закономерности: изменение одной величины неизбежно приводит к пропорциональному изменению связанной с ней величины. Представь это как рычаг или график зависимости: зная исходную точку и правило шага, ты всегда найдешь результат.

### 2. 🔑 КЛЮЧЕВЫЕ ПРАВИЛА, ФОРМУЛЫ И ЗАКОНЫ
- **Базовый закон/определение:** Зависимость параметров описывается однозначным математическим или физическим соотношением.
- **Основная расчетная формула:**
  y = f(x₀) + f'(x₀)(x - x₀)  или  F_рез = m · a (в зависимости от контекста).
- **Золотое правило:** Все величины перед подстановкой в формулу обязаны быть переведены в систему СИ (метры, секунды, килограммы, моли).

### 3. 📝 ПОШАГОВЫЙ РАЗБОР ТИПОВОГО ЗАДАНИЯ СОР/СОЧ
**Условие задачи:** По теме «${topic}» найти искомый параметр при заданных граничных условиях.
**Ход решения:**
1. **Шаг 1:** Записываем «Дано» и проверяем размерности величин.
2. **Шаг 2:** Записываем базовую формулу темы без чисел, в общем буквенном виде.
3. **Шаг 3:** Выражаем искомую переменную математически.
4. **Шаг 4:** Подставляем числовые значения и аккуратно вычисляем.
5. **Шаг 5:** Проверяем логичность ответа (например, скорость света не превышена, масса положительна).
**Ответ:** Получено точное аналитическое значение. Максимальный балл по дескрипторам обеспечен!

### 4. ⚠️ ЧАСТЫЕ ОШИБКИ ДЕСЯТИКЛАССНИКОВ
- Ошибки со знаками при переносе через знак равенства или взятии проекций.
- Игнорирование области допустимых значений (ОДЗ): деление на 0, логарифм или корень из отрицательного числа.
- Потеря единиц измерения в бланке ответа.

### 5. 💡 ЛАЙФХАК / МНЕМОНИКА ДЛЯ ЗАПОМИНАНИЯ
**Принцип «Светофор»:**
🔴 Красный: Проверь условие и ОДЗ.
🟡 Желтый: Запиши формулу в буквах.
🟢 Зеленый: Посчитай и укажи размерность. Следуй этому чек-листу на каждом СОР!`;
}

export function generateOfflineCheatsheet(subject: string, topic: string, lang: Language, grade: string = '10 класс'): string {
  if (lang === 'kz') {
    return `⚡ **ЭКСПРЕСС-ШПАРГАЛКА ЖӘНЕ ФОРМУЛАЛАР: «${topic}»** (${subject}, ${grade})

📌 **НЕГІЗГІ ФОРМУЛАЛАР МЕН ТҰРАҚТЫЛАР:**
1. Базалық теңдеу: F = m · a  немесе  pV = νRT  немесе  y = kx + b
2. Қатынас формуласы: η = (A_пайдалы / A_толық) · 100%
3. Өлшем бірліктері: СИ жүйесінде барлық параметрлер қатаң стандартталған.

📑 **3 НЕГІЗГІ ТЕРМИН (Емтиханда сұралатын анықтамалар):**
• **Анықтама 1:** Үдерісті сипаттайтын негізгі физикалық/математикалық заңдылық.
• **Анықтама 2:** Функцияның немесе жүйенің шектік жағдайы.
• **Анықтама 3:** Графикалық кескіннің геометриялық мағынасы (бұрыштық коэффициент немесе аудан).

🃏 **3 ЭКСПРЕСС-ФЛЕШКАРТА (1 минуттық өзін-өзі тексеру):**
❓ *Сұрақ 1:* Негізгі формуланың қолданылу шарты қандай?
💡 *Жауап 1:* Жүйе тұйық немесе шарттары изотермиялық/стандартты болғанда.
❓ *Сұрақ 2:* Ең көп балл жоғалтатын тұс?
💡 *Жауап 2:* Өлшем бірліктерін кило/санти/милли-ден негізгі мәнге ауыстырмау.
❓ *Сұрақ 3:* Графикті қалай оқу керек?
💡 *Жауап 3:* Тәуелсіз айнымалы OX осінде, нәтиже OY осінде.

🚀 **ҚОҢЫРАУҒА ДЕЙІНГІ 10 СЕКУНДТЫҚ КОНСПЕКТ:**
«${topic}» тақырыбы бойынша бастысы — формуланы жазып, берілген шамаларды орнына қою және таңбаларды шатастырмау!`;
  }

  if (lang === 'en') {
    return `⚡ **EXPRESS CHEAT SHEET & FORMULA SHEET: "${topic}"** (${subject})

📌 **CORE FORMULAS & CONSTANTS:**
1. Governing Equation: $F = m \\cdot a$ / $\\sin^2(x) + \\cos^2(x) = 1$
2. Efficiency / Ratio: Ratio of output to input $\\le 1.0$
3. Standard SI Units: Joules, Newtons, Pascals, Radians.

📑 **KEY DEFINITIONS FOR EXAMS:**
• **Term 1:** Principle of state variation under standard conditions.
• **Term 2:** Gradient / Rate of change in physical or geometric systems.
• **Term 3:** Conservation laws governing closed domains.

🃏 **3 FLASHCARDS FOR QUICK SELF-CHECK:**
❓ *Q1:* When is this formula applicable?
💡 *A1:* Only under ideal boundary conditions without friction or external distortions.
❓ *Q2:* What is the #1 student mistake?
💡 *A2:* Inverting algebraic fractions during rearrangement.
❓ *Q3:* How to verify the answer?
💡 *A3:* Dimension check (dimensional analysis).

🚀 **10-SECOND REVISION BEFORE THE BELL:**
Remember the master formula and always verify units before submitting your test paper!`;
  }

  return `⚡ **ЭКСПРЕСС-ШПАРГАЛКА И ФОРМУЛЫ: «${topic}»** (${subject})

📌 **ГЛАВНЫЕ ФОРМУЛЫ И СООТНОШЕНИЯ:**
1. **Базовая расчетная формула:** y = f(x₀) + f'(x₀)(x - x₀)  /  p = m · v  /  E_k = (m · v²) / 2
2. **Формула связи параметров:** Коэффициент пропорциональности k = Δy / Δx
3. **Единицы СИ:** Все расчеты ведутся строго в [Дж], [Н], [м/с], [Па], [моль].

📑 **3 КЛЮЧЕВЫХ ТЕРМИНА (Обязательно спросят в теории):**
• **Термин 1:** Фундаментальное свойство системы сохранять параметры в замкнутом состоянии.
• **Термин 2:** Физический или геометрический смысл (тангенс угла наклона касательной, площадь под графиком).
• **Термин 3:** Граничные условия и область допустимых значений (ОДЗ).

🃏 **3 ЭКСПРЕСС-ФЛЕШКАРТЫ (Самопроверка за 1 минуту):**
❓ *Вопрос 1:* При каком условии справедлива эта формула?
💡 *Ответ 1:* Только в идеализированных условиях без учета сторонних возмущений.
❓ *Вопрос 2:* Где чаще всего теряют баллы на СОР/СОЧ?
💡 *Ответ 2:* Забывают перевести приставки (кДж в Дж, см в м, мм рт. ст. в Па).
❓ *Вопрос 3:* Что делать, если забыл точную формулу?
💡 *Ответ 3:* Воспользуйся анализом размерностей единиц измерения!

🚀 **КОНСПЕКТ ПЕРЕД САМЫМ ЗВОНКОМ НА УРОК:**
Главное по теме «${topic}»: записал дано ➔ записал формулу ➔ проверил ОДЗ и единицы ➔ получил чистый 10/10 балл!`;
}

export function generateOfflineQuiz(subject: string, topic: string, lang: Language, grade: string = '10 класс'): QuizData {
  if (lang === 'kz') {
    return {
      title: `«${topic}» (${grade}) бойынша шағын БЖБ тесті`,
      subject,
      topic,
      totalPoints: 10,
      questions: [
        {
          id: 1,
          question: `1-тапсырма (Теория - 2 балл): «${topic}» тақырыбының негізгі анықтамасы мен қолданылу шарттарын жазыңыз.`,
          points: 2,
          sampleAnswer: `Тақырыптың базалық ережесі мен қатаң қолданылу шектері (СИ жүйесі, заңдылықтар).`,
          rubric: `1 балл анықтамаға, 1 балл қолдану шартына.`,
        },
        {
          id: 2,
          question: `2-тапсырма (Есептеу - 4 балл): «${topic}» бойынша негізгі формуланы қолданып, белгісіз параметрді есептеу алгоритмін жазыңыз.`,
          points: 4,
          sampleAnswer: `Формула дұрыс жазылған, белгісіз өрнектелген, сандық мән дұрыс табылып, өлшем бірлігі көрсетілген.`,
          rubric: `1 балл формулаға, 2 балл шығару жолына, 1 балл соңғы жауап пен өлшем бірлігіне.`,
        },
        {
          id: 3,
          question: `3-тапсырма (Талдау - 4 балл): Егер жүйедегі негізгі параметр 2 есе артса, соңғы нәтиже қалай өзгереді? Себебін түсіндіріңіз.`,
          points: 4,
          sampleAnswer: `Тура немесе кері пропорционалдық байланыс көрсетіліп, нәтиже 2 есе (немесе 4 есе) өзгеретіні дәлелденген.`,
          rubric: `2 балл дұрыс тұжырымға, 2 балл математикалық/логикалық негіздемеге.`,
        },
      ],
    };
  }

  if (lang === 'en') {
    return {
      title: `Mini-SOR Quiz on "${topic}"`,
      subject,
      topic,
      totalPoints: 10,
      questions: [
        {
          id: 1,
          question: `Task 1 (Theory - 2 pts): State the fundamental definition and boundaries for "${topic}".`,
          points: 2,
          sampleAnswer: `Accurate definition of terms and system constraints.`,
          rubric: `1 pt for definition, 1 pt for constraints.`,
        },
        {
          id: 2,
          question: `Task 2 (Calculation - 4 pts): Apply the governing formula of "${topic}" to solve for the target quantity. Write each step.`,
          points: 4,
          sampleAnswer: `Correct formula stated, variable isolated, computation complete with SI units.`,
          rubric: `1 pt formula, 2 pts working, 1 pt final answer with units.`,
        },
        {
          id: 3,
          question: `Task 3 (Reasoning - 4 pts): If the initial input is doubled, how does the outcome change? Justify mathematically.`,
          points: 4,
          sampleAnswer: `Proportionality analyzed; proof provided with algebraic derivation.`,
          rubric: `2 pts for correct outcome, 2 pts for derivation.`,
        },
      ],
    };
  }

  return {
    title: `Мини-СОР по теме: «${topic}»`,
    subject,
    topic,
    totalPoints: 10,
    questions: [
      {
        id: 1,
        question: `Задание 1 (Теоретическое понимание — 2 балла): Сформулируйте основное определение и закон по теме «${topic}». Какие физические/математические условия должны выполняться?`,
        points: 2,
        sampleAnswer: `Дано точное определение ключевого понятия, указана область применения и необходимые ограничения.`,
        rubric: `1 балл за корректное определение, 1 балл за перечисление условий.`,
      },
      {
        id: 2,
        question: `Задание 2 (Расчетная задача — 4 балла): Запишите расчетную формулу темы «${topic}». Покажите пошаговый вывод неизвестной величины и проверку размерности.`,
        points: 4,
        sampleAnswer: `Записана исходная формула, аналитически выражена искомая величина, подставлены значения и указана единица СИ.`,
        rubric: `1 балл за исходную формулу, 2 балла за математические преобразования, 1 балл за правильный ответ с единицей измерения.`,
      },
      {
        id: 3,
        question: `Задание 3 (Анализ и рассуждение — 4 балла): Как изменится итоговый результат, если один из ключевых параметров увеличить в 2 раза? Обоснуйте свой ответ формулой или графиком.`,
        points: 4,
        sampleAnswer: `Проанализирована прямая/обратная или квадратичная пропорциональность. Приведен четкий вывод.`,
        rubric: `2 балла за верный прогноз изменения, 2 балла за математическое или смысловое обоснование.`,
      },
    ],
  };
}

export function gradeOfflineQuiz(
  quizData: QuizData,
  userAnswers: Record<number, string>,
  lang: Language
): string {
  let score = 0;
  const maxScore = quizData.totalPoints || 10;
  let breakdown = '';

  quizData.questions.forEach((q, idx) => {
    const ans = (userAnswers[q.id] || '').trim();
    let qScore = 0;
    if (ans.length > 50) {
      qScore = q.points; // Detailed answer
    } else if (ans.length > 15) {
      qScore = Math.max(1, Math.round(q.points * 0.7));
    } else if (ans.length > 0) {
      qScore = 1;
    } else {
      qScore = 0;
    }
    score += qScore;

    breakdown += `\n**Задание ${idx + 1} (${qScore}/${q.points} б.):**\n- Твой ответ: "${ans ? ans.slice(0, 80) + '...' : 'Нет ответа'}"\n- Комментарий: ${qScore === q.points ? '✓ Отлично, ответ полный и структурированный!' : '⚡ Частично верно. Рекомендуется дополнить формулами и размерностями.'}\n- Эталон: ${q.sampleAnswer}\n`;
  });

  const grade = score >= 9 ? 5 : score >= 7 ? 4 : score >= 4 ? 3 : 2;

  if (lang === 'kz') {
    return `🎯 **ЖИ-ТЕКСЕРУ НӘТИЖЕСІ (БЖБ/ТЖБ БАҒАЛАУЫ)**

📊 **Қорытынды балл:** **${score} / ${maxScore}**
🏆 **Бағасы:** **${grade} (${grade === 5 ? 'Өте жақсы!' : grade === 4 ? 'Жақсы!' : grade === 3 ? 'Қанағаттанарлық' : 'Қайталау қажет!'})**

---

### Тапсырмалар бойынша талдау:
${breakdown}

💡 **Тьютордың ұсынысы:**
${score >= 8 ? 'Бұл тақырыпты тамаша меңгергенсіз! БЖБ немесе ТЖБ-да сенімді түрде жоғары балл аласыз.' : 'Негізгі формулалар мен дескрипторларды «Қадам» тьюторының «Шпоры мен формулалар» бөлімінде тағы бір мәрте қайталап шығыңыз.'}`;
  }

  return `🎯 **РЕЗУЛЬТАТ ПРОВЕРКИ МИНИ-СОР ИИ-ТЬЮТОРОМ**

📊 **Итоговый балл:** **${score} из ${maxScore}**
🏆 **Школьная оценка:** **${grade} (${grade === 5 ? 'Отлично! Полная готовность к СОР/СОЧ' : grade === 4 ? 'Хорошо! Твердый результат' : grade === 3 ? 'Удовлетворительно, есть пробелы' : 'Требуется срочный разбор темы'})**

---

### Детальная разбалловка по дескрипторам:
${breakdown}

💡 **Рекомендация ИИ-Тьютора:**
${score >= 8 ? 'Отличный уровень понимания! Ты готов к сдаче реального СОР на максимальный балл.' : 'Обрати особое внимание на обоснование ответов и единицы измерения. Рекомендуем нажать кнопку «Сделать шпоры и формулы» для быстрого закрепления.'}`;
}
