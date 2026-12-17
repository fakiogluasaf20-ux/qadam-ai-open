import React, { useState } from 'react';
import { AppState, Language, Topic, Subject, Lesson, ExamDate } from '../types';
import { translations } from '../i18n/translations';
import { EveningBanner } from './EveningBanner';
import { getCurriculumForGrade } from '../data/kazakhstanCurriculum';
import {
  BookOpen,
  Star,
  AlertTriangle,
  Calendar,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Clock,
  CheckCircle2,
  ChevronRight,
  Award,
  Zap,
  Plus,
} from 'lucide-react';

interface DashboardTabProps {
  state: AppState;
  language: Language;
  onOpenTopicModal: (subjectId?: string, topic?: Topic) => void;
  onNavigateToAiTutor: (subjectId: string, topicTitle: string, actionType?: string) => void;
  onTabChange: (tab: string) => void;
  onSwitchGrade?: (grade: string) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  state,
  language,
  onOpenTopicModal,
  onNavigateToAiTutor,
  onTabChange,
  onSwitchGrade,
}) => {
  const t = translations[language];
  const [showEveningBanner, setShowEveningBanner] = useState(() => {
    try {
      return sessionStorage.getItem('qadam_dismiss_checkin_banner') !== 'true';
    } catch {
      return true;
    }
  });
  const [progressFilter, setProgressFilter] = useState<string>('all');

  // Stats calculation
  const totalTopics = state.topics.length;
  const avgMastery =
    totalTopics > 0
      ? (state.topics.reduce((acc, top) => acc + top.score, 0) / totalTopics).toFixed(1)
      : '0.0';

  const topicsNeedReview = state.topics.filter((top) => top.score <= 3);

  // Nearest upcoming exam
  const todayStr = new Date().toISOString().slice(0, 10);
  const upcomingExams = state.exams
    .filter((ex) => ex.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date));

  const nearestExam = upcomingExams[0];
  let daysToNearestExam: number | null = null;
  if (nearestExam) {
    const diffTime = new Date(nearestExam.date).getTime() - new Date(todayStr).getTime();
    daysToNearestExam = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  }

  // Spaced repetition & low score recommendations
  const recommendedTopics = state.topics
    .filter((top) => {
      if (top.score <= 3) return true;
      if (top.nextReviewDate && top.nextReviewDate <= todayStr) return true;
      return false;
    })
    .slice(0, 4);

  // Topics with progress (initialScore < score or any topic with initialScore)
  const improvedTopics = state.topics.filter(
    (top) => top.score > top.initialScore
  );
  const allComparedTopics = state.topics.filter(
    (top) => top.initialScore !== undefined
  );

  // Today's lessons from schedule
  // JS getDay(): 0 is Sunday, 1 is Monday ... 6 is Saturday
  const currentDayOfWeek = new Date().getDay() === 0 ? 1 : new Date().getDay();
  const todayLessons = state.schedule
    .filter((les) => les.dayOfWeek === currentDayOfWeek)
    .sort((a, b) => a.order - b.order);

  const getSubjectById = (id: string): Subject | undefined => {
    return state.subjects.find((s) => s.id === id);
  };

  const studentName = state.profile.name?.trim();
  const displayName =
    !studentName || studentName === 'Ученик' || studentName === 'Оқушы' || studentName === 'Student'
      ? (language === 'kz' ? 'Оқушы' : language === 'en' ? 'Student' : 'Ученик')
      : studentName;

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in pb-12">
      
      {/* Evening Check-in Banner */}
      {showEveningBanner && (
        <EveningBanner
          studentName={state.profile.name}
          language={language}
          onOpenTopicModal={() => onOpenTopicModal()}
          onDismiss={() => {
            setShowEveningBanner(false);
            try {
              sessionStorage.setItem('qadam_dismiss_checkin_banner', 'true');
            } catch {
              // ignore
            }
          }}
        />
      )}

      {/* Top Welcome / Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 backdrop-blur-md p-6 rounded-3xl border border-indigo-100/70 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {language === 'kz'
                ? `Сәлем, ${displayName}! 👋`
                : language === 'en'
                ? `Hello, ${displayName}! 👋`
                : `Привет, ${displayName}! 👋`}
            </h1>
            <span className="px-2.5 py-1 text-xs font-black bg-indigo-50 text-indigo-700 border border-indigo-200/80 rounded-full">
              {state.profile.grade || '10 класс'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            {t.appSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onOpenTopicModal()}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-black shadow-md shadow-indigo-600/25 active:scale-95 transition-all flex items-center gap-2"
          >
            <Star className="w-4 h-4 fill-white" />
            <span>{t.addTopicBtn}</span>
          </button>
          <button
            onClick={() => onTabChange('ai-tutor')}
            className="px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-xl text-xs sm:text-sm font-black shadow-md shadow-violet-600/25 active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.tabAiTutor}</span>
          </button>
          <button
            onClick={() => onTabChange('cabinet')}
            className="px-3 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs active:scale-95 cursor-pointer"
            title="Защита проекта 10 класс (100/100 баллов)"
          >
            <Award className="w-4 h-4 text-amber-600" />
            <span className="hidden sm:inline">{language === 'kz' ? 'Қорғау' : 'Защита'}</span>
            <span className="bg-amber-600 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">100 б.</span>
          </button>
        </div>
      </div>

      {/* Grade Selector & Curriculum Bar */}
      <div className="bg-white/90 backdrop-blur-md p-4 sm:p-5 rounded-3xl border border-indigo-100/70 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-base">🎒</span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-900">
              {language === 'kz' ? 'Оқу сыныбы (ҚР стандарты):' : 'Класс обучения (стандарт РК):'}
            </span>
            <span className="px-2.5 py-0.5 text-[11px] font-black bg-indigo-600 text-white rounded-lg shadow-sm">
              {state.profile.grade || '10 класс'}
            </span>
          </div>
          <span className="text-[11px] font-medium text-slate-500">
            {language === 'kz' ? getCurriculumForGrade(state.profile.grade).focusKz : getCurriculumForGrade(state.profile.grade).focusRu}
          </span>
        </div>

        {/* Grade Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {['5 класс', '6 класс', '7 класс', '8 класс', '9 класс', '10 класс', '11 класс'].map((gId) => {
            const isCurrent = (state.profile.grade || '').includes(gId.slice(0, 2));
            return (
              <button
                key={gId}
                type="button"
                onClick={() => onSwitchGrade && onSwitchGrade(gId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 transition-all ${
                  isCurrent
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 ring-2 ring-indigo-500/20 scale-[1.03]'
                    : 'bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 border border-slate-200/60'
                }`}
              >
                {gId === '11 класс' ? (language === 'kz' ? '11-сынып (ҰБТ)' : '11 класс (ЕНТ)') : gId}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Summary Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Total Topics */}
        <div className="bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-indigo-50 shadow-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">{t.statsTotalTopics}</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{totalTopics}</h3>
          </div>
        </div>

        {/* Avg Mastery */}
        <div className="bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-indigo-50 shadow-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
            <Star className="w-6 h-6 fill-amber-500 stroke-amber-500" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">{t.statsAvgMastery}</p>
            <div className="flex items-baseline gap-1 mt-0.5">
              <h3 className="text-2xl font-black text-slate-900">{avgMastery}</h3>
              <span className="text-xs font-bold text-slate-400">/ 5.0</span>
            </div>
          </div>
        </div>

        {/* Topics Need Review */}
        <div className="bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-indigo-50 shadow-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">{t.statsNeedReview}</p>
            <h3 className="text-2xl font-black text-rose-600 mt-0.5">{topicsNeedReview.length}</h3>
          </div>
        </div>

        {/* Nearest Exam Countdown */}
        <div className="bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-indigo-50 shadow-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">
              {nearestExam ? (nearestExam.type === 'sor' ? 'Ближайший СОР' : 'Ближайший СОЧ') : 'СОР / СОЧ'}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-slate-900">
                {daysToNearestExam !== null ? `${daysToNearestExam} дн.` : '—'}
              </span>
              {daysToNearestExam !== null && daysToNearestExam <= 3 && (
                <span className="px-1.5 py-0.5 text-[10px] font-black bg-rose-100 text-rose-700 rounded-md">
                  Срочно
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Column (Recommendations + Progress Slider), Right Column (Today's Lessons + Exam Radar) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        
        {/* Left Column (2 Cols wide) */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          
          {/* 🎯 Smart Recommendations Widget */}
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-indigo-100/70 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                    <Zap className="w-4 h-4 fill-indigo-600" />
                  </span>
                  <h3 className="text-lg font-black text-slate-900">
                    {t.recommendationsTitle}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {t.recommendationsSubtitle}
                </p>
              </div>

              <span className="px-2.5 py-1 text-xs font-black bg-rose-50 text-rose-600 rounded-xl border border-rose-200/60">
                {totalTopics === 0
                  ? (language === 'kz' ? '0 тақырып (таза бастау)' : '0 тем (старт с нуля)')
                  : `${recommendedTopics.length} темы`}
              </span>
            </div>

            {totalTopics === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-indigo-50/50 border border-indigo-100/80 text-indigo-950">
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                  <Star className="w-6 h-6 stroke-[2.2]" />
                </div>
                <h4 className="font-black text-sm text-slate-900 mb-1">
                  {language === 'kz' ? 'Тақырыптар әзірге жоқ — таза парақтан бастау!' : 'Чистый старт: темы уроков еще не зафиксированы'}
                </h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-4 leading-relaxed">
                  {language === 'kz'
                    ? 'Бүгінгі сабақтан алғашқы тақырыпты қосып, түсіну деңгейіңізді 1-ден 5-ке дейін бағалаңыз немесе ИИ-тьютордан көмек сұраңыз.'
                    : 'Добавьте первую тему урока и честно выставьте свой балл понимания (от 1 до 5) или разберите сложную задачу с ИИ-тьютором.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={() => onOpenTopicModal()}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-sm flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>{language === 'kz' ? 'Алғашқы тақырыпты қосу' : 'Добавить первую тему'}</span>
                  </button>
                  <button
                    onClick={() => onTabChange('ai-tutor')}
                    className="px-4 py-2 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-black shadow-sm flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                    <span>{language === 'kz' ? 'ИИ-тьютормен дайындалу' : 'Открыть ИИ-Тьютор'}</span>
                  </button>
                </div>
              </div>
            ) : recommendedTopics.length === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-emerald-50/50 border border-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="font-bold text-sm">{t.noTopicsToReview}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recommendedTopics.map((topic) => {
                  const sub = getSubjectById(topic.subjectId);
                  return (
                    <div
                      key={topic.id}
                      className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/80 hover:bg-indigo-50/40 border border-slate-200/80 hover:border-indigo-200 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="px-2 py-0.5 rounded-md text-[10px] font-black text-white"
                            style={{ backgroundColor: sub?.color || '#4F46E5' }}
                          >
                            {sub?.code || 'ПРЕДМЕТ'}
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            {sub?.name[language] || sub?.name.ru}
                          </span>
                          <span className="text-xs font-black text-rose-600 bg-rose-100/70 px-1.5 py-0.5 rounded-md">
                            Балл: {topic.score}/5
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                          {topic.title}
                        </h4>
                        {topic.notes && (
                          <p className="text-[11px] text-slate-500 italic line-clamp-1">
                            «{topic.notes}»
                          </p>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          onClick={() => onOpenTopicModal(topic.subjectId, topic)}
                          className="px-3 py-1.5 text-xs font-bold bg-white text-slate-700 hover:text-indigo-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          {t.updateScoreBtn}
                        </button>
                        <button
                          onClick={() =>
                            onNavigateToAiTutor(
                              topic.subjectId,
                              topic.title,
                              'review'
                            )
                          }
                          className="px-3 py-1.5 text-xs font-black bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm transition-all flex items-center gap-1 active:scale-95"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{t.reviewWithAiBtn}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 📈 Interactive Slider / Cards: "Было vs Стало" (Before vs After) */}
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-indigo-100/70 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                    <TrendingUp className="w-4 h-4 stroke-[2.5]" />
                  </span>
                  <h3 className="text-lg font-black text-slate-900">
                    {t.beforeAfterTitle}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {t.beforeAfterSubtitle}
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-black bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl border border-emerald-200">
                <span>{t.improvedTopicsCount}</span>
                <span className="text-sm font-black">{improvedTopics.length}</span>
              </div>
            </div>

            {/* Comparison Cards Grid */}
            {allComparedTopics.length === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-slate-500">
                <TrendingUp className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700 mb-1">
                  {language === 'kz' ? 'Өсім графигі таза парақтан басталады' : 'График роста «Было ➔ Стало» появится после работы над темами'}
                </p>
                <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                  {language === 'kz'
                    ? 'Тақырыптарды ИИ-мен қайталап, түсіну балыңызды жаңартқан соң, мұнда сіздің білім өсіміңіз шығады.'
                    : 'Когда вы зафиксируете темы уроков и улучшите их понимание с ИИ, здесь отобразится наглядная динамика роста в процентах.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {(improvedTopics.length > 0 ? improvedTopics : allComparedTopics).slice(0, 4).map((topic) => {
                  const sub = getSubjectById(topic.subjectId);
                  const diff = topic.score - topic.initialScore;
                  const percentGrowth = Math.round((diff / topic.initialScore) * 100);

                  return (
                    <div
                      key={topic.id}
                      className="p-4 rounded-2xl bg-gradient-to-r from-slate-50 to-indigo-50/30 border border-slate-200/80 hover:border-indigo-300 transition-all"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div>
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-black text-white mr-2"
                            style={{ backgroundColor: sub?.color || '#4F46E5' }}
                          >
                            {sub?.code || 'ПРЕДМЕТ'}
                          </span>
                          <span className="text-xs font-bold text-slate-600">
                            {sub?.name[language] || sub?.name.ru}
                          </span>
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 mt-1">
                            {topic.title}
                          </h4>
                        </div>

                        {diff > 0 && (
                          <span className="px-2 py-1 text-[11px] font-black bg-emerald-100 text-emerald-800 rounded-lg shrink-0">
                            +{percentGrowth}% рост
                          </span>
                        )}
                      </div>

                      {/* Visual Before vs After Bar */}
                      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                        
                        {/* Before (Было) */}
                        <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-slate-500 font-bold">{t.initialScoreLabel}</span>
                            <span className="font-black text-amber-600">{topic.initialScore} / 5</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-amber-400 h-full rounded-full transition-all"
                              style={{ width: `${(topic.initialScore / 5) * 100}%` }}
                            />
                          </div>
                        </div>

                        {/* After (Стало) */}
                        <div className="p-2.5 rounded-xl bg-white border border-indigo-200 shadow-sm">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-indigo-700 font-bold">{t.currentScoreLabel}</span>
                            <span className="font-black text-emerald-600">{topic.score} / 5 🌟</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full rounded-full transition-all"
                              style={{ width: `${(topic.score / 5) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Today's Schedule + Nearest Exam Alert */}
        <div className="space-y-6 sm:space-y-8">
          
          {/* 📅 Today's Schedule Card */}
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-indigo-100/70 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                  <Calendar className="w-4 h-4" />
                </span>
                <h3 className="text-base font-black text-slate-900">
                  {t.todaySchedule}
                </h3>
              </div>
              <button
                onClick={() => onTabChange('schedule')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5"
              >
                <span>Все дни</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {todayLessons.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                {t.noLessonsToday}
              </p>
            ) : (
              <div className="space-y-2.5">
                {todayLessons.map((les) => {
                  const sub = getSubjectById(les.subjectId);
                  return (
                    <div
                      key={les.id}
                      className="p-3 rounded-xl bg-slate-50/90 border border-slate-200/70 flex items-center justify-between gap-2.5 hover:bg-indigo-50/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 font-black text-xs text-slate-700 flex items-center justify-center shrink-0">
                          {les.order}
                        </span>
                        <div>
                          <h5 className="text-xs font-bold text-slate-900">
                            {sub?.name[language] || sub?.name.ru}
                          </h5>
                          <span className="text-[11px] text-slate-500 font-medium">
                            {les.classroom}
                          </span>
                        </div>
                      </div>

                      <span className="text-[11px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                        {les.timeStart}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 🎯 Nearest Exam Focus */}
          {nearestExam && (
            <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl p-5 text-white shadow-xl shadow-indigo-900/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none" />
              
              <div className="flex items-center gap-2 text-indigo-200 text-xs font-bold mb-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Ближайший контроль знаний РК</span>
              </div>

              <h4 className="text-sm sm:text-base font-black leading-snug">
                {nearestExam.title}
              </h4>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <div>
                  <span className="text-indigo-200 block text-[10px]">Дата сдачи:</span>
                  <span className="font-bold">{nearestExam.date}</span>
                </div>
                <div className="text-right">
                  <span className="text-indigo-200 block text-[10px]">Макс. балл:</span>
                  <span className="font-black text-amber-300">{nearestExam.maxPoints || 15} б.</span>
                </div>
              </div>

              <button
                onClick={() => onTabChange('readiness')}
                className="w-full mt-4 py-2.5 bg-white text-indigo-900 hover:bg-indigo-50 rounded-xl text-xs font-black shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <span>Подготовиться к СОР</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
