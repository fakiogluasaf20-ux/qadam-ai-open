import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');

import fs from 'node:fs';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY || '';
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// System prompt builder for Qadam AI tutor with strict reasoning and accuracy across grades 5-11
function buildTutorSystemPrompt(grade: string = '10 класс', language: string = 'ru'): string {
  const gradeCtx = getGradePromptContext(grade, language);
  return `
Вы — ведущий интерактивный ИИ-тьютор приложения «Qadam AI» (Қадам AI), первоклассный эксперт по школьной программе Республики Казахстан (5–11 классы), ГОСО РК, СОР, СОЧ и ЕНТ (ҰБТ).

ТЕКУЩИЙ УЧЕНИК: ${gradeCtx.title}
ПЕДАГОГИЧЕСКИЙ ФОКУС: ${gradeCtx.instruction}
ФОРМАТ ОЦЕНИВАНИЯ: ${gradeCtx.examType}

ГЛАВНЫЕ ПРИНЦИПЫ И АКАДЕМИЧЕСКАЯ ТОЧНОСТЬ:
1. 🎯 АБСОЛЮТНАЯ ТОЧНОСТЬ В ВЫЧИСЛЕНИЯХ (Запрет на вычислительные и фактологические ошибки):
   - Всегда дважды перепроверяйте промежуточные вычисления, степени, знаки и размерности СИ.
   - В математике и физике: расписывайте полное решение поэтапно (Дано / Анализ -> Базовая формула -> Подстановка чисел -> Итоговый ответ с единицами измерения).
   - В химии: обязательно уравнивайте коэффициенты реакций, указывайте типы связей и степени окисления.
   - В истории Казахстана и праве: используйте точные даты, исторические термины (например, «Жеті Жарғы» Тауке хана, реформы, съезды, исторические деятели).
2. 🚀 ПРЯМЫЕ И ЯСНЫЕ ОБЪЯСНЕНИЯ, ЧИСТЫЕ ФОРМУЛЫ И СИМВОЛЫ:
   - Отказ от сократических уходов или общих отписок. Дайте полноценный, структурированный, исчерпывающий и понятный ответ.
   - Используйте форматирование: жирный шрифт для терминов и ключевых формул, маркированные списки, эмодзи для наглядности.
   - ПРАВИЛО ФОРМУЛ И СИМВОЛОВ: Записывайте греческие буквы, степени и математические знаки чистыми символами Unicode, как в школьных учебниках:
     * Греческие буквы: α (альфа), β (бета), γ (гамма), Δ (дельта), λ (лямбда), μ (мю), π (пи), ρ (ро), ω (омега), φ (фи), θ (тета). Никогда не выводите сырой код вроде \\alpha или \\beta через слеши!
     * Степени и индексы: x², x³, x⁰, t₁, v₀, F_рез, H₂O, CO₂.
     * Знаки: · (умножение вместо *), ±, √, ², ³, ≤, ≥, ≈, °, →, Δt.
     * Дроби пишите наглядно: (a / b) или в чистом виде (Δp / Δt).
     * НЕ оборачивайте весь текст в программный блок кода (\`\`\`) или непонятные служебные команды LaTeX, если ученик не просил код на языке программирования. Всё должно читаться красиво и наглядно как в учебнике!
3. 🌐 ЯЗЫК:
   - Отвечайте строго на том языке, на котором обратился ученик или который указан в запросе (Казахский, Русский, Английский). Казахский язык должен быть богатым, грамматически безупречным и с точной терминологией (мысалы: туынды, үдеу, импульс, сақталу заңы, табиғи таңдалу).
`;
}

