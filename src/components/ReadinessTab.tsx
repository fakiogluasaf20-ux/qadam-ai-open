import React from 'react';
import { AppState, Language, Subject, ExamDate } from '../types';
import { translations } from '../i18n/translations';
import {
  Award,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Star,
} from 'lucide-react';
import { Topic } from '../types';

interface ReadinessTabProps {
  state: AppState;
  language: Language;
  onOpenExamModal: () => void;
  onDeleteExam: (examId: string) => void;
  onNavigateToAiTutor: (subjectId: string, topicTitle: string, actionType?: string) => void;
  onOpenTopicModal?: (subjectId?: string, topic?: Topic) => void;
}

export const ReadinessTab: React.FC<ReadinessTabProps> = ({
  state,
  language,
  onOpenExamModal,
  onDeleteExam,
  onNavigateToAiTutor,
  onOpenTopicModal,
}) => {
  const t = translations[language];

  const todayStr = new Date().toISOString().slice(0, 10);
  const [expandedSubjects, setExpandedSubjects] = React.useState<Record<string, boolean>>({});
  const [showEmptySubjects, setShowEmptySubjects] = React.useState<boolean>(false);

  const toggleSubjectExpand = (subId: string) => {
    setExpandedSubjects((prev) => ({
      ...prev,
      [subId]: !prev[subId],
    }));
  };

  // Calculate subject readiness
  const subjectStats = state.subjects.map((sub) => {
    const subTopics = state.topics.filter((t) => t.subjectId === sub.id);
    const count = subTopics.length;
    const avgScore =
      count > 0
        ? subTopics.reduce((acc, top) => acc + top.score, 0) / count
        : 0;
    const readinessPercent = count > 0 ? Math.round((avgScore / 5) * 100) : 0;
    const weakTopics = subTopics.filter((t) => t.score <= 3);

    return {
      subject: sub,
      count,
      subTopics,
      avgScore: avgScore.toFixed(1),
      readinessPercent,
      weakTopicsCount: weakTopics.length,
      weakTopics,
    };
  });

  // Overall grade readiness index
  const subjectsWithTopics = subjectStats.filter((s) => s.count > 0);
  const emptySubjects = subjectStats.filter((s) => s.count === 0);
  const overallIndex =
    subjectsWithTopics.length > 0
      ? Math.round(
          subjectsWithTopics.reduce((acc, s) => acc + s.readinessPercent, 0) /
            subjectsWithTopics.length
        )
      : 0;

  const getSubjectById = (id: string): Subject | undefined => {
    return state.subjects.find((s) => s.id === id);
  };

  const sortedExams = [...state.exams].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in pb-12">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 backdrop-blur-md p-6 rounded-3xl border border-indigo-100/70 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)]">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {t.readinessTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            {t.readinessSubtitle}
          </p>
        </div>

        <button
          onClick={onOpenExamModal}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-black shadow-md shadow-indigo-600/25 active:scale-95 transition-all flex items-center gap-1.5 self-start sm:self-center"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>{t.addExamBtn}</span>
        </button>
      </div>

      {/* Aggregate Readiness Hero Card */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-900/15 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-56 h-56 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          
          <div className="md:col-span-2 space-y-2">
            <span className="px-3 py-1 bg-white/10 border border-white/20 rounded-full text-xs font-bold text-indigo-200 uppercase tracking-wider">
              {t.overallReadiness}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
              Индекс готовности: {overallIndex}%
            </h3>
            <p className="text-xs sm:text-sm text-indigo-200 max-w-lg leading-relaxed font-medium">
              {state.topics.length === 0
                ? (language === 'kz'
                    ? `Старт с нуля: әзірге ${state.profile.grade || 'сынып'} бағдарламасы бойынша тақырыптар қосылмаған. СОР және СОЧ-қа дайындық индексін көру үшін сабақ тақырыптарын қосыңыз.`
                    : `Старт с чистого листа: темы программы ${state.profile.grade || 'класса'} РК еще не зафиксированы. Добавьте темы уроков, чтобы система рассчитала ваш реальный индекс готовности к СОР и СОЧ.`)
                : `Рассчитан на основе ${state.topics.length} зафиксированных тем программы ${state.profile.grade || ''} РК.` +
                  (overallIndex >= 80
                    ? ' Отличный уровень! Высокая вероятность сдать предстоящие СОР и СОЧ на максимальные 100%.'
                    : ' Рекомендуем разобрать темы с оценкой 1-3 в ИИ-Тьюторе для гарантированного повышения баллов.')}
            </p>

            <div className="w-full bg-white/20 h-3 rounded-full overflow-hidden mt-3 max-w-md">
              <div
                className="bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-300 h-full rounded-full transition-all duration-500"
                style={{ width: `${overallIndex}%` }}
              />
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/15 flex flex-col items-center justify-center text-center">
            <span className="text-4xl sm:text-5xl font-black text-amber-300">
              {overallIndex}%
            </span>
            <span className="text-xs font-bold text-indigo-100 mt-1">
              {overallIndex >= 85
                ? 'Высокая готовность ✓'
                : overallIndex >= 70
                ? 'Хороший уровень ⚡'
                : 'Требуется повторение ⚠️'}
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Left Column (Subject Readiness Progress Bars), Right Column (Exam Calendar) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        
        {/* Left Column: Subjects Readiness Breakdown */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-lg font-black text-slate-900">
              {language === 'kz' ? 'Пәндер бойынша дайындық' : 'Готовность по предметам'}
            </h3>
            <span className="text-xs font-bold text-slate-500">
              {state.subjects.length} предметов
            </span>
          </div>

          {/* When no subjects have data yet: compact table with action */}
          {subjectsWithTopics.length === 0 ? (
            <div className="bg-white/95 rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
              <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    {language === 'kz' ? 'Пәндер мониторингі (ҚР стандарты)' : 'Мониторинг предметов (стандарт РК)'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {language === 'kz'
                      ? 'Дайындық деңгейін есептеу үшін кез келген пәнге тақырып қосыңыз'
                      : 'Компактная сводка: выберите предмет, чтобы зафиксировать тему или оценку'}
                  </p>
                </div>
                {onOpenTopicModal && (
                  <button
                    onClick={() => onOpenTopicModal()}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm shrink-0 transition-all active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>{language === 'kz' ? 'Тақырып қосу' : 'Добавить тему'}</span>
                  </button>
                )}
              </div>

              {/* High-density compact table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200/60 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-2.5 px-4">{language === 'kz' ? 'Пән' : 'Предмет'}</th>
                      <th className="py-2.5 px-3 text-center">{language === 'kz' ? 'Код' : 'Код'}</th>
                      <th className="py-2.5 px-3">{language === 'kz' ? 'Дайындық' : 'Готовность'}</th>
                      <th className="py-2.5 px-4 text-right">{language === 'kz' ? 'Әрекет' : 'Действие'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {subjectStats.map(({ subject }) => (
                      <tr key={subject.id} className="hover:bg-indigo-50/30 transition-colors">
                        <td className="py-2.5 px-4 font-bold text-slate-800 flex items-center gap-2.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: subject.color }}
                          />
                          <span className="truncate max-w-[180px] sm:max-w-xs">
                            {subject.name[language] || subject.name.ru}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-[11px] text-slate-500">
                          {subject.code}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                            {language === 'kz' ? 'Жазбалар жоқ' : 'Нет записей'}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          {onOpenTopicModal && (
                            <button
                              type="button"
                              onClick={() => onOpenTopicModal(subject.id)}
                              className="px-2.5 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer"
                            >
                              {language === 'kz' ? 'Қосу' : 'Оценить'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Active subjects with logged topics */}
              {subjectsWithTopics.map(({ subject, count, subTopics, avgScore, readinessPercent, weakTopicsCount, weakTopics }) => {
                const isHighRisk = count > 0 && parseFloat(avgScore) < 3.5;
                const isGood = count > 0 && parseFloat(avgScore) >= 4.2;
                const isExpanded = !!expandedSubjects[subject.id];

                return (
                  <div
                    key={subject.id}
                    className="bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-200/80 hover:border-indigo-200 shadow-sm transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-sm"
                          style={{ backgroundColor: subject.color }}
                        >
                          {subject.code}
                        </div>
                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900">
                            {subject.name[language] || subject.name.ru}
                          </h4>
                          <p className="text-[11px] text-slate-500 font-medium">
                            Тем изучено: {count} • Средний балл: {avgScore} / 5
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`text-base font-black ${
                            isHighRisk
                              ? 'text-rose-600'
                              : isGood
                              ? 'text-emerald-600'
                              : 'text-indigo-600'
                          }`}
                        >
                          {readinessPercent}%
                        </span>
                        {weakTopicsCount > 0 && (
                          <span className="block text-[10px] font-bold text-rose-500">
                            {weakTopicsCount} тем с пробелами
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isHighRisk
                            ? 'bg-rose-500'
                            : isGood
                            ? 'bg-emerald-500'
                            : 'bg-indigo-600'
                        }`}
                        style={{ width: `${readinessPercent}%` }}
                      />
                    </div>

                    {/* Weak topics quick trigger button */}
                    {weakTopicsCount > 0 && (
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-500 flex items-center gap-1 text-[11px]">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                          Требует внимания к СОР
                        </span>
                        <button
                          onClick={() =>
                            onNavigateToAiTutor(
                              subject.id,
                              weakTopics[0]?.title || '',
                              'review'
                            )
                          }
                          className="text-xs font-black text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                        >
                          <span>Разобрать слабую тему с ИИ</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {/* Toggle to view topics for this subject & Add Topic button */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        onClick={() => toggleSubjectExpand(subject.id)}
                        className="text-slate-600 hover:text-indigo-600 font-bold flex items-center gap-1 text-xs transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{isExpanded ? 'Скрыть темы предмета' : `Посмотреть темы (${count})`}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>

                      {onOpenTopicModal && (
                        <button
                          onClick={() => onOpenTopicModal(subject.id)}
                          className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 text-xs transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>Добавить тему</span>
                        </button>
                      )}
                    </div>

                    {/* Expanded topics list */}
                    {isExpanded && (
                      <div className="pt-2 space-y-2 animate-fade-in border-t border-slate-50">
                        {subTopics.length === 0 ? (
                          <p className="text-xs text-slate-400 italic py-1">
                            Пока нет добавленных тем по этому предмету.
                          </p>
                        ) : (
                          subTopics.map((top) => (
                            <div
                              key={top.id}
                              className="p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50/40 border border-slate-200/70 flex items-center justify-between gap-2 transition-colors"
                            >
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                                    top.score >= 4 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                  }`}>
                                    {top.score}/5 ★
                                  </span>
                                  <h5 className="text-xs font-bold text-slate-800">
                                    {top.title}
                                  </h5>
                                </div>
                                {top.notes && (
                                  <p className="text-[11px] text-slate-500 italic pl-1 line-clamp-1">
                                    «{top.notes}»
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {onOpenTopicModal && (
                                  <button
                                    onClick={() => onOpenTopicModal(subject.id, top)}
                                    className="text-[11px] font-bold text-slate-500 hover:text-indigo-600 px-2 py-1 rounded-lg hover:bg-white cursor-pointer"
                                  >
                                    Изменить
                                  </button>
                                )}
                                <button
                                  onClick={() => onNavigateToAiTutor(subject.id, top.title, 'review')}
                                  className="p-1 text-indigo-600 hover:bg-indigo-100/60 rounded-lg cursor-pointer"
                                  title="Повторить с ИИ"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Collapsible section for subjects without topics yet */}
              {emptySubjects.length > 0 && (
                <div className="bg-white/90 rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setShowEmptySubjects(!showEmptySubjects)}
                    className="w-full flex items-center justify-between text-left text-xs font-bold text-slate-700 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-slate-300" />
                      <span>
                        {language === 'kz'
                          ? `Бағаланбаған пәндер (${emptySubjects.length})`
                          : `Остальные предметы (${emptySubjects.length})`}
                      </span>
                      <span className="text-[11px] text-slate-400 font-normal hidden sm:inline">
                        {language === 'kz' ? '— басу арқылы ашу' : '— компактный список'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-400">
                      <span className="text-[11px]">{showEmptySubjects ? (language === 'kz' ? 'Жасыру' : 'Свернуть') : (language === 'kz' ? 'Көрсету' : 'Развернуть')}</span>
                      {showEmptySubjects ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>

                  {showEmptySubjects && (
                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 animate-in fade-in">
                      {emptySubjects.map(({ subject }) => (
                        <div
                          key={subject.id}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 hover:bg-indigo-50/50 hover:border-indigo-200 transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-7 h-7 rounded-lg text-white font-black text-[10px] flex items-center justify-center shrink-0"
                              style={{ backgroundColor: subject.color }}
                            >
                              {subject.code}
                            </span>
                            <span className="text-xs font-bold text-slate-800 truncate">
                              {subject.name[language] || subject.name.ru}
                            </span>
                          </div>
                          {onOpenTopicModal && (
                            <button
                              type="button"
                              onClick={() => onOpenTopicModal(subject.id)}
                              className="px-2 py-1 text-[11px] font-bold text-indigo-600 hover:bg-indigo-100 rounded-lg shrink-0 transition-colors cursor-pointer"
                            >
                              + {language === 'kz' ? 'Қосу' : 'Добавить'}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: SOR & SOCH Calendar */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-lg font-black text-slate-900">
              {t.upcomingExamsTitle}
            </h3>
            <span className="text-xs font-bold text-slate-500">
              {sortedExams.length} срезов
            </span>
          </div>

          {sortedExams.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white border border-slate-200">
              <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-500">
                {language === 'kz' ? 'БЖБ және ТЖБ әлі жоспарланбаған.' : 'СОР и СОЧ пока не запланированы.'}
              </p>
              <button
                onClick={onOpenExamModal}
                className="mt-3 px-3.5 py-1.5 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-colors cursor-pointer flex items-center gap-1.5 mx-auto"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{language === 'kz' ? 'Жоспарлау' : 'Запланировать'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedExams.map((exam) => {
                const sub = getSubjectById(exam.subjectId);
                const diffTime = new Date(exam.date).getTime() - new Date(todayStr).getTime();
                const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                const isUrgent = daysRemaining >= 0 && daysRemaining <= 3;
                const isPast = daysRemaining < 0;

                return (
                  <div
                    key={exam.id}
                    className="p-4 rounded-2xl bg-white/95 border border-slate-200/80 hover:border-indigo-200 shadow-sm transition-all space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-black text-white"
                          style={{ backgroundColor: sub?.color || '#4F46E5' }}
                        >
                          {sub?.code}
                        </span>
                        <span className="text-xs font-bold text-slate-500">
                          {exam.quarter} четверть
                        </span>
                      </div>

                      {/* Remaining Days Badge */}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                          isPast
                            ? 'bg-slate-100 text-slate-500'
                            : isUrgent
                            ? 'bg-rose-100 text-rose-700 animate-pulse'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isPast
                          ? 'Сдан'
                          : daysRemaining === 0
                          ? 'Сегодня!'
                          : `Через ${daysRemaining} дн.`}
                      </span>
                    </div>

                    <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                      {exam.title}
                    </h4>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1 text-[11px]">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                        {exam.date}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            onNavigateToAiTutor(
                              exam.subjectId,
                              exam.title,
                              'quiz'
                            )
                          }
                          className="text-[11px] font-black text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Мини-тест</span>
                        </button>
                        <button
                          onClick={() => onDeleteExam(exam.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Удалить"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
