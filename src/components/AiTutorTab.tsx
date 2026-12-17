import React, { useState, useEffect, useRef } from 'react';
import { Subject, Topic, Language } from '../types';
import { translations } from '../i18n/translations';
import {
  fetchAiReview,
  fetchAiCheatsheet,
  generateAiQuiz,
  checkAiQuiz,
  fetchAiChatAnswer,
} from '../services/aiService';
import { QuizData } from '../data/offlineKnowledgeBase';
import { startSpeechRecognition, isSpeechSupported } from '../services/speechService';
import {
  triggerServerTestSend,
  showPushNotification,
  requestNotificationPermission,
} from '../services/notificationService';
import { FormattedMathText } from './FormattedMathText';
import { getAiQuickTopicsForGrade, getCurriculumForGrade } from '../data/kazakhstanCurriculum';
import {
  Sparkles,
  BookOpen,
  Zap,
  CheckCircle2,
  FileCheck,
  Send,
  Copy,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
  MessageSquare,
  HelpCircle,
  Award,
  Mic,
  MicOff,
} from 'lucide-react';

interface AiTutorTabProps {
  subjects: Subject[];
  topics: Topic[];
  language: Language;
  grade?: string;
  preselectedSubjectId?: string;
  preselectedTopicTitle?: string;
  initialAction?: 'review' | 'cheatsheet' | 'quiz' | 'chat';
  onOpenUpgrade?: () => void;
}