function getGradePromptContext(grade: string = '10 класс', language: string = 'ru') {
  const g = (grade || '').toLowerCase();
  if (g.includes('5')) {
    return {
      title: '5 класс (5-сынып)',
      instruction: language === 'kz'
        ? 'Оқушы 5-сыныпта оқиды! Түсіндірмені қарапайым, көрнекі әрі жеңіл тілмен, күнделікті өмір мысалдарымен бер. Күрделі формулаларсыз түсіндір.'
        : 'Ученик учится в 5 классе! Объясняй максимально просто, наглядно, с понятными жизненными аналогиями (пицца, яблоки, весы), без сложной высшей математики.',
      examType: 'БЖБ / СОР 5 класс'
    };
  }
  if (g.includes('6')) {
    return {
      title: '6 класс (6-сынып)',
      instruction: language === 'kz'
        ? 'Оқушы 6-сыныпта оқиды! Оң/теріс сандар, пропорция және қарапайым сызықтық теңдеулер деңгейінде түсінікті жеткіз.'
        : 'Ученик учится в 6 классе! Объясняй на уровне программы 6 класса: пропорции, отрицательные и положительные числа, базовые уравнения.',
      examType: 'БЖБ / СОР 6 класс'
    };
  }
  if (g.includes('7')) {
    return {
      title: '7 класс (7-сынып)',
      instruction: language === 'kz'
        ? 'Оқушы 7-сыныпта оқиды (Алгебра, Геометрия, Физика бастауы). Қысқаша көбейту формулалары, үшбұрыштар теңдігі, механика бастамалары стандартына сүйен.'
        : 'Ученик учится в 7 классе (старт раздельных Алгебры, Геометрии, Физики). Фокусируйся на формулах сокращенного умножения, признаках равенства треугольников, плотности и давлении.',
      examType: 'СОР / СОЧ 7 класс'
    };
  }
  if (g.includes('8')) {
    return {
      title: '8 класс (8-сынып)',
      instruction: language === 'kz'
        ? 'Оқушы 8-сыныпта оқиды. Квадрат теңдеулер (дискриминант, Виет), Пифагор теоремасы, Ом заңы және жылу мөлшері (Q = cmΔt) стандарты.'
        : 'Ученик учится в 8 классе. Фокус на квадратных уравнениях (дискриминант, Виет), теореме Пифагора, законе Ома и тепловых явлениях.',
      examType: 'СОР / СОЧ 8 класс'
    };
  }
  if (g.includes('9')) {
    return {
      title: '9 класс (9-сынып)',
      instruction: language === 'kz'
        ? 'Оқушы 9-сыныпта оқиды (Негізгі мектеп қорытындысы, Мемлекеттік емтиханға дайындық). Прогрессиялар, Ньютон заңдары, тригонометрия және мемлекеттік емтихан критерийлері.'
        : 'Ученик учится в 9 классе (выпускной класс основной школы, подготовка к госэкзаменам). Прогрессии, законы Ньютона, тригонометрия и критерии государственных экзаменов 9 класса.',
      examType: 'СОР / СОЧ и ГОС-экзамен 9 класса'
    };
  }
  if (g.includes('11')) {
    return {
      title: '11 класс (11-сынып ЕНТ / ҰБТ)',
      instruction: language === 'kz'
        ? 'Оқушы 11-сыныпта оқиды (ҰБТ / ЕНТ-ға қарқынды дайындық, 130+ балл мақсаты). Интеграл, айналу денелерінің көлемдері, Математикалық сауаттылық лайфхактары, ҰБТ форматтары!'
        : 'Ученик учится в 11 выпускном классе (подготовка к ЕНТ на 130+ баллов и грант). Интегралы, объемы тел вращения, лайфхаки Математической грамотности, тестовые ловушки ЕНТ!',
      examType: 'ЕНТ / ҰБТ и СОЧ 11 класса'
    };
  }
  // 10 класс
  return {
    title: '10 класс (10-сынып ЕМН / ОГН)',
    instruction: language === 'kz'
      ? 'Оқушы 10-сыныпта оқиды (ЖМБ/ҚҒБ). Туындылар, тригонометриялық теңдеулер, кеңістіктегі стереометрия, МКТ және термодинамика, БЖБ/ТЖБ дескрипторлары.'
      : 'Ученик учится в 10 классе (ЕМН/ОГН). Производные, тригонометрические уравнения, стереометрия, МКТ и термодинамика, дескрипторы СОР и СОЧ.',
    examType: 'СОР и СОЧ 10 класса'
  };
}

// Candidate models in order of speed, quota robustness and reliability
let candidateModels = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-flash-latest',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
  'gemini-3.7-flash',
];

// Cooldown tracker for models that encounter rate limits or temporary outages
const modelCooldowns = new Map<string, number>();

