import React, { useState, useRef, useEffect } from 'react';
import { AppState, Language, Subject, Topic } from '../types';
import { translations } from '../i18n/translations';
import { startSpeechRecognition, isSpeechSupported } from '../services/speechService';
import {
  BookOpen,
  Plus,
  Search,
  Star,
  Sparkles,
  Trash2,
  Edit2,
  Calendar,
  AlertCircle,
  CheckCircle,
  Mic,
  MicOff,
} from 'lucide-react';

interface SubjectsTabProps {
  state: AppState;
  language: Language;
  onOpenTopicModal: (subjectId?: string, topic?: Topic) => void;
  onOpenSubjectModal: (subject?: Subject) => void;
  onDeleteSubject: (subjectId: string) => void;
  onDeleteTopic: (topicId: string) => void;
  onNavigateToAiTutor: (subjectId: string, topicTitle: string, actionType?: string) => void;
}

export const SubjectsTab: React.FC<SubjectsTabProps> = ({
  state,
  language,
  onOpenTopicModal,
  onOpenSubjectModal,
  onDeleteSubject,
  onDeleteTopic,
  onNavigateToAiTutor,
}) => {
  const t = translations[language];

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [selectedScoreFilter, setSelectedScoreFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isListeningSearch, setIsListeningSearch] = useState<boolean>(false);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      if (speechRecRef.current) {
        speechRecRef.current.stop();
        speechRecRef.current = null;
      }
    };
  }, []);

  const toggleVoiceSearch = () => {
    if (isListeningSearch && speechRecRef.current) {
      speechRecRef.current.stop();
      speechRecRef.current = null;
      setIsListeningSearch(false);
      return;
    }

    const rec = startSpeechRecognition(language, {
      onResult: (text) => {
        setSearchQuery(text);
      },
      onError: (err) => {
        console.warn('Speech error in search:', err);
        setIsListeningSearch(false);
        speechRecRef.current = null;
      },
      onEnd: () => {
        setIsListeningSearch(false);
        speechRecRef.current = null;
      },
    });

    if (rec) {
      speechRecRef.current = rec;
      setIsListeningSearch(true);
    }
  };

  // Filter topics
  const filteredTopics = state.topics.filter((topic) => {
    if (selectedSubjectId !== 'all' && topic.subjectId !== selectedSubjectId) {
      return false;
    }
    if (selectedScoreFilter !== 'all') {
      const targetScore = parseInt(selectedScoreFilter);
      if (topic.score !== targetScore) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = topic.title.toLowerCase().includes(q);
      const matchNotes = (topic.notes || '').toLowerCase().includes(q);
      if (!matchTitle && !matchNotes) return false;
    }
    return true;
  });

  const getSubjectById = (id: string): Subject | undefined => {
    return state.subjects.find((s) => s.id === id);
  };

  const getTopicCountBySubject = (subjectId: string) => {
    return state.topics.filter((top) => top.subjectId === subjectId).length;
  };

  const selectedSubject = selectedSubjectId !== 'all' ? getSubjectById(selectedSubjectId) : null;

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Top Header & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 backdrop-blur-md p-6 rounded-3xl border border-indigo-100/70 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)]">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {t.tabSubjects}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            {state.subjects.length} {language === 'kz' ? 'мемлекеттік бағдарлама пәні' : 'предметов государственной программы РК'} ({state.profile.grade || 'мектеп'})
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onOpenSubjectModal()}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addSubjectBtn}</span>
          </button>
          <button
            onClick={() => onOpenTopicModal(selectedSubjectId !== 'all' ? selectedSubjectId : undefined)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-black shadow-md shadow-indigo-600/25 active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Star className="w-4 h-4 fill-white" />
            <span>{t.addTopicBtn}</span>
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Subject Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedSubjectId('all')}
          className={`px-4 py-2 rounded-2xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 ${
            selectedSubjectId === 'all'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200/80'
          }`}
        >
          <span>{t.allSubjects}</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
            {state.topics.length}
          </span>
        </button>

        {state.subjects.map((sub) => {
          const isSelected = selectedSubjectId === sub.id;
          const count = getTopicCountBySubject(sub.id);
          return (
            <button
              key={sub.id}
              onClick={() => setSelectedSubjectId(sub.id)}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 border ${
                isSelected
                  ? 'bg-white text-slate-900 border-indigo-600 ring-2 ring-indigo-500/20 shadow-sm font-black'
                  : 'bg-white text-slate-600 hover:text-slate-900 border-slate-200/70 hover:border-slate-300'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: sub.color }}
              />
              <span>{sub.name[language] || sub.name.ru}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-bold">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Controls: Search & Score Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/90 p-4 rounded-2xl border border-indigo-100/60 shadow-sm">
        
        {/* Search with Voice Input */}
        <div className="relative w-full sm:w-80 flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isListeningSearch
                ? (language === 'kz' ? 'Тыңдап тұрмын...' : 'Слушаю тему...')
                : t.searchTopicPlaceholder
            }
            className={`w-full pl-9 pr-9 py-2 rounded-xl border text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
              isListeningSearch
                ? 'border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-500/30'
                : 'border-slate-200 focus:border-indigo-600 bg-white'
            }`}
          />
          {isSpeechSupported() && (
            <button
              type="button"
              onClick={toggleVoiceSearch}
              className={`absolute right-1.5 p-1.5 rounded-lg transition-all ${
                isListeningSearch
                  ? 'bg-rose-500 text-white animate-pulse shadow-md'
                  : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'
              }`}
              title={isListeningSearch ? 'Остановить запись' : 'Голосовой поиск темы'}
            >
              {isListeningSearch ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Score filter chips */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          <span className="text-xs font-bold text-slate-500 shrink-0 mr-1">
            Балл:
          </span>
          {['all', '5', '4', '3', '2', '1'].map((val) => (
            <button
              key={val}
              onClick={() => setSelectedScoreFilter(val)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                selectedScoreFilter === val
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {val === 'all' ? t.allScores : `${val} ★`}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Subject Banner (if specific subject picked) */}
      {selectedSubject && (
        <div className="p-4 rounded-2xl bg-white border border-indigo-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-sm"
              style={{ backgroundColor: selectedSubject.color }}
            >
              {selectedSubject.code}
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                {selectedSubject.name[language] || selectedSubject.name.ru}
              </h3>
              <p className="text-xs text-slate-500">
                Зафиксировано тем: {filteredTopics.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenSubjectModal(selectedSubject)}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
              title={t.editSubject}
            >
              <Edit2 className="w-4 h-4" />
            </button>
            {!selectedSubject.isDefault && (
              <button
                onClick={() => {
                  if (confirm(t.confirmDeleteSubject)) {
                    onDeleteSubject(selectedSubject.id);
                    setSelectedSubjectId('all');
                  }
                }}
                className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                title={t.deleteSubject}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Topics Grid */}
      {filteredTopics.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white/80 border border-slate-200">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="text-base font-bold text-slate-700">
            {state.topics.length === 0
              ? (language === 'kz' ? 'Тақырыптар әзірге тіркелмеген (таза бастау)' : 'Темы уроков еще не зафиксированы (старт с нуля)')
              : (language === 'kz' ? 'Тақырыптар табылмады' : 'Темы не найдены')}
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {state.topics.length === 0
              ? (language === 'kz'
                  ? 'Өзіңіздің алғашқы сабағыңызды қосып, түсіну балын 1-ден 5-ке дейін бағалаңыз.'
                  : 'Зафиксируйте тему с сегодняшнего урока и выставьте свою реальную оценку понимания от 1 до 5.')
              : (language === 'kz'
                  ? 'Іздеу сүзгілерін өзгертіп көріңіз немесе жаңа сабақ қосыңыз.'
                  : 'Попробуйте изменить параметры поиска или нажмите кнопку «+ Оценить тему», чтобы добавить новый урок.')}
          </p>
          <button
            onClick={() => onOpenTopicModal(selectedSubjectId !== 'all' ? selectedSubjectId : undefined)}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-indigo-700"
          >
            {t.addTopicBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTopics.map((topic) => {
            const sub = getSubjectById(topic.subjectId);
            return (
              <div
                key={topic.id}
                className="bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-200/80 hover:border-indigo-300 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-black text-white"
                        style={{ backgroundColor: sub?.color || '#4F46E5' }}
                      >
                        {sub?.code}
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {sub?.name[language] || sub?.name.ru}
                      </span>
                    </div>

                    {/* Star Rating Badge */}
                    <div
                      className={`px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1 ${
                        topic.score === 5
                          ? 'bg-emerald-100 text-emerald-800'
                          : topic.score === 4
                          ? 'bg-indigo-100 text-indigo-800'
                          : topic.score === 3
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      <span>{topic.score}</span>
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span className="text-[10px] hidden sm:inline ml-1 font-bold opacity-80">
                        {topic.score === 5
                          ? t.score5
                          : topic.score === 4
                          ? t.score4
                          : topic.score === 3
                          ? t.score3
                          : t.score2}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                    {topic.title}
                  </h3>

                  {topic.notes && (
                    <div className="mt-2 p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 font-medium">
                      «{topic.notes}»
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {topic.date}
                    </span>
                    {topic.initialScore && topic.initialScore < topic.score && (
                      <span className="font-bold text-emerald-600">
                        Было: {topic.initialScore}/5 ➔ Стало: {topic.score}/5
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer action buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onOpenTopicModal(topic.subjectId, topic)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors text-xs font-semibold flex items-center gap-1"
                      title="Редактировать оценку"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Изменить</span>
                    </button>
                    <button
                      onClick={() => onDeleteTopic(topic.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Удалить"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() =>
                      onNavigateToAiTutor(topic.subjectId, topic.title, 'review')
                    }
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5"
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
  );
};