export const AiTutorTab: React.FC<AiTutorTabProps> = ({
  subjects,
  topics,
  language,
  grade = '10 класс',
  preselectedSubjectId,
  preselectedTopicTitle,
  initialAction = 'review',
  onOpenUpgrade,
}) => {
  const t = translations[language];
  const effectiveGrade = grade || '10 класс';
  const gradeCurriculum = getCurriculumForGrade(effectiveGrade);

  const [activeAction, setActiveAction] = useState<'review' | 'cheatsheet' | 'quiz' | 'chat'>(
    initialAction
  );

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    preselectedSubjectId || subjects[0]?.id || ''
  );

  const availableTopicsForSubject = topics.filter((t) => t.subjectId === selectedSubjectId);

  const [selectedTopicTitle, setSelectedTopicTitle] = useState<string>(
    preselectedTopicTitle || (availableTopicsForSubject[0]?.title || '')
  );

  const [customTopicInput, setCustomTopicInput] = useState<string>('');

  // AI Output states
  const [reviewResult, setReviewResult] = useState<string>('');
  const [cheatsheetResult, setCheatsheetResult] = useState<string>('');
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [quizFeedback, setQuizFeedback] = useState<string>('');

  const getInitialGreeting = (lang: Language) => {
    if (lang === 'kz') {
      return 'Сәлем! 👋 Мен «Қадам» интерактивті ЖИ-тьюторымын. Еркін диалог режимінде сіз кез келген тақырыптан, есептен, формуладан немесе үй тапсырмасынан сұрақ қоя аласыз. Мұнда пән мен сабақты таңдаудың қажеті жоқ — сұрағыңызды тікелей жазыңыз! 🚀';
    }
    return 'Привет! 👋 Я интерактивный ИИ-тьютор «Қадам». В режиме свободного диалога вы можете задать абсолютно любой вопрос по математике, физике, химии, языкам, программированию, домашним заданиям или поступлению — без привязки к предметам и урокам. Напишите свой вопрос или выберите быстрый пример ниже! 🚀';
  };

  // Chat states
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text:
        language === 'kz'
          ? 'Сәлем! 👋 Мен «Қадам» интерактивті ЖИ-тьюторымын. Еркін диалог режимінде сіз кез келген тақырыптан, есептен, формуладан немесе үй тапсырмасынан сұрақ қоя аласыз. Мұнда пән мен сабақты таңдаудың қажеті жоқ — сұрағыңызды тікелей жазыңыз! 🚀'
          : 'Привет! 👋 Я интерактивный ИИ-тьютор «Қадам». В режиме свободного диалога вы можете задать абсолютно любой вопрос по математике, физике, химии, языкам, программированию, домашним заданиям или поступлению — без привязки к предметам и урокам. Напишите свой вопрос или выберите быстрый пример ниже! 🚀',
    },
  ]);
  const [chatInput, setChatInput] = useState<string>('');

  // Loading & utility states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Voice recording state
  const [isListeningChat, setIsListeningChat] = useState<boolean>(false);
  const [isListeningCustomTopic, setIsListeningCustomTopic] = useState<boolean>(false);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      if (speechRecRef.current) {
        speechRecRef.current.stop();
        speechRecRef.current = null;
      }
    };
  }, []);

  const toggleVoiceInputChat = () => {
    if (isListeningChat && speechRecRef.current) {
      speechRecRef.current.stop();
      speechRecRef.current = null;
      setIsListeningChat(false);
      return;
    }

    if (speechRecRef.current) {
      speechRecRef.current.stop();
      speechRecRef.current = null;
      setIsListeningCustomTopic(false);
    }

    const rec = startSpeechRecognition(language, {
      onResult: (text) => {
        setChatInput(text);
      },
      onError: (err) => {
        console.warn('Speech error in chat:', err);
        setIsListeningChat(false);
        speechRecRef.current = null;
      },
      onEnd: () => {
        setIsListeningChat(false);
        speechRecRef.current = null;
      },
    });

    if (rec) {
      speechRecRef.current = rec;
      setIsListeningChat(true);
    }
  };

  const toggleVoiceInputCustomTopic = () => {
    if (isListeningCustomTopic && speechRecRef.current) {
      speechRecRef.current.stop();
      speechRecRef.current = null;
      setIsListeningCustomTopic(false);
      return;
    }

    if (speechRecRef.current) {
      speechRecRef.current.stop();
      speechRecRef.current = null;
      setIsListeningChat(false);
    }

    const rec = startSpeechRecognition(language, {
      onResult: (text) => {
        setCustomTopicInput(text);
      },
      onError: (err) => {
        console.warn('Speech error in custom topic:', err);
        setIsListeningCustomTopic(false);
        speechRecRef.current = null;
      },
      onEnd: () => {
        setIsListeningCustomTopic(false);
        speechRecRef.current = null;
      },
    });

    if (rec) {
      speechRecRef.current = rec;
      setIsListeningCustomTopic(true);
    }
  };

  useEffect(() => {
    if (preselectedSubjectId) setSelectedSubjectId(preselectedSubjectId);
    if (preselectedTopicTitle) setSelectedTopicTitle(preselectedTopicTitle);
    if (initialAction) setActiveAction(initialAction);
  }, [preselectedSubjectId, preselectedTopicTitle, initialAction]);

  // When subject changes, pick first topic title if available
  const handleSubjectChange = (newSubjectId: string) => {
    setSelectedSubjectId(newSubjectId);
    const subTopics = topics.filter((t) => t.subjectId === newSubjectId);
    if (subTopics.length > 0) {
      setSelectedTopicTitle(subTopics[0].title);
    } else {
      setSelectedTopicTitle('');
    }
  };

  const getActiveSubject = () => subjects.find((s) => s.id === selectedSubjectId);
  const activeSubject = getActiveSubject();
  const currentTopic = customTopicInput.trim() || selectedTopicTitle || (language === 'kz' ? `${effectiveGrade} негізгі тақырыптары` : `Базовые понятия ${effectiveGrade}`);

  // 1. Generate Review
  const handleGenerateReview = async () => {
    setIsLoading(true);
    setReviewResult('');
    const subName = activeSubject?.name[language] || activeSubject?.name.ru || 'Предмет РК';
    const result = await fetchAiReview(subName, currentTopic, language, effectiveGrade);
    setReviewResult(result);
    setIsLoading(false);
  };

  // 2. Generate Cheatsheet
  const handleGenerateCheatsheet = async () => {
    setIsLoading(true);
    setCheatsheetResult('');
    const subName = activeSubject?.name[language] || activeSubject?.name.ru || 'Предмет РК';
    const result = await fetchAiCheatsheet(subName, currentTopic, language, effectiveGrade);
    setCheatsheetResult(result);
    setIsLoading(false);
  };

  // 3. Generate Quiz
  const handleGenerateQuiz = async () => {
    setIsLoading(true);
    setQuizFeedback('');
    setUserAnswers({});
    const subName = activeSubject?.name[language] || activeSubject?.name.ru || 'Предмет РК';
    const data = await generateAiQuiz(subName, currentTopic, language, effectiveGrade);
    setQuizData(data);
    setIsLoading(false);
  };

  // Check Quiz answers
  const handleCheckQuiz = async () => {
    if (!quizData) return;
    setIsLoading(true);
    const subName = activeSubject?.name[language] || activeSubject?.name.ru || 'Предмет РК';
    const feedback = await checkAiQuiz(subName, currentTopic, language, quizData, userAnswers, effectiveGrade);
    setQuizFeedback(feedback);
    setIsLoading(false);
  };

  // Chat send
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isLoading) return;

    const userText = chatInput.trim();
    setChatMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');

    // Hidden test commands for manual server dispatch (/test_send, /test)
    if (
      userText === '/test_send' ||
      userText === '/test' ||
      userText.toLowerCase() === 'тест_отправка'
    ) {
      setIsLoading(true);
      await requestNotificationPermission();
      const res = await triggerServerTestSend('student', 'Оқушы', language);

      if (res.success && res.message) {
        showPushNotification(res.message.title, res.message.body);
      }

      const reportText = `🔔 **[Серверный тест /test_send выполнен!]**\n\n` +
        `- **Web Push:** ${res.success ? '✓ Сгенерировано и отправлено' : 'Не доставлено'}\n` +
        `- **Локальное время:** ${res.userLocalTime || 'Определено'}\n` +
        `- **Серверное время:** ${res.serverUtcTime || new Date().toISOString()}`;

      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: reportText,
        },
      ]);

      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    // Free dialogue mode without artificial subject bounds
    const answer = await fetchAiChatAnswer(userText, '', '', language, true, effectiveGrade);
    setChatMessages((prev) => [...prev, { sender: 'ai', text: answer }]);
    setIsLoading(false);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeechToggle = (textToRead: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToRead.slice(0, 500));
      utterance.lang = language === 'kz' ? 'kk-KZ' : language === 'en' ? 'en-US' : 'ru-RU';
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl p-6 text-white shadow-xl shadow-indigo-900/15 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-amber-300 shadow-inner">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                {t.aiTutorTitle}
              </h2>
              <p className="text-xs sm:text-sm text-indigo-200 mt-0.5 font-medium">
                {t.aiTutorSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
            <span className="px-3.5 py-1.5 bg-white/20 backdrop-blur-md border border-white/30 rounded-xl text-xs font-black text-white flex items-center gap-1.5 shadow-sm">
              <span>🎒</span>
              <span>{effectiveGrade}</span>
              <span className="text-indigo-200 font-normal hidden md:inline">({language === 'kz' ? gradeCurriculum.levelKz : gradeCurriculum.levelRu})</span>
            </span>
            <span className="px-3.5 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-xs font-bold text-indigo-100 flex items-center gap-2 shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Google Gemini AI</span>
            </span>
            {onOpenUpgrade && (
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 rounded-xl text-xs font-semibold text-white/95 flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                <span>{language === 'kz' ? 'PRO нұсқасы' : 'Тариф PRO'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 Interactive Action Selector Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        {[
          { id: 'review', label: t.actionReviewLesson, Icon: BookOpen },
          { id: 'cheatsheet', label: t.actionCheatsheet, Icon: Zap },
          { id: 'quiz', label: t.actionMiniQuiz, Icon: FileCheck },
          { id: 'chat', label: t.actionChat, Icon: MessageSquare },
        ].map((act) => {
          const isCurrent = activeAction === act.id;
          const ActionIcon = act.Icon;
          return (
            <button
              key={act.id}
              onClick={() => setActiveAction(act.id as any)}
              className={`p-3.5 rounded-2xl border text-left font-bold transition-all flex flex-col justify-between h-24 cursor-pointer ${
                isCurrent
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20 ring-2 ring-indigo-500/20'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200/80 shadow-2xs'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  isCurrent ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-600'
                }`}
              >
                <ActionIcon className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="text-xs leading-tight font-extrabold">{act.label}</span>
            </button>
          );
        })}
      </div>

      {/* Subject & Topic Selection Panel (for Review, Cheatsheet, Quiz) */}
      {activeAction !== 'chat' && (
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-indigo-100/70 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Subject Picker */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.selectSubjectForAi}
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name[language] || sub.name.ru} ({sub.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Topic Picker from Logged Topics */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.selectTopicForAi}
              </label>
              <select
                value={selectedTopicTitle}
                onChange={(e) => {
                  setSelectedTopicTitle(e.target.value);
                  setCustomTopicInput('');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              >
                {availableTopicsForSubject.length > 0 ? (
                  availableTopicsForSubject.map((top) => (
                    <option key={top.id} value={top.title}>
                      [{top.score}★] {top.title}
                    </option>
                  ))
                ) : (
                  <option value="">Нет тем в базе (введите тему вручную ниже)</option>
                )}
              </select>
            </div>
          </div>

          {/* Or Custom Topic Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-slate-500">
                {t.orEnterCustomTopic}
              </label>
              {isSpeechSupported() && (
                <span className="text-[10px] text-indigo-600 font-bold flex items-center gap-1">
                  🎙️ Голосовой ввод темы
                </span>
              )}
            </div>
            <div className="relative flex items-center">
              <input
                type="text"
                value={customTopicInput}
                onChange={(e) => setCustomTopicInput(e.target.value)}
                placeholder="например: Закон сохранения импульса или Теорема о трёх перпендикулярах..."
                className={`w-full pl-3.5 pr-10 py-2 rounded-xl border text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  isListeningCustomTopic
                    ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/30'
                    : 'border-slate-200 focus:border-indigo-600 bg-white'
                }`}
              />
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={toggleVoiceInputCustomTopic}
                  className={`absolute right-1.5 p-1.5 rounded-lg transition-all ${
                    isListeningCustomTopic
                      ? 'bg-rose-500 text-white animate-pulse shadow-md'
                      : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'
                  }`}
                  title={isListeningCustomTopic ? 'Остановить запись' : 'Голосовой ввод темы'}
                >
                  {isListeningCustomTopic ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
            {isListeningCustomTopic && (
              <p className="text-[10px] text-indigo-600 font-bold mt-1 flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                {t.listening} Говорите тему четко в микрофон...
              </p>
            )}
          </div>

          {/* Primary Action Button */}
          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Выбрано: <span className="text-slate-900 font-extrabold">{currentTopic}</span>
            </span>

            {activeAction === 'review' && (
              <button
                onClick={handleGenerateReview}
                disabled={isLoading}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-xs sm:text-sm shadow-md shadow-indigo-600/25 transition-all flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>{isLoading ? t.aiThinking : t.generateReviewBtn}</span>
              </button>
            )}

            {activeAction === 'cheatsheet' && (
              <button
                onClick={handleGenerateCheatsheet}
                disabled={isLoading}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-xs sm:text-sm shadow-md shadow-indigo-600/25 transition-all flex items-center gap-2"
              >
                <Zap className="w-4 h-4" />
                <span>{isLoading ? t.aiThinking : t.generateCheatsheetBtn}</span>
              </button>
            )}

            {activeAction === 'quiz' && (
              <button
                onClick={handleGenerateQuiz}
                disabled={isLoading}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-xs sm:text-sm shadow-md shadow-indigo-600/25 transition-all flex items-center gap-2"
              >
                <FileCheck className="w-4 h-4" />
                <span>{isLoading ? t.aiThinking : t.generateQuizBtn}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Dedicated Loading State Banner */}
      {isLoading && activeAction !== 'chat' && (
        <div className="bg-gradient-to-r from-indigo-50 via-white to-violet-50 rounded-3xl p-8 border border-indigo-200 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600">
              <Sparkles className="w-7 h-7 animate-spin text-indigo-600" />
            </div>
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <h4 className="text-sm sm:text-base font-black text-slate-900">
              {activeAction === 'review'
                ? 'Google Gemini AI формирует подробный разбор урока...'
                : activeAction === 'cheatsheet'
                ? 'Google Gemini AI составляет формулы и экспресс-шпаргалку...'
                : activeAction === 'quiz' && !quizFeedback
                ? 'Google Gemini AI составляет уникальные задания мини-СОР...'
                : 'Google Gemini AI проверяет ответы по дескрипторам РК...'}
            </h4>
            <p className="text-xs text-slate-500 font-medium mt-1 max-w-md">
              Синхронизация со стандартом программы 10 класса РК. Генерация занимает около 10–20 секунд.
            </p>
          </div>

          <div className="w-48 bg-slate-200 h-1.5 rounded-full overflow-hidden">
            <div className="bg-indigo-600 h-full rounded-full animate-pulse w-3/4"></div>
          </div>
        </div>
      )}

      {/* RESULT SECTION 1: Lesson Review Output */}
      {activeAction === 'review' && reviewResult && (
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-7 border border-indigo-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
              Разбор урока Qadam AI
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSpeechToggle(reviewResult)}
                className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors text-xs font-bold flex items-center gap-1"
                title="Озвучить"
              >
                {isSpeaking ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => handleCopy(reviewResult)}
                className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors text-xs font-bold flex items-center gap-1"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Скопировано!' : 'Копировать'}</span>
              </button>
            </div>
          </div>

          <div className="text-slate-800 text-xs sm:text-sm font-normal">
            <FormattedMathText content={reviewResult} />
          </div>
        </div>
      )}

      {/* RESULT SECTION 2: Cheatsheet & Formulas Output */}
      {activeAction === 'cheatsheet' && cheatsheetResult && (
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-7 border border-indigo-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-xs font-black uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
              Шпаргалка и формулы перед уроком
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCopy(cheatsheetResult)}
                className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors text-xs font-bold flex items-center gap-1"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Скопировано!' : 'Копировать'}</span>
              </button>
            </div>
          </div>

          <div className="text-slate-800 text-xs sm:text-sm font-normal">
            <FormattedMathText content={cheatsheetResult} />
          </div>
        </div>
      )}

      {/* RESULT SECTION 3: Interactive Mini-SOR / SOCH Quiz & Auto-grader */}
      {activeAction === 'quiz' && quizData && (
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-7 border border-indigo-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-black text-slate-900">
                {quizData.title}
              </h3>
              <p className="text-xs text-slate-500">
                {quizData.subject} • Максимальный балл: {quizData.totalPoints} б.
              </p>
            </div>
            <span className="px-3 py-1 text-xs font-black bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-200">
              3 задания СОР
            </span>
          </div>

          {/* Interactive Question Cards */}
          <div className="space-y-5">
            {quizData.questions.map((q, idx) => (
              <div
                key={q.id}
                className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {q.question}
                  </h4>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black bg-indigo-100 text-indigo-800 shrink-0">
                    {q.points} балла
                  </span>
                </div>

                {/* Student Answer Input */}
                <div>
                  <textarea
                    rows={3}
                    value={userAnswers[q.id] || ''}
                    onChange={(e) =>
                      setUserAnswers({ ...userAnswers, [q.id]: e.target.value })
                    }
                    placeholder={t.quizAnswerPlaceholder}
                    className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Submit for AI auto-grading */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              onClick={handleCheckQuiz}
              disabled={isLoading}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs sm:text-sm shadow-lg shadow-emerald-600/25 active:scale-95 transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
              <span>{isLoading ? 'Проверка ответов с ИИ...' : t.checkQuizBtn}</span>
            </button>
          </div>

          {/* AI Feedback & Score Report */}
          {quizFeedback && (
            <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-slate-900 space-y-3 animate-fade-in">
              <div className="flex items-center gap-2 text-emerald-800 font-black text-sm">
                <Award className="w-5 h-5 text-emerald-600" />
                <span>Результаты оценивания по дескрипторам РК:</span>
              </div>
              <div className="text-xs sm:text-sm leading-relaxed text-slate-800">
                <FormattedMathText content={quizFeedback} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ACTION 4: Freeform Dialogue / Chat with Tutor */}
      {activeAction === 'chat' && (
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-7 border border-indigo-100 shadow-sm flex flex-col h-[580px]">
          
          {/* Free Dialogue Header Banner */}
          <div className="pb-4 mb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">💬</span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  {language === 'kz' ? 'Еркін сұхбат — Кез келген сұрақтар' : 'Свободный диалог с Google Gemini AI'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black tracking-wide uppercase">
                  Онлайн
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {language === 'kz'
                  ? 'Пән немесе сабақты таңдаудың қажеті жоқ: кез келген есеп, формула, үй жұмысы, БЖБ/ТЖБ/ҰБТ дайындығы немесе өмірлік сұрақтар.'
                  : 'Без ограничений и выбора предметов: решение задач, формулы, объяснение тем, домашние задания, подготовка к СОР/СОЧ/ЕНТ или вопросы из жизни.'}
              </p>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                onClick={() => setChatMessages([{ sender: 'ai', text: getInitialGreeting(language) }])}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5 border border-slate-200/80"
                title="Очистить диалог"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'kz' ? 'Тазарту' : 'Очистить чат'}</span>
              </button>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto space-y-3.5 pr-2 scrollbar-thin">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 text-xs font-black shadow-sm">
                    ИИ
                  </div>
                )}
                <div
                  className={`max-w-[88%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white font-medium rounded-tr-none shadow-sm'
                      : 'bg-slate-50 text-slate-900 border border-slate-200/80 rounded-tl-none shadow-sm'
                  }`}
                >
                  {msg.sender === 'user' ? (
                    <div className="whitespace-pre-line">{msg.text}</div>
                  ) : (
                    <FormattedMathText content={msg.text} />
                  )}

                  {msg.sender === 'ai' && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-400">Google Gemini AI</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.text)}
                          className="hover:text-indigo-600 font-bold flex items-center gap-1 transition-colors px-1.5 py-0.5 rounded hover:bg-indigo-50"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copied ? 'Скопировано' : 'Копировать'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSpeechToggle(msg.text)}
                          className="hover:text-indigo-600 font-bold flex items-center gap-1 transition-colors px-1.5 py-0.5 rounded hover:bg-indigo-50"
                        >
                          {isSpeaking ? <VolumeX className="w-3 h-3 text-amber-600" /> : <Volume2 className="w-3 h-3" />}
                          <span>{isSpeaking ? 'Стоп' : 'Озвучить'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-indigo-600 font-bold p-3 bg-indigo-50/60 rounded-2xl border border-indigo-100 animate-pulse w-fit">
                <Sparkles className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Google Gemini AI формирует точный ответ...</span>
              </div>
            )}
          </div>

          {/* Quick prompt suggestions tailored to selected grade */}
          <div className="pt-2.5 pb-1 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold text-slate-400 shrink-0 mr-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{language === 'kz' ? `Сұрақтар (${effectiveGrade}):` : `Вопросы (${effectiveGrade}):`}</span>
            </span>
            {getAiQuickTopicsForGrade(effectiveGrade, language).map((suggested, idx) => (
              <button
                key={idx}
                type="button"
                onClick={async () => {
                  if (isLoading) return;
                  setChatMessages((prev) => [...prev, { sender: 'user', text: suggested }]);
                  setIsLoading(true);
                  const answer = await fetchAiChatAnswer(suggested, '', '', language, true, effectiveGrade);
                  setChatMessages((prev) => [...prev, { sender: 'ai', text: answer }]);
                  setIsLoading(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 text-[11px] font-bold shrink-0 transition-colors border border-slate-200/70"
              >
                {suggested}
              </button>
            ))}
          </div>

          {/* Chat Input Bar */}
          <form onSubmit={handleSendChat} className="pt-2 flex items-center gap-2">
            <div className="relative flex-1 flex items-center">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  isListeningChat
                    ? (language === 'kz' ? 'Тыңдап тұрмын... Сұрағыңызды айтыңыз' : 'Слушаю... Задайте ваш вопрос голосом')
                    : (language === 'kz'
                        ? 'Кез келген сұрақ немесе есепті жазыңыз (мысалы: «2x^2 - 5x + 2 = 0 шеш» немесе «Импульс заңы»)...'
                        : 'Задайте любой вопрос или задачу (например: «Реши 2x^2 - 5x + 2 = 0» или «Что такое закон сохранения импульса»)...')
                }
                className={`w-full pl-4 pr-11 py-3 rounded-xl border text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  isListeningChat
                    ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/30'
                    : 'border-slate-200 focus:border-indigo-600 bg-white'
                }`}
              />

              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={toggleVoiceInputChat}
                  className={`absolute right-2 p-2 rounded-lg transition-all ${
                    isListeningChat
                      ? 'bg-rose-500 text-white animate-pulse shadow-md'
                      : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'
                  }`}
                  title={isListeningChat ? 'Остановить запись' : 'Голосовой ввод вопроса (микрофон)'}
                >
                  {isListeningChat ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || !chatInput.trim()}
              className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs sm:text-sm shadow-md shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-1.5 shrink-0"
            >
              <span>{t.sendQuestionBtn}</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