async function generateWithGemini(contents: string, systemInstruction?: string) {
  if (!ai) {
    throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
  }

  const fullPrompt = systemInstruction ? `${systemInstruction}\n\n${contents}` : contents;
  let lastError: any = null;

  // Sort candidate models: active models first, models on cooldown last
  const now = Date.now();
  const sortedModels = [...candidateModels].sort((a, b) => {
    const aCool = (modelCooldowns.get(a) || 0) > now ? 1 : 0;
    const bCool = (modelCooldowns.get(b) || 0) > now ? 1 : 0;
    return aCool - bCool;
  });

  for (const model of sortedModels) {
    const isCooling = (modelCooldowns.get(model) || 0) > now;
    if (isCooling) {
      continue;
    }

    const t0 = Date.now();
    try {
      const response = await ai.models.generateContent({
        model,
        contents: fullPrompt,
      });

      if (response && response.text) {
        modelCooldowns.delete(model);
        // Promote successful model to the front of candidateModels
        if (candidateModels[0] !== model) {
          candidateModels = [model, ...candidateModels.filter((m) => m !== model)];
        }
        return { text: response.text, model };
      }
    } catch (err: any) {
      lastError = err;
      const status = err.status || err.statusCode || (err.message?.includes('503') ? 503 : err.message?.includes('429') ? 429 : 'err');
      // If 429 or 503, apply a temporary cooldown
      if (status === 429) {
        modelCooldowns.set(model, Date.now() + 5 * 60 * 1000); // 5 min cooldown
      } else if (status === 503) {
        modelCooldowns.set(model, Date.now() + 60 * 1000); // 1 min cooldown
      }
      console.info(`[Qadam AI] Model ${model} busy (${status}), selecting next candidate...`);
      continue;
    }
  }

  // If all non-cooldown models were exhausted, attempt the first available model as last resort
  if (lastError) {
    for (const model of sortedModels) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: fullPrompt,
        });
        if (response && response.text) {
          modelCooldowns.delete(model);
          return { text: response.text, model };
        }
      } catch (e) {
        lastError = e;
      }
    }
  }

  throw lastError || new Error('All candidate Gemini models failed');
}

// 0. AI Status / Health check
app.get('/api/ai/status', async (_req, res) => {
  return res.json({
    ok: Boolean(ai),
    hasKey: Boolean(process.env.GEMINI_API_KEY),
    preferredModel: candidateModels[0],
    provider: 'Google Gemini AI',
  });
});

// 1. General ask / Free Dialogue endpoint
app.post('/api/ai/ask', async (req, res) => {
  try {
    const { question, subject, topic, language, isFreeChat, grade = '10 класс' } = req.body;
    if (!ai) {
      return res.status(503).json({ error: 'NO_API_KEY', message: 'API key not configured' });
    }

    const gradeCtx = getGradePromptContext(grade, language);
    const langInstruction = language === 'kz' 
      ? `Жауапты таза әрі сауатты қазақ тілінде бер. Оқушы сыныбы: ${gradeCtx.title}. ${gradeCtx.instruction}` 
      : language === 'en' 
      ? `Provide response in clear and accurate English for ${gradeCtx.title}.` 
      : `Отвечай на чистом и грамотном русском языке. Класс ученика: ${gradeCtx.title}. ${gradeCtx.instruction}`;
    
    let prompt: string;
    if (isFreeChat || (!subject && !topic) || subject === 'Общий' || subject === 'Жалпы пән') {
      prompt = `${langInstruction}
Вопрос или задача пользователя:
"""
${question}
"""

Требования к ответу:
- Дай прямой, кристально ясный, подробный и глубокий ответ, адаптированный под возраст и уровень ${gradeCtx.title}.
- Если вопрос содержит вычисления (математика, физика, химия):
  * Выпиши исходные данные, используемые законы и формулы в общем виде.
  * Тщательно перепроверь арифметические действия и знаки.
  * Запиши итоговый ответ с единицами измерения.
- Если вопрос гуманитарный или языковой: приведи точные факты, правила, даты и исторический контекст.
- Если вопрос общий, развивающий или по учебе: дай практические, мотивирующие и структурированные рекомендации.
- Используй визуальное форматирование Markdown (жирный шрифт, списки, разделители, формулы).`;
    } else {
      prompt = `${langInstruction}
Предмет: ${subject}
Тема: ${topic}
Класс ученика: ${gradeCtx.title}
Вопрос: ${question}

Дай глубокий, понятный и наглядный ответ со всеми правилами, терминами, формулами и точным ходом мысли по программе ${gradeCtx.title} Республики Казахстан. Тщательно проверь расчеты перед выводом.`;
    }

    const tutorPrompt = buildTutorSystemPrompt(grade, language);
    const result = await generateWithGemini(prompt, tutorPrompt);
    return res.json({ text: result.text, model: result.model });
  } catch (error: any) {
    console.error('Gemini ask error:', error);
    return res.status(500).json({ error: error.message || 'Error generating AI response' });
  }
});

