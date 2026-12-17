import React, { useState } from 'react';
import { AppState, Language, UserProfile, UserGoal } from '../types';
import { translations } from '../i18n/translations';
import {
  GraduationCap,
  Award,
  CheckCircle2,
  Clock,
  Cloud,
  Edit3,
  Flame,
  Shield,
  Sparkles,
  Plus,
  Trash2,
  ExternalLink,
  Check,
  BookOpen,
  Target,
  User,
  MapPin,
  School,
  Calendar,
  Printer,
  AlertCircle,
  Save,
  X,
  FileText,
  TrendingUp,
  Brain,
  Star,
  Rocket,
  ShieldCheck,
  BellRing,
  Copy,
  Crown,
  Smartphone,
  QrCode,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { getPublicAppUrl } from '../utils/appUrl';
import { GoogleAuthButton } from './GoogleAuthButton';

interface CabinetTabProps {
  state: AppState;
  language: Language;
  onUpdateProfile: (newProfile: UserProfile) => void;
  onNavigateToTab: (tabId: string) => void;
  onOpenTopicModal?: () => void;
  onNavigateToAiTutor?: (subjectId: string, topicTitle: string, actionType?: string) => void;
  onOpenUpgrade?: () => void;
  onUserChanged?: (user: { uid: string; email: string; name: string; photoURL: string } | null) => void;
}

const AVATAR_OPTIONS = [
  { id: 'graduate', label: 'Выпускник', icon: GraduationCap, bg: 'from-indigo-600 to-violet-600' },
  { id: 'rocket', label: 'Ракета', icon: Rocket, bg: 'from-amber-500 to-rose-600' },
  { id: 'brain', label: 'Умник', icon: Brain, bg: 'from-emerald-500 to-teal-600' },
  { id: 'star', label: 'Звезда', icon: Star, bg: 'from-yellow-400 to-amber-600' },
  { id: 'flame', label: 'Стрик', icon: Flame, bg: 'from-rose-500 to-red-600' },
];

export const CabinetTab: React.FC<CabinetTabProps> = ({
  state,
  language,
  onUpdateProfile,
  onNavigateToTab,
  onOpenTopicModal,
  onNavigateToAiTutor,
  onOpenUpgrade,
  onUserChanged,
}) => {
  const { profile, topics, subjects, exams } = state;
  const t = translations[language];

  // Edit profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editGrade, setEditGrade] = useState(profile.grade);
  const [editSchool, setEditSchool] = useState(profile.school || '');
  const [editCity, setEditCity] = useState(profile.city || '');
  const [editBio, setEditBio] = useState(profile.studentBio || '');
  const [editAvatar, setEditAvatar] = useState(profile.avatarIcon || 'graduate');

  // Goals state
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [goals, setGoals] = useState<UserGoal[]>(profile.goals || []);

  // Focus of the week
  const [focusText, setFocusText] = useState(profile.focusOfTheWeek || '');
  const [isEditingFocus, setIsEditingFocus] = useState(false);

  // Report modal
  const [showReportModal, setShowReportModal] = useState(false);

  // Link copy for cross-device sync
  const [linkCopied, setLinkCopied] = useState(false);
  const appShareUrl = getPublicAppUrl();

  const copyAppShareUrl = () => {
    navigator.clipboard.writeText(appShareUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  // Calculate statistics
  const totalTopicsCount = topics.length;
  const masteredTopics = topics.filter((t) => t.score >= 4).length;
  const reviewNeededTopics = topics.filter((t) => t.score <= 3).length;
  const averageScore = totalTopicsCount > 0
    ? (topics.reduce((sum, t) => sum + t.score, 0) / totalTopicsCount).toFixed(1)
    : '0.0';
  const masteryPercentage = totalTopicsCount > 0
    ? Math.round((masteredTopics / totalTopicsCount) * 100)
    : 0;
  const activeStreak = totalTopicsCount > 0 ? 1 : 0;

  // Next exam
  const pendingExams = exams.filter((e) => !e.completed);
  const nextExam = pendingExams.length > 0
    ? pendingExams.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0]
    : null;

  // Selected avatar config
  const selectedAvatarCfg = AVATAR_OPTIONS.find((a) => a.id === (profile.avatarIcon || 'graduate')) || AVATAR_OPTIONS[0];
  const AvatarIconComponent = selectedAvatarCfg.icon;

  const handleSaveProfile = () => {
    onUpdateProfile({
      ...profile,
      name: editName.trim() || 'Ученик',
      grade: editGrade.trim() || '10 класс',
      school: editSchool.trim(),
      city: editCity.trim(),
      studentBio: editBio.trim(),
      avatarIcon: editAvatar,
    });
    setIsEditingProfile(false);
  };

  const handleToggleGoal = (goalId: string) => {
    const updated = goals.map((g) => (g.id === goalId ? { ...g, completed: !g.completed } : g));
    setGoals(updated);
    onUpdateProfile({ ...profile, goals: updated });
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    const newG: UserGoal = {
      id: `goal-${Date.now()}`,
      title: newGoalTitle.trim(),
      completed: false,
    };
    const updated = [...goals, newG];
    setGoals(updated);
    setNewGoalTitle('');
    onUpdateProfile({ ...profile, goals: updated });
  };

  const handleDeleteGoal = (goalId: string) => {
    const updated = goals.filter((g) => g.id !== goalId);
    setGoals(updated);
    onUpdateProfile({ ...profile, goals: updated });
  };

  const handleSaveFocus = () => {
    onUpdateProfile({ ...profile, focusOfTheWeek: focusText });
    setIsEditingFocus(false);
  };

  const completedGoalsCount = goals.filter((g) => g.completed).length;
  const goalsProgress = goals.length > 0 ? Math.round((completedGoalsCount / goals.length) * 100) : 0;

  // Badges calculation
  const achievements = [
    {
      id: 'first-step',
      title: language === 'kz' ? 'Алғашқы қадам' : 'Первый шаг',
      desc: language === 'kz' ? 'Базаға кемінде 1 тақырып қосылды' : 'Оценена и добавлена хотя бы 1 тема',
      icon: '🎯',
      unlocked: totalTopicsCount >= 1,
      badge: language === 'kz' ? 'Игерілді' : 'Получено',
    },
    {
      id: 'sor-ready',
      title: language === 'kz' ? 'БЖБ / ТЖБ Шебері' : 'Мастер СОР / СОЧ',
      desc: language === 'kz' ? 'Жоспарланған бақылау жұмысы бар' : 'Запланирован СОР или СОЧ',
      icon: '📝',
      unlocked: exams.length >= 1,
      badge: language === 'kz' ? 'Белсенді' : 'В строю',
    },
    {
      id: 'ai-partner',
      title: language === 'kz' ? 'ИИ-Серіктес' : 'Друг ИИ-Тьютора',
      desc: language === 'kz' ? 'ИИ тьютормен дайындық жүргізілді' : 'Использование умного ИИ-тьютора',
      icon: '🤖',
      unlocked: true,
      badge: language === 'kz' ? 'Белсенді' : 'Доступен',
    },
    {
      id: 'high-mastery',
      title: language === 'kz' ? 'Үздік оқушы' : 'Отличник тем',
      desc: language === 'kz' ? '3 немесе одан көп тақырып 5 баллмен' : '3 или более тем усвоены на 5★',
      icon: '⭐',
      unlocked: topics.filter((t) => t.score === 5).length >= 3,
      badge: topics.filter((t) => t.score === 5).length >= 3
        ? (language === 'kz' ? 'Жетістік' : 'Достигнуто')
        : (language === 'kz' ? 'Процесте' : 'В процессе'),
    },
    {
      id: 'pin-protected',
      title: language === 'kz' ? 'Қауіпсіз оқу' : 'Личная безопасность',
      desc: language === 'kz' ? 'Қосымша PIN-кодпен қорғалған' : 'Профиль защищен 4-значным PIN-кодом',
      icon: '🛡️',
      unlocked: Boolean(profile.pinEnabled),
      badge: Boolean(profile.pinEnabled)
        ? (language === 'kz' ? 'Қорғалған' : 'Защищен')
        : (language === 'kz' ? 'Өшірулі' : 'Выключен'),
    },
  ];

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      
      {/* Top Hero: Student Identity Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-violet-900 text-white p-6 sm:p-8 shadow-xl shadow-indigo-950/20">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-20 -top-10 w-48 h-48 bg-violet-400/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-6">
            
            {/* Avatar */}
            <div className="relative group">
              <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr ${selectedAvatarCfg.bg} flex items-center justify-center text-white shadow-xl shadow-black/20 ring-4 ring-white/20`}>
                <AvatarIconComponent className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />
              </div>
              <button
                onClick={() => setIsEditingProfile(true)}
                className="absolute -bottom-1 -right-1 p-1.5 rounded-lg bg-white text-indigo-900 shadow-md hover:bg-slate-100 transition-colors"
                title={language === 'kz' ? 'Суретті өзгерту' : 'Изменить стиль'}
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Profile Info */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {profile.name || (language === 'kz' ? 'Оқушы' : 'Ученик')}
                </h1>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white backdrop-blur-md border border-white/20">
                  {profile.grade || '10 класс'}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/25 text-emerald-200 border border-emerald-400/30 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {language === 'kz' ? 'Оқушы аккаунты' : 'Активный ученик'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs sm:text-sm text-indigo-100/90 font-medium">
                <div className="flex items-center gap-1.5">
                  <School className="w-4 h-4 text-indigo-300" />
                  <span>{profile.school || (language === 'kz' ? 'Мектеп' : 'Школа / Лицей')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-indigo-300" />
                  <span>{profile.city || (language === 'kz' ? 'Астана' : 'Астана / Қазақстан')}</span>
                </div>
              </div>

              {profile.studentBio && (
                <p className="text-xs text-indigo-200/80 italic pt-1 max-w-xl">
                  «{profile.studentBio}»
                </p>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsEditingProfile(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all backdrop-blur-sm"
            >
              <Edit3 className="w-4 h-4" />
              <span>{language === 'kz' ? 'Профильді өңдеу' : 'Редактировать'}</span>
            </button>

            <button
              onClick={() => setShowReportModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-900 hover:bg-indigo-50 text-xs font-bold shadow-lg transition-all"
            >
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>{language === 'kz' ? 'Академиялық есеп' : 'Отчет успеваемости'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Academic Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Metric 1: Readiness % */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">
              {language === 'kz' ? 'Дайындық индексі' : 'Индекс готовности'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {masteryPercentage}%
            </span>
            <span className="text-xs font-semibold text-emerald-600">
              {masteredTopics} / {totalTopicsCount} {language === 'kz' ? 'тақырып' : 'тем'}
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, masteryPercentage)}%` }}
            />
          </div>
        </div>

        {/* Metric 2: Average Score */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">
              {language === 'kz' ? 'Орташа түсіну балы' : 'Средний балл'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Star className="w-4 h-4 fill-amber-500" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {averageScore}
            </span>
            <span className="text-xs font-semibold text-slate-500">/ 5.0</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            {reviewNeededTopics > 0
              ? (language === 'kz' ? `${reviewNeededTopics} тақырып қайталауды қажет етеді` : `${reviewNeededTopics} тем требуют повторения`)
              : (language === 'kz' ? 'Барлық тақырып жақсы игерілген ✓' : 'Все темы усвоены на высокий балл ✓')}
          </p>
        </div>

        {/* Metric 3: Next SOR / SOCH */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">
              {language === 'kz' ? 'Жақын арадағы БЖБ' : 'Ближайший СОР'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          {nextExam ? (
            <div>
              <div className="text-base sm:text-lg font-bold text-slate-900 truncate" title={nextExam.title}>
                {nextExam.title}
              </div>
              <p className="text-xs text-rose-600 font-semibold mt-1">
                📅 {nextExam.date} • {nextExam.quarter} {language === 'kz' ? 'тоқсан' : 'четверть'}
              </p>
            </div>
          ) : (
            <div>
              <span className="text-sm font-semibold text-slate-400">
                {language === 'kz' ? 'Жоспарланбаған' : 'Нет на этой неделе'}
              </span>
              <p className="text-[11px] text-indigo-600 font-medium mt-1 cursor-pointer hover:underline" onClick={() => onNavigateToTab('readiness')}>
                {language === 'kz' ? '+ БЖБ күнін қосу' : '+ Добавить дату СОР'}
              </p>
            </div>
          )}
        </div>

        {/* Metric 4: Streak & Focus */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">
              {language === 'kz' ? 'Оқу сериясы' : 'Стрик активности'}
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Flame className="w-4 h-4 fill-orange-500" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-orange-600">
              {activeStreak}
            </span>
            <span className="text-xs font-semibold text-slate-700">
              {activeStreak === 0
                ? (language === 'kz' ? 'күн (бастау)' : 'дней (старт)')
                : (language === 'kz' ? 'күн қатарынан 🔥' : 'дней подряд 🔥')}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            {activeStreak === 0
              ? (language === 'kz' ? 'Алғашқы тақырыпты қосып, серияны бастаңыз!' : 'Зафиксируйте тему урока, чтобы начать стрик!')
              : (language === 'kz' ? 'Күнделікті жүйелілік' : 'Регулярная подготовка')}
          </p>
        </div>

      </div>

      {/* Balanced Dashboard Grid: Left & Right columns distribute content evenly instead of single vertical stack */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* Left Column (7 cols on desktop): Goals, Weekly Focus & Badges */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Quarter Goals Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    {language === 'kz' ? 'Тоқсандық мақсаттарым' : 'Мои учебные цели на четверть'}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'kz'
                    ? 'СОР, СОЧ және сабақтар бойынша өз жеке жоспарыңды құр'
                    : 'Ставь конкретные цели по предметам и отмечай прогресс'}
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                  {completedGoalsCount} / {goals.length} ({goalsProgress}%)
                </span>
              </div>
            </div>

            {/* Goals progress bar */}
            <div className="w-full bg-slate-100 h-2 rounded-full mb-4 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-300"
                style={{ width: `${goalsProgress}%` }}
              />
            </div>

            {/* Goals list */}
            {goals.length === 0 ? (
              <div className="p-5 text-center rounded-2xl bg-slate-50/80 border border-dashed border-slate-200 text-slate-400">
                <Target className="w-7 h-7 text-slate-300 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-700 mb-0.5">
                  {language === 'kz' ? 'Әзірге оқу мақсаттары қойылмаған' : 'Цели на четверть еще не добавлены'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {language === 'kz'
                    ? 'Төменде өзіңіздің алғашқы жеке мақсатыңызды қосыңыз (мысалы: «СОР-ға дайындалу»)'
                    : 'Добавьте свою первую цель ниже (например: «Подготовиться к СОР» или «Выучить формулы»)'}
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {goals.map((g) => (
                  <div
                    key={g.id}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                      g.completed
                        ? 'bg-emerald-50/50 border-emerald-200/80 text-slate-500'
                        : 'bg-slate-50/70 hover:bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <button
                      onClick={() => handleToggleGoal(g.id)}
                      className="flex items-center gap-2.5 text-left flex-1"
                    >
                      <div
                        className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all ${
                          g.completed
                            ? 'bg-emerald-600 text-white'
                            : 'border-2 border-slate-300 bg-white hover:border-indigo-500'
                        }`}
                      >
                        {g.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <span className={`text-xs sm:text-sm font-semibold ${g.completed ? 'line-through text-slate-400' : ''}`}>
                        {g.title}
                      </span>
                    </button>

                    <button
                      onClick={() => handleDeleteGoal(g.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title={language === 'kz' ? 'Жою' : 'Удалить'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add new goal form */}
            <form onSubmit={handleAddGoal} className="mt-3.5 flex gap-2">
              <input
                type="text"
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
                placeholder={language === 'kz' ? 'Жаңа мақсат қосу (мысалы: Физика формулаларын жаттау)...' : 'Новая цель (например: Разобрать тригонометрию)...'}
                className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
              <button
                type="submit"
                disabled={!newGoalTitle.trim()}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-xs shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'kz' ? 'Қосу' : 'Добавить'}</span>
              </button>
            </form>
          </div>

          {/* Weekly Focus Card (Integrated directly under goals for study flow) */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">
                  {language === 'kz' ? 'Апталық фокус' : 'Фокус недели'}
                </h3>
              </div>
              {!isEditingFocus && (
                <button
                  onClick={() => setIsEditingFocus(true)}
                  className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors"
                  title={language === 'kz' ? 'Өңдеу' : 'Редактировать'}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {isEditingFocus ? (
              <div className="space-y-3">
                <textarea
                  value={focusText}
                  onChange={(e) => setFocusText(e.target.value)}
                  rows={2}
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  placeholder={language === 'kz' ? 'Осы аптадағы басты назар...' : 'Главная цель на эту неделю...'}
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveFocus}
                    className="flex-1 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700"
                  >
                    {language === 'kz' ? 'Сақтау' : 'Сохранить'}
                  </button>
                  <button
                    onClick={() => setIsEditingFocus(false)}
                    className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-200"
                  >
                    {language === 'kz' ? 'Болдырмау' : 'Отмена'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-indigo-50/60 border border-indigo-100 text-xs text-indigo-950 font-medium leading-relaxed">
                {focusText ? (
                  focusText
                ) : (
                  <span className="text-slate-400 italic">
                    {language === 'kz'
                      ? 'Апталық фокус қойылмаған. Басты мақсатты жазу үшін қарындаш батырмасын басыңыз.'
                      : 'Фокус недели пока не задан. Нажмите на карандаш, чтобы установить главную задачу.'}
                  </span>
                )}
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5 text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                {profile.pinEnabled ? (language === 'kz' ? 'PIN-код белсенді' : 'PIN-код включен') : (language === 'kz' ? 'PIN қойылмаған' : 'Без PIN-кода')}
              </span>
              <button
                onClick={() => onNavigateToTab('settings')}
                className="text-indigo-600 font-semibold hover:underline text-[11px]"
              >
                {language === 'kz' ? 'Баптаулар / Қауіпсіздік ⚙️' : 'Настройки безопасности ⚙️'}
              </button>
            </div>
          </div>

          {/* Achievements & Badges (2-column compact grid inside card) */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3.5">
              <Award className="w-5 h-5 text-amber-500" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {language === 'kz' ? 'Марапаттар мен жетістіктер' : 'Достижения и бейджи'}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {language === 'kz' ? 'Тақырыптарды игеру және белсенділік үшін' : 'Награды за регулярность и успехи в учебе'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {achievements.map((item) => (
                <div
                  key={item.id}
                  className={`p-3 rounded-2xl border transition-all ${
                    item.unlocked
                      ? 'bg-gradient-to-b from-indigo-50/50 to-white border-indigo-100 shadow-2xs'
                      : 'bg-slate-50/60 border-slate-200/60 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xl">{item.icon}</span>
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                        item.unlocked
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mb-0.5 truncate" title={item.title}>
                    {item.title}
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-snug line-clamp-2">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column (5 cols on desktop): Consolidated Utilities, Cloud Sync, QR & PRO */}
        <div className="lg:col-span-5 space-y-5">

          {/* Unified Sync & Cross-Device Hub (Combines Cloud, Mobile QR and Direct URL) */}
          <div className="bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/50 rounded-3xl p-5 sm:p-6 border border-indigo-100 shadow-sm space-y-4">
            
            {/* Cloud & Google Account Status */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
                    <Cloud className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {language === 'kz' ? 'Бұлт және Google аккаунт' : 'Облако и Google аккаунт'}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {language === 'kz' ? 'Деректерді синхрондау' : 'Синхронизация с телефоном / ПК'}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    profile.googleUid
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}
                >
                  {profile.googleUid
                    ? (language === 'kz' ? 'Қосулы ✓' : 'Подключено ✓')
                    : (language === 'kz' ? 'Жергілікті' : 'Только ПК')}
                </span>
              </div>

              {/* Direct Google Auth Button */}
              {onUserChanged && (
                <div className="p-2.5 bg-white rounded-2xl border border-indigo-100/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs mb-2">
                  <div className="text-xs">
                    <div className="font-bold text-slate-800 text-[11px]">
                      {profile.googleUid
                        ? (language === 'kz' ? 'Google аккаунты белсенді ✓' : 'Аккаунт Google подключен ✓')
                        : (language === 'kz' ? 'Google арқылы кіру' : 'Вход через Google')}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate max-w-[190px]">
                      {profile.googleUid
                        ? profile.googleEmail
                        : (language === 'kz' ? 'Бұлтқа сақтау үшін кіріңіз' : 'Для автосинхронизации')}
                    </div>
                  </div>
                  <GoogleAuthButton
                    language={language}
                    profile={profile}
                    onUserChanged={onUserChanged}
                    showQrButton={false}
                    compact={false}
                  />
                </div>
              )}

              <div className="flex items-center gap-1.5 text-[10px] text-slate-600">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  {language === 'kz'
                    ? 'Firebase Firestore шифрланған бұлтты дерекқор'
                    : 'Защищенное шифрованное облако Firebase Firestore'}
                </span>
              </div>
            </div>

            {/* Compact QR Code & Share Link (Horizontal Side-by-Side layout) */}
            <div className="pt-3 border-t border-indigo-100/80">
              <div className="flex items-center gap-3.5 bg-white p-3 rounded-2xl border border-indigo-100/80 shadow-2xs">
                <div className="p-1.5 bg-white rounded-xl shadow-2xs border border-slate-200/80 shrink-0">
                  <QRCodeSVG
                    value={appShareUrl}
                    size={76}
                    level="M"
                    includeMargin={false}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-900 mb-0.5">
                    <Smartphone className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span className="truncate">{language === 'kz' ? 'QR-код телефонға' : 'QR для смартфона'}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mb-2 line-clamp-2">
                    {language === 'kz'
                      ? 'Камераңызды бағыттаңыз — телефонда ашылады'
                      : 'Наведите камеру смартфона для быстрого входа'}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={copyAppShareUrl}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all shadow-xs cursor-pointer active:scale-95"
                    >
                      {linkCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{linkCopied ? (language === 'kz' ? 'Көшірілді' : 'Скопировано') : (language === 'kz' ? 'Сілтеме' : 'Копировать')}</span>
                    </button>
                    <a
                      href={appShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-colors"
                      title={appShareUrl}
                    >
                      <ExternalLink className="w-3 h-3 text-slate-500" />
                      <span>{language === 'kz' ? 'Ашу' : 'Открыть'}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Tariff PRO Card */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                    <Crown className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1">
                      <span>{language === 'kz' ? 'Тариф' : 'Тариф'}</span>
                      <span className="text-[9px] bg-indigo-50 text-indigo-700 font-extrabold px-1 rounded uppercase">PRO</span>
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      {language === 'kz' ? 'Базалық жоспар' : 'Базовый план'}
                    </p>
                  </div>
                </div>
                <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {language === 'kz' ? 'Тегін' : 'Free'}
                </span>
              </div>

              <div className="space-y-1 mb-3 text-[11px] text-slate-600 bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/60">
                <div className="flex items-center justify-between">
                  <span>AI-тьютор:</span>
                  <span className="font-bold text-slate-800">20 / {language === 'kz' ? 'күн' : 'день'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>СОР/СОЧ тест:</span>
                  <span className="font-bold text-slate-800">3 / {language === 'kz' ? 'күн' : 'день'}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenUpgrade}
              className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
              <span>{language === 'kz' ? 'Qadam PRO' : 'Тариф PRO'}</span>
            </button>
          </div>

        </div>

      </div>

      {/* Edit Profile Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {language === 'kz' ? 'Жеке профильді баптау' : 'Редактировать личный кабинет'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'kz' ? 'Ақпаратты жаңарту' : 'Данные ученика и отображение на платформе'}
                </p>
              </div>
              <button
                onClick={() => setIsEditingProfile(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              
              {/* Avatar selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  {language === 'kz' ? 'Аватар стилі:' : 'Стиль аватара:'}
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {AVATAR_OPTIONS.map((opt) => {
                    const IconComp = opt.icon;
                    const isSel = editAvatar === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setEditAvatar(opt.id)}
                        className={`p-3 rounded-2xl flex flex-col items-center gap-1.5 transition-all ${
                          isSel
                            ? 'bg-indigo-50 border-2 border-indigo-600 shadow-sm scale-105'
                            : 'bg-slate-50 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${opt.bg} flex items-center justify-center text-white`}>
                          <IconComp className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-semibold text-slate-700">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'kz' ? 'Аты-жөніңіз:' : 'Ваше имя / фамилия:'}
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  placeholder={language === 'kz' ? 'Аты-жөніңіз...' : 'Ваше имя...'}
                />
              </div>

              {/* Grade */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'kz' ? 'Сынып:' : 'Класс обучения:'}
                </label>
                <select
                  value={editGrade}
                  onChange={(e) => setEditGrade(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                >
                  <option value="5 класс">5 класс (сынып)</option>
                  <option value="6 класс">6 класс (сынып)</option>
                  <option value="7 класс">7 класс (сынып)</option>
                  <option value="8 класс">8 класс (сынып)</option>
                  <option value="9 класс">9 класс (сынып)</option>
                  <option value="10 класс">10 класс (сынып)</option>
                  <option value="11 класс">11 класс (сынып)</option>
                  <option value="12 класс (НИШ)">12 класс (НИШ / Назарбаев Зияткерлік)</option>
                </select>
              </div>

              {/* School */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'kz' ? 'Мектеп / Лицей:' : 'Школа / Лицей:'}
                </label>
                <input
                  type="text"
                  value={editSchool}
                  onChange={(e) => setEditSchool(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  placeholder="Лицей-интернат БИЛ / РФМШ / №64 мектеп"
                />
              </div>

              {/* City */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'kz' ? 'Қала / Өңір:' : 'Город / Регион:'}
                </label>
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  placeholder="Астана, Алматы, Шымкент, Қарағанды..."
                />
              </div>

              {/* Bio */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'kz' ? 'Қысқаша ұран немесе мақсат:' : 'Девиз или кратко о себе:'}
                </label>
                <input
                  type="text"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  placeholder="БЖБ-ны 100%-ға тапсырып, грантқа түсемін 🚀"
                />
              </div>

            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex gap-3">
              <button
                onClick={handleSaveProfile}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{language === 'kz' ? 'Сақтау' : 'Сохранить изменения'}</span>
              </button>
              <button
                onClick={() => setIsEditingProfile(false)}
                className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition-colors"
              >
                {language === 'kz' ? 'Болдырмау' : 'Отмена'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Academic Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto print:p-0 print:shadow-none print:border-none">
            
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 print:hidden">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {language === 'kz' ? 'Оқушының академиялық есебі' : 'Академический отчет успеваемости'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Qadam AI • {new Date().toLocaleDateString(language === 'kz' ? 'kk-KZ' : 'ru-RU')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Printable Report Sheet */}
            <div className="p-6 bg-slate-50/70 rounded-2xl border border-slate-200/80 space-y-5 print:bg-white print:border-none print:p-0">
              
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {profile.name || (language === 'kz' ? 'Оқушы' : 'Ученик')}
                  </h2>
                  <p className="text-xs text-slate-600 font-medium">
                    {profile.grade || '10 класс'}{profile.school ? ` • ${profile.school}` : ''}{profile.city ? ` • ${profile.city}` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-indigo-700">
                    {masteryPercentage}%
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase">
                    {language === 'kz' ? 'Дайындық индексі' : 'Индекс готовности'}
                  </div>
                </div>
              </div>

              {/* By Subject Overview */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                  {language === 'kz' ? 'Пәндер бойынша түсіну деңгейі:' : 'Освоение по предметам:'}
                </h4>
                <div className="space-y-2">
                  {subjects.map((sub) => {
                    const subTopics = topics.filter((t) => t.subjectId === sub.id);
                    const subAvg = subTopics.length > 0
                      ? (subTopics.reduce((acc, t) => acc + t.score, 0) / subTopics.length).toFixed(1)
                      : '—';
                    return (
                      <div key={sub.id} className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200/70 text-xs">
                        <span className="font-semibold text-slate-800">
                          {sub.name[language] || sub.name.ru}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-slate-500">
                            {subTopics.length} {language === 'kz' ? 'тақырып' : 'тем'}
                          </span>
                          <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
                            ★ {subAvg} / 5
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Exam Readiness */}
              {exams.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    {language === 'kz' ? 'Бақылау жұмыстары (БЖБ/ТЖБ):' : 'График СОР и СОЧ:'}
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {exams.slice(0, 4).map((ex) => (
                      <div key={ex.id} className="p-2.5 bg-white rounded-xl border border-slate-200/70">
                        <div className="font-bold text-slate-900 truncate">{ex.title}</div>
                        <div className="text-[11px] text-slate-500">📅 {ex.date} • {ex.quarter} {language === 'kz' ? 'тоқсан' : 'четв.'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 text-[11px] text-slate-500 text-center italic">
                {language === 'kz'
                  ? '«Qadam AI» адаптивті білім беру платформасында жасалды. Қазақстан мектеп бағдарламасы.'
                  : 'Сформировано на платформе Qadam AI. Программа школьного образования Республики Казахстан.'}
              </div>

            </div>

            <div className="mt-6 flex justify-end gap-3 print:hidden">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-md transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>{language === 'kz' ? 'Басып шығару (Печать / PDF)' : 'Распечатать / Сохранить в PDF'}</span>
              </button>
              <button
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition-colors"
              >
                {language === 'kz' ? 'Жабу' : 'Закрыть'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
