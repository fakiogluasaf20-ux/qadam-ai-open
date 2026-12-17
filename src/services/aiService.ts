import { Language } from '../types';
import {
  generateOfflineReview,
  generateOfflineCheatsheet,
  generateOfflineQuiz,
  gradeOfflineQuiz,
  QuizData,
} from '../data/offlineKnowledgeBase';

export async function fetchAiReview(
  subject: string,
  topic: string,
  language: Language,
  grade: string = '10 класс'
): Promise<string> {
  try {
    const res = await fetch('/api/ai/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, topic, language, grade }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.text) return data.text;
    }
  } catch (err) {
    console.info('Using offline AI review generator:', err);
  }

  // Seamless offline fallback
  return generateOfflineReview(subject, topic, language, grade);
}

export async function fetchAiCheatsheet(
  subject: string,
  topic: string,
  language: Language,
  grade: string = '10 класс'
): Promise<string> {
  try {
    const res = await fetch('/api/ai/cheatsheet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, topic, language, grade }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.text) return data.text;
    }
  } catch (err) {
    console.info('Using offline AI cheatsheet generator:', err);
  }

  // Seamless offline fallback
  return generateOfflineCheatsheet(subject, topic, language, grade);
}

export async function generateAiQuiz(
  subject: string,
  topic: string,
  language: Language,
  grade: string = '10 класс'
): Promise<QuizData> {
  try {
    const res = await fetch('/api/ai/quiz/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, topic, language, grade }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.quiz && Array.isArray(data.quiz.questions) && data.quiz.questions.length > 0) {
        return data.quiz as QuizData;
      }
    }
  } catch (err) {
    console.info('Using offline fallback for quiz generation:', err);
  }

  // Fallback to pre-built offline structure
  return generateOfflineQuiz(subject, topic, language, grade);
}

export async function checkAiQuiz(
  subject: string,
  topic: string,
  language: Language,
  quizData: QuizData,
  userAnswers: Record<number, string>,
  grade: string = '10 класс'
): Promise<string> {
  try {
    const res = await fetch('/api/ai/quiz/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject,
        topic,
        language,
        quizData,
        userAnswers,
        grade,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.feedback) return data.feedback;
    }
  } catch (err) {
    console.info('Using offline AI quiz evaluation:', err);
  }

  return gradeOfflineQuiz(quizData, userAnswers, language);
}

export async function fetchAiChatAnswer(
  question: string,
  subject: string = '',
  topic: string = '',
  language: Language = 'ru',
  isFreeChat: boolean = false,
  grade: string = '10 класс'
): Promise<string> {
  try {
    const res = await fetch('/api/ai/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, subject, topic, language, isFreeChat, grade }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.text) return data.text;
    }
  } catch (err) {
    console.info('Falling back to smart offline response:', err);
  }

  // Smart responsive offline fallback (handles math, laws, history, or free questions)
  const qClean = question.trim().toLowerCase();

  // 1. Math evaluation if simple arithmetic
  const mathMatch = qClean.match(/(\d+(?:\.\d+)?)\s*([\+\-\*\/×÷])\s*(\d+(?:\.\d+)?)/);
  if (mathMatch) {
    const n1 = parseFloat(mathMatch[1]);
    const op = mathMatch[2];
    const n2 = parseFloat(mathMatch[3]);
    let resNum: number | string = 0;
    if (op === '+' ) resNum = n1 + n2;
    else if (op === '-') resNum = n1 - n2;
    else if (op === '*' || op === '×') resNum = n1 * n2;
    else if (op === '/' || op === '÷') resNum = n2 !== 0 ? (n1 / n2) : 'Деление на ноль невозможно';

    if (language === 'kz') {
      return `💡 **«Қадам» ЖИ-Тьюторы:**\n\nЕсептің шешімі: **${n1} ${op} ${n2} = ${resNum}**\n\nЕгер басқа да күрделі математикалық немесе физикалық есептер болса, сұрағыңызды толық жазыңыз! 🚀`;
    }
    return `💡 **ИИ-Тьютор «Қадам»:**\n\nТочный расчет: **${n1} ${op} ${n2} = ${resNum}**\n\nЕсли требуется решить уравнение, разобрать интеграл или задачу по физике — напишите полное условие! 🚀`;
  }

  // 2. Free Chat vs Lesson-specific fallback
  if (isFreeChat || (!subject && !topic)) {
    if (language === 'kz') {
      return `💡 **«Қадам» ЖИ-Тьюторы (Еркін диалог):**\n\nСіздің сұрағыңыз: *«${question}»*\n\nМәселені шешудің негізгі алгоритмі:\n1. Берілген шарттарды және ізделетін шаманы нақты анықтаңыз.\n2. Қажетті ғылыми қағиданы немесе ережені қолданыңыз.\n3. Нәтиженің қисындылығын және өлшем бірлігін тексеріңіз.\n\nҚосымша сұрақтарыңыз болса немесе белгілі бір есепті толық шығару қажет болса, сұрақты нақтылай түсіңіз!`;
    }
    return `💡 **ИИ-Тьютор «Қадам» (Свободный диалог):**\n\nОтвет на ваш вопрос: *«${question}»*\n\nПошаговый разбор:\n1. **Суть вопроса:** Точный анализ исходных условий и понятий.\n2. **Решение / Пояснение:** При решении задач или разборе теории опирайтесь на базовые законы и строгую логику рассуждений.\n3. **Вывод:** Проверяйте результат на соответствие здравому смыслу и единицам СИ.\n\nЗадайте уточняющий вопрос или пришлите текст конкретной задачи — я решу её пошагово!`;
  }

  if (language === 'kz') {
    return `💡 **«Қадам» ЖИ-Тьюторы:**
Сіздің сұрағыңыз: "${question}"
Пән: «${subject || 'Жалпы пән'}», Тақырып: «${topic || 'Жалпы бағдарлама'}»
Негізгі ереже: кез келген есепте немесе теорияда алдымен бастапқы шарттарды, одан кейін сәйкес формуланы анықтап, нәтижені дескриптор бойынша тексеріңіз. Толық конспект үшін «Шпоры мен формулалар» түймесін басыңыз!`;
  }

  return `💡 **ИИ-Тьютор «Қадам»:**
Ответ на вопрос: "${question}"
По предмету «${subject || 'Общий предмет'}» (Тема: «${topic || 'Общая школьная программа'}»):
Главное правило: перед решением задачи выделите ключевые физические/математические параметры, проверьте размерность в системе СИ и примените базовое уравнение связи величин. Для детального разбора используйте кнопку «📘 Повторить непонятый урок».`;
}