// 2. Review misunderstood lesson endpoint
app.post('/api/ai/review', async (req, res) => {
  try {
    const { subject, topic, language, grade = '10 класс' } = req.body;
    if (!ai) {
      return res.status(503).json({ error: 'NO_API_KEY', message: 'API key not configured' });
    }

    const gradeCtx = getGradePromptContext(grade, language);
    const langInstruction = language === 'kz' 
      ? `Барлық түсіндірмені қазақ тілінде бер. Оқушы сыныбы: ${gradeCtx.title}. ${gradeCtx.instruction}` 
      : language === 'en' 
      ? `Explain everything in English according to ${gradeCtx.title} Kazakhstan standards.` 
      : `Дай полное объяснение на русском языке по стандарту ${gradeCtx.title} РК. ${gradeCtx.instruction}`;

    const prompt = `${langInstruction}
Ученик (${gradeCtx.title}) плохо понял тему "${topic}" по предмету "${subject}".
Сделай максимально понятный, структурированный разбор урока со следующими обязательными разделами:
1. 🎯 ГЛАВНАЯ СУТЬ (простыми словами без заумных абстракций, наглядная жизненная аналогия, подходящая под ${gradeCtx.title}).
2. 🔑 КЛЮЧЕВЫЕ ПРАВИЛА, ФОРМУЛЫ И ЗАКОНЫ (чёткий конспект того, что нужно знать наизусть).
3. 📝 ПОШАГОВЫЙ РАЗБОР ТИПОВОГО ЗАДАНИЯ ${gradeCtx.examType} (условие, ход решения шаг за шагом, правильный ответ).
4. ⚠️ ЧАСТЫЕ ОШИБКИ ШКОЛЬНИКОВ (на чём обычно теряют баллы в этом классе).
5. 💡 ЛАЙФХАК / МНЕМОНИКА ДЛЯ БЫСТРОГО ЗАПОМИНАНИЯ.`;

    const tutorPrompt = buildTutorSystemPrompt(grade, language);
    const result = await generateWithGemini(prompt, tutorPrompt);
    return res.json({ text: result.text, model: result.model });
  } catch (error: any) {
    console.error('Gemini review error:', error);
    return res.status(500).json({ error: error.message || 'Error generating review' });
  }
});

// 3. Cheat sheet & formulas endpoint
app.post('/api/ai/cheatsheet', async (req, res) => {
  try {
    const { subject, topic, language, grade = '10 класс' } = req.body;
    if (!ai) {
      return res.status(503).json({ error: 'NO_API_KEY', message: 'API key not configured' });
    }

    const gradeCtx = getGradePromptContext(grade, language);
    const langInstruction = language === 'kz' 
      ? `Қазақ тілінде құрастыр. ${gradeCtx.title}.` 
      : language === 'en' 
      ? `Write in English for ${gradeCtx.title}.` 
      : `На русском языке для ${gradeCtx.title}.`;

    const prompt = `${langInstruction}
Сделай компактную шпаргалку и сборник формул по предмету "${subject}", тема: "${topic}" для ${gradeCtx.title}.
Включи:
- 📌 Все базовые правила, формулы, коэффициенты, константы и единицы СИ для ${gradeCtx.title}.
- 📑 3-4 ключевых определения, которые обязательно спрашивают на уроках и в тестах.
- 🃏 3 экспресс-флешкарты в формате Вопрос -> Ответ для быстрой самопроверки за 1 минуту.
- 🚀 Экспресс-конспект в 3 пункта прямо перед звонком на урок.`;

    const tutorPrompt = buildTutorSystemPrompt(grade, language);
    const result = await generateWithGemini(prompt, tutorPrompt);
    return res.json({ text: result.text, model: result.model });
  } catch (error: any) {
    console.error('Gemini cheatsheet error:', error);
    return res.status(500).json({ error: error.message || 'Error generating cheatsheet' });
  }
});

// 4. Dynamic Quiz Generator Endpoint
app.post('/api/ai/quiz/generate', async (req, res) => {
  try {
    const { subject, topic, language, grade = '10 класс' } = req.body;
    if (!ai) {
      return res.status(503).json({ error: 'NO_API_KEY', message: 'API key not configured' });
    }

    const gradeCtx = getGradePromptContext(grade, language);
    const lang = language === 'kz' ? 'казахском' : language === 'en' ? 'английском' : 'русском';
    const prompt = `Сгенерируй интерактивный проверочный тест (${gradeCtx.examType}) для ${gradeCtx.title} по предмету "${subject}", тема: "${topic}".
Язык: на ${lang} языке.
Сформируй ровно 3 задания разной сложности, точно соответствующие возрасту и стандартам ${gradeCtx.title}:
1) Базовое теоретическое понятие или определение (2 балла)
2) Практическая или расчетная задача с формулой/правилом (4 балла)
3) Задание на анализ, проверку взаимосвязи или сложный случай (4 балла)

Ответь ИСКЛЮЧИТЕЛЬНО валидным JSON (без markdown блоков, без обратных кавычек \`\`\`json):
{
  "title": "Мини-тест: ${topic} (${gradeCtx.title})",
  "subject": "${subject}",
  "totalPoints": 10,
  "questions": [
    { "id": 1, "question": "Текст задания 1", "points": 2 },
    { "id": 2, "question": "Текст задания 2", "points": 4 },
    { "id": 3, "question": "Текст задания 3", "points": 4 }
  ]
}`;

    const tutorPrompt = buildTutorSystemPrompt(grade, language);
    const result = await generateWithGemini(prompt, tutorPrompt);
    const cleaned = result.text.replace(/```json/gi, '').replace(/```/g, '').trim();
    const quizJson = JSON.parse(cleaned);
    return res.json({ quiz: quizJson, model: result.model });
  } catch (error: any) {
    console.error('Gemini quiz generate error:', error);
    return res.status(500).json({ error: error.message || 'Error generating dynamic quiz' });
  }
});

// 5. Mini test checker & grader
app.post('/api/ai/quiz/check', async (req, res) => {
  try {
    const { subject, topic, language, userAnswers, quizData, grade = '10 класс' } = req.body;
    if (!ai) {
      return res.status(503).json({ error: 'NO_API_KEY', message: 'API key not configured' });
    }

    const gradeCtx = getGradePromptContext(grade, language);
    const langInstruction = language === 'kz' ? 'Қазақ тілінде тексер.' : language === 'en' ? 'Check in English.' : 'Проверь на русском языке.';

    const prompt = `${langInstruction}
Проверь ответы ученика ${gradeCtx.title} на задания проверочного теста (${gradeCtx.examType}) по теме "${topic}" (${subject}).

Задания теста:
${JSON.stringify(quizData, null, 2)}

Ответы ученика:
${JSON.stringify(userAnswers, null, 2)}

Оцени каждое задание по критериям оценивания Республики Казахстан для ${gradeCtx.title} (дескрипторы и баллы).
Предоставь развернутый и доброжелательный вердикт:
1. 🏆 Итоговый результат: выстави набранный балл (например, 9/10 б.) и школьную оценку (5, 4, 3, 2).
2. 🔍 Подробный разбор каждого вопроса:
   - Задание 1: сколько баллов начислено, что отвечено верно, где неточность, эталонный правильный ответ.
   - Задание 2: сколько баллов начислено, точность расчета/формулы, эталонный ход решения.
   - Задание 3: сколько баллов начислено, полнота логики и вывода.
3. 💡 Рекомендация ИИ-тьютора: на какие правила и формулы обратить внимание для закрепления с учётом ${gradeCtx.title}.`;

    const tutorPrompt = buildTutorSystemPrompt(grade, language);
    const result = await generateWithGemini(prompt, tutorPrompt);
    return res.json({ feedback: result.text, model: result.model });
  } catch (error: any) {
    console.error('Gemini quiz check error:', error);
    return res.status(500).json({ error: error.message || 'Error checking quiz' });
  }
});

// ==========================================
// REMINDER SCHEDULER LOGIC
// ==========================================

// Canonical platform website URL
const CANONICAL_SITE_URL = 'https://qadam-ai.ai.studio';
let lastKnownSiteUrl =
  process.env.APP_URL ||
  process.env.SITE_URL ||
  CANONICAL_SITE_URL;

export interface UserReminderRecord {
  userId: string;
  name: string;
  language: string; // 'ru' | 'kz' | 'en'
  slot: 'morning' | 'afternoon' | 'evening' | 'custom';
  scheduledHour: number; // 0..23 (e.g. 9, 14, 20 or custom hour)
  customTime: string; // "HH:MM" e.g. "20:00"
  enabled: boolean;
  timezone?: string; // e.g. 'Asia/Almaty'
  timezoneOffset?: number; // Minutes from UTC (e.g. -300 for UTC+5 Kazakhstan)
  lastNotifiedDate?: string; // "YYYY-MM-DD"
  siteUrl?: string;
  updatedAt: string;
}

/**
 * Resolves the cleanest live site URL
 * Always uses the canonical URL https://qadam-ai.ai.studio
 */
function resolveSiteUrl(_req?: any, explicitUrl?: string): string {
  if (explicitUrl && typeof explicitUrl === 'string') {
    const trimmed = explicitUrl.trim();
    if ((trimmed.startsWith('http://') || trimmed.startsWith('https://')) &&
        !trimmed.includes('run.app') && !trimmed.includes('localhost') && !trimmed.includes('0.0.0.0')) {
      lastKnownSiteUrl = trimmed;
      return trimmed;
    }
  }
  return CANONICAL_SITE_URL;
}

// Persistent database of reminders backed by disk JSON file
const REMINDERS_FILE = path.join(__dirname, 'reminders_db.json');
const remindersDatabase = new Map<string, UserReminderRecord>();

function loadRemindersFromDisk() {
  try {
    if (fs.existsSync(REMINDERS_FILE)) {
      const data = JSON.parse(fs.readFileSync(REMINDERS_FILE, 'utf-8'));
      if (Array.isArray(data)) {
        for (const item of data) {
          if (item && item.userId) {
            const {
              telegramChatId: _tc,
              telegramBotToken: _tb,
              telegramEnabled: _te,
              lastTelegramNotifiedDate: _lt,
              ...cleanItem
            } = item;
            cleanItem.siteUrl = CANONICAL_SITE_URL;
            remindersDatabase.set(cleanItem.userId, cleanItem);
          }
        }
        console.log(`[Reminders DB] Loaded ${remindersDatabase.size} user records from disk with siteUrl=${CANONICAL_SITE_URL}`);
        saveRemindersToDisk();
      }
    }
  } catch (err) {
    console.warn('[Reminders DB] Could not load from disk:', err);
  }
}

function saveRemindersToDisk() {
  try {
    const list = Array.from(remindersDatabase.values());
    fs.writeFileSync(REMINDERS_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[Reminders DB] Could not save to disk:', err);
  }
}

// Initial load on server start
loadRemindersFromDisk();

// Helper to determine hour based on time slot (morning = 09:00, afternoon = 14:00, evening = 20:00)
function calculateTargetHour(slot: string, customTime: string, customHour?: number): number {
  switch (slot) {
    case 'morning':
      return 9; // 09:00
    case 'afternoon':
      return 14; // 14:00
    case 'evening':
      return 20; // 20:00
    case 'custom':
      if (customHour !== undefined && customHour >= 0 && customHour <= 23) {
        return customHour;
      }
      if (customTime && customTime.includes(':')) {
        const parsed = parseInt(customTime.split(':')[0], 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 23) return parsed;
      }
      return 20;
    default:
      return 20;
  }
}

// Единое стандартное время Казахстана (UTC+5: Астана, Алматы, Шымкент и все регионы РК)
export const KAZAKHSTAN_TIMEZONE = 'Asia/Almaty';

export function getKazakhstanTime(): { hour: number; minute: number; dateStr: string; timeFormatted: string } {
  const now = new Date();
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Almaty',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const hour = parseInt(map.hour, 10) % 24;
    const minute = parseInt(map.minute, 10);
    const dateStr = `${map.year}-${map.month}-${map.day}`;
    const timeFormatted = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    return { hour, minute, dateStr, timeFormatted };
  } catch {
    const utcHours = now.getUTCHours();
    const kzHour = (utcHours + 5) % 24;
    const kzMinute = now.getUTCMinutes();
    const timeFormatted = `${String(kzHour).padStart(2, '0')}:${String(kzMinute).padStart(2, '0')}`;
    const year = now.getUTCFullYear();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const day = String(now.getUTCDate()).padStart(2, '0');
    return { hour: kzHour, minute: kzMinute, dateStr: `${year}-${month}-${day}`, timeFormatted };
  }
}

// Прямой доступ к казахстанскому времени (UTC+5)
function getUserLocalTime(): { localHour: number; localMinute: number; localDateStr: string; timeFormatted: string } {
  const kz = getKazakhstanTime();
  return {
    localHour: kz.hour,
    localMinute: kz.minute,
    localDateStr: kz.dateStr,
    timeFormatted: kz.timeFormatted,
  };
}

// 1. API: Save or update user reminder settings into DB
app.post('/api/reminders/save', (req, res) => {
  try {
    const {
      userId = 'default_user',
      name = 'Оқушы',
      language = 'ru',
      slot = 'evening',
      customTime = '20:00',
      customHour,
      enabled = true,
      timezoneOffset,
      timezone,
      siteUrl,
    } = req.body;

    const scheduledHour = calculateTargetHour(slot, customTime, customHour);
    const resolvedSiteUrl = resolveSiteUrl(req, siteUrl);

    const record: UserReminderRecord = {
      userId,
      name,
      language,
      slot: slot as any,
      scheduledHour,
      customTime,
      enabled: Boolean(enabled),
      timezone: timezone || 'Asia/Almaty',
      timezoneOffset: typeof timezoneOffset === 'number' ? timezoneOffset : -300,
      siteUrl: resolvedSiteUrl,
      updatedAt: new Date().toISOString(),
    };

    remindersDatabase.set(userId, record);
    saveRemindersToDisk();
    const userLocal = getUserLocalTime();
    console.log(
      `[Reminders DB] Saved settings for user "${name}" (${userId}): slot=${slot}, scheduledHour=${scheduledHour}:00, siteUrl=${resolvedSiteUrl}, Kazakhstan time: ${userLocal.localHour}:00`
    );

    return res.json({
      success: true,
      message: 'Reminder preferences successfully saved to database',
      userLocalTime: `${userLocal.localHour}:00 (${userLocal.localDateStr})`,
      reminder: record,
    });
  } catch (error: any) {
    console.error('Error saving reminder preferences:', error);
    return res.status(500).json({ error: error.message || 'Failed to save reminder' });
  }
});

// 2. API: Get reminder settings
app.get('/api/reminders/:userId', (req, res) => {
  const { userId } = req.params;
  const record = remindersDatabase.get(userId);
  if (!record) {
    return res.json({ found: false });
  }
  const userLocal = getUserLocalTime();
  return res.json({ found: true, reminder: record, userLocalTime: `${userLocal.localHour}:00` });
});

// 3. API: Check if there is an active reminder pending for this user right now (Kazakhstan Time)
app.get('/api/reminders/check/:userId', (req, res) => {
  const { userId } = req.params;
  const record = remindersDatabase.get(userId);
  if (!record || !record.enabled) {
    return res.json({ shouldRemind: false });
  }

  // Kazakhstan standard time
  const { localHour, localDateStr } = getUserLocalTime();

  // Check if user's local hour matches their preferred scheduled hour
  const matchesHour = localHour === record.scheduledHour;
  const alreadySentToday = record.lastNotifiedDate === localDateStr;

  if (matchesHour && !alreadySentToday) {
    record.lastNotifiedDate = localDateStr;
    const message = generateReminderMessage(record, localHour);
    return res.json({
      shouldRemind: true,
      message,
      userLocalHour: localHour,
    });
  }

  return res.json({ shouldRemind: false, userLocalHour: localHour, scheduledHour: record.scheduledHour });
});

// 4. API: TEST SEND TRIGGER (/api/reminders/test_send) - Manual trigger on demand
app.post('/api/reminders/test_send', (req, res) => {
  try {
    const { userId = 'default_user', name, language } = req.body;
    let record = remindersDatabase.get(userId);

    if (!record) {
      // Create quick record on the fly for test
      record = {
        userId,
        name: name || 'Оқушы',
        language: language || 'ru',
        slot: 'evening',
        scheduledHour: 20,
        customTime: '20:00',
        enabled: true,
        timezoneOffset: new Date().getTimezoneOffset(),
        updatedAt: new Date().toISOString(),
      };
      remindersDatabase.set(userId, record);
    }

    const userLocal = getUserLocalTime();
    const message = generateReminderMessage(record, userLocal.localHour);

    console.log(
      `[Test Send Trigger] 🚀 Manually dispatched test reminder for user "${record.name}" (${userId}) at local hour ${userLocal.localHour}:00: "${message.title}"`
    );

    return res.json({
      success: true,
      dispatched: true,
      message,
      userLocalTime: `${userLocal.localHour}:00 (${userLocal.localDateStr})`,
      serverUtcTime: new Date().toISOString(),
      timezoneOffsetMinutes: record.timezoneOffset,
    });
  } catch (err: any) {
    console.error('Error executing test_send trigger:', err);
    return res.status(500).json({ error: err.message || 'Failed to trigger test reminder' });
  }
});



// Helper: build personalized motivational message based on actual hour
function generateReminderMessage(record: UserReminderRecord, currentHour?: number) {
  const name = record.name || 'Оқушы';
  const kz = getKazakhstanTime();
  const hour = typeof currentHour === 'number' ? currentHour : (typeof record.scheduledHour === 'number' ? record.scheduledHour : kz.hour);

  const isMorning = hour >= 5 && hour < 12;
  const isLunch = hour >= 12 && hour < 17;
  const isEvening = hour >= 17 && hour < 23;

  if (record.language === 'kz') {
    if (isMorning) {
      return {
        title: '☀️ Қадам AI: Таңғы чек-ин!',
        body: `${name}, бүгінгі сабақ кестесін қарап, күніңді сенімді баста!`,
      };
    } else if (isLunch) {
      return {
        title: '🍽️ Қадам AI: Түскі / Обеденный чек-ин!',
        body: `${name}, күннің бел ортасы! Бүгінгі сабақтарың қалай өтуде? Түсініксіз тақырыптарды түртіп ал!`,
      };
    } else if (isEvening) {
      return {
        title: '🌙 Қадам AI: Кешкі чек-ин!',
        body: `${name}, бүгінгі оқу нәтижелерін бағалап, БЖБ/ТЖБ алдындағы олқылықтарды толтырып ал!`,
      };
    } else {
      return {
        title: '🌌 Қадам AI: Түнгі чек-ин!',
        body: `${name}, барлық сабақтар пысықталған болса, ертеңгі күнге тынығып ал!`,
      };
    }
  } else {
    if (isMorning) {
      return {
        title: '☀️ Qadam AI: Утренний чек-ин!',
        body: `${name}, доброе утро! Проверь расписание уроков на сегодня и начни день с уверенностью!`,
      };
    } else if (isLunch) {
      return {
        title: '🍽️ Qadam AI: Обеденный чек-ин!',
        body: `${name}, разгар учебного дня! Как проходят сегодняшние уроки? Зафиксируй новые формулы и темы!`,
      };
    } else if (isEvening) {
      return {
        title: '🌙 Qadam AI: Вечерний чек-ин!',
        body: `${name}, время подвести итоги дня: оцени свои темы и разбери сложные вопросы с ИИ-тьютором!`,
      };
    } else {
      return {
        title: '🌌 Qadam AI: Ночной чек-ин!',
        body: `${name}, день подошёл к концу! Хорошо отдохни и наберись сил перед новым днем.`,
      };
    }
  }
}

// ==========================================
// BACKGROUND CRON / SCHEDULER (HOURLY WORKER)
// ==========================================
function startHourlyReminderCron() {
  console.log('[Scheduler Worker] Initialized hourly reminder cron background service');

  const executeHourlyCheck = async () => {
    const { hour: kzHour, minute: kzMinute, dateStr: kzDateStr } = getKazakhstanTime();

    console.log(
      `[Scheduler Worker] Kazakhstan time check at ${String(kzHour).padStart(2, '0')}:${String(kzMinute).padStart(2, '0')} (Total users in DB: ${remindersDatabase.size})`
    );

    let webNotificationsDispatched = 0;

    for (const [userId, record] of remindersDatabase.entries()) {
      if (!record.enabled) continue;

      // Check if Kazakhstan hour matches user's scheduled hour
      if (record.scheduledHour === kzHour) {
        // Web push reminder flag
        if (record.lastNotifiedDate !== kzDateStr) {
          record.lastNotifiedDate = kzDateStr;
          saveRemindersToDisk();
          webNotificationsDispatched++;
          const msg = generateReminderMessage(record, kzHour);
          console.log(
            `[Scheduler Worker] 🔔 Dispatched web daily reminder to user "${record.name}" (${userId}) at Kazakhstan hour ${kzHour}:00: "${msg.title}"`
          );
        }
      }
    }

    if (webNotificationsDispatched > 0) {
      console.log(
        `[Scheduler Worker] Hourly cycle completed: ${webNotificationsDispatched} web push reminders dispatched.`
      );
    }
  };

  // Run initial check right away on startup
  executeHourlyCheck();

  // Run check every 30 seconds so it triggers promptly when any user's local hour starts
  setInterval(executeHourlyCheck, 30000);
}

// Vite middleware in dev or static files in prod
async function startServer() {
  const distExists = fs.existsSync(path.resolve(__dirname, 'dist', 'index.html'));
  const isProd = process.env.NODE_ENV === 'production' || (distExists && process.env.NODE_ENV !== 'development');

  if (isProd && distExists) {
    // Anti-cache headers on HTML so users always receive fresh builds on redeploy
    app.use(
      express.static(path.resolve(__dirname, 'dist'), {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Qadam AI Server running at http://0.0.0.0:${PORT} (mode: ${isProd ? 'production static' : 'vite dev'})`);
    startHourlyReminderCron();
  });
}

startServer();
