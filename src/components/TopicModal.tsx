import React, { useState, useEffect, useRef } from 'react';
import { Subject, Topic, UnderstandingScore, Language } from '../types';
import { translations } from '../i18n/translations';
import { startSpeechRecognition, isSpeechSupported } from '../services/speechService';
import {
  X,
  Mic,
  MicOff,
  Star,
  Sparkles,
  Calendar,
  FileText,
  Bookmark,
  Check,
} from 'lucide-react';

interface TopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  initialSubjectId?: string;
  topicToEdit?: Topic | null;
  onSaveTopic: (topic: Partial<Topic>) => void;
  language: Language;
}

export const TopicModal: React.FC<TopicModalProps> = ({
  isOpen,
  onClose,
  subjects,
  initialSubjectId,
  topicToEdit,
  onSaveTopic,
  language,
}) => {
  if (!isOpen) return null;

  const t = translations[language];

  const [subjectId, setSubjectId] = useState(
    topicToEdit ? topicToEdit.subjectId : initialSubjectId || (subjects[0]?.id || '')
  );
  const [title, setTitle] = useState(topicToEdit ? topicToEdit.title : '');
  const [score, setScore] = useState<UnderstandingScore>(topicToEdit ? topicToEdit.score : 4);
  const [initialScore, setInitialScore] = useState<UnderstandingScore>(
    topicToEdit ? topicToEdit.initialScore : 3
  );
  const [notes, setNotes] = useState(topicToEdit?.notes || '');
  const [date, setDate] = useState(
    topicToEdit ? topicToEdit.date : new Date().toISOString().slice(0, 10)
  );

  // Voice recording state
  const [isListeningTitle, setIsListeningTitle] = useState(false);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      if (speechRecRef.current) {
        speechRecRef.current.stop();
        speechRecRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (topicToEdit) {
      setSubjectId(topicToEdit.subjectId);
      setTitle(topicToEdit.title);
      setScore(topicToEdit.score);
      setInitialScore(topicToEdit.initialScore);
      setNotes(topicToEdit.notes || '');
      setDate(topicToEdit.date);
    } else {
      setSubjectId(initialSubjectId || subjects[0]?.id || '');
      setTitle('');
      setScore(4);
      setInitialScore(3);
      setNotes('');
      setDate(new Date().toISOString().slice(0, 10));
    }
  }, [topicToEdit, initialSubjectId, subjects]);

  const toggleVoiceInput = () => {
    if (isListeningTitle && speechRecRef.current) {
      speechRecRef.current.stop();
      speechRecRef.current = null;
      setIsListeningTitle(false);
      return;
    }

    const rec = startSpeechRecognition(language, {
      onResult: (text) => {
        setTitle(text);
      },
      onError: (err) => {
        console.warn('Speech error:', err);
        setIsListeningTitle(false);
        speechRecRef.current = null;
      },
      onEnd: () => {
        setIsListeningTitle(false);
        speechRecRef.current = null;
      },
    });

    if (rec) {
      speechRecRef.current = rec;
      setIsListeningTitle(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subjectId) return;

    onSaveTopic({
      id: topicToEdit ? topicToEdit.id : undefined,
      subjectId,
      title: title.trim(),
      score,
      initialScore: topicToEdit ? topicToEdit.initialScore : score,
      notes: notes.trim(),
      date,
      lastReviewedDate: topicToEdit ? new Date().toISOString().slice(0, 10) : undefined,
      reviewCount: topicToEdit ? (topicToEdit.reviewCount || 1) + 1 : 1,
    });

    onClose();
  };

  const scoreDetails: Record<UnderstandingScore, { label: string; desc: string; color: string; bg: string }> = {
    5: {
      label: t.score5,
      desc: t.score5Desc,
      color: 'text-emerald-700 border-emerald-400',
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    },
    4: {
      label: t.score4,
      desc: t.score4Desc,
      color: 'text-indigo-700 border-indigo-400',
      bg: 'bg-indigo-50 text-indigo-800 border-indigo-300',
    },
    3: {
      label: t.score3,
      desc: t.score3Desc,
      color: 'text-amber-700 border-amber-400',
      bg: 'bg-amber-50 text-amber-800 border-amber-300',
    },
    2: {
      label: t.score2,
      desc: t.score2Desc,
      color: 'text-orange-700 border-orange-400',
      bg: 'bg-orange-50 text-orange-800 border-orange-300',
    },
    1: {
      label: t.score1,
      desc: t.score1Desc,
      color: 'text-rose-700 border-rose-400',
      bg: 'bg-rose-50 text-rose-800 border-rose-300',
    },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 max-w-lg w-full p-6 sm:p-7 relative overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
              <Star className="w-5 h-5 fill-indigo-600 stroke-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">
                {topicToEdit ? 'Редактировать понимание темы' : t.addTopicBtn}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Шкала понимания 1–5 звёзд по программе РК
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Subject Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Предмет РК:
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm font-semibold text-slate-900 bg-white"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name[language] || sub.name.ru} ({sub.code})
                </option>
              ))}
            </select>
          </div>

          {/* Topic Title with Voice Button */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700">
                Название темы урока:
              </label>
              {isSpeechSupported() && (
                <span className="text-[11px] text-indigo-600 font-semibold flex items-center gap-1">
                  🎙️ Голосовой ввод
                </span>
              )}
            </div>

            <div className="relative flex items-center">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="например: Производная функции и её геометрический смысл"
                className={`w-full pl-3.5 pr-12 py-2.5 rounded-xl border text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  isListeningTitle
                    ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/30'
                    : 'border-slate-200 focus:border-indigo-600'
                }`}
              />
              
              {/* Mic button */}
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  className={`absolute right-1.5 p-2 rounded-lg transition-all ${
                    isListeningTitle
                      ? 'bg-rose-500 text-white animate-pulse shadow-md'
                      : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'
                  }`}
                  title={isListeningTitle ? 'Остановить запись' : 'Голосовой ввод темы'}
                >
                  {isListeningTitle ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}
            </div>
            {isListeningTitle && (
              <p className="text-[11px] text-indigo-600 font-bold mt-1 flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                {t.listening} Говорите тему четко в микрофон...
              </p>
            )}
          </div>

          {/* 1-5 Star Understanding Rating */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Твоя оценка понимания (1 — 5):
            </label>
            <div className="grid grid-cols-5 gap-2">
              {([1, 2, 3, 4, 5] as UnderstandingScore[]).map((val) => {
                const isSelected = score === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setScore(val)}
                    className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? `${scoreDetails[val].bg} font-black ring-2 ring-indigo-500/30 scale-105 shadow-sm`
                        : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-slate-50/50'
                    }`}
                  >
                    <span className="text-base font-black flex items-center gap-0.5">
                      {val}
                      <Star className={`w-3.5 h-3.5 ${isSelected ? 'fill-current' : 'text-slate-400'}`} />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected score descriptor card */}
            <div className={`mt-2.5 p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${scoreDetails[score].bg}`}>
              <Check className="w-4 h-4 shrink-0" />
              <div>
                <span className="font-extrabold">{scoreDetails[score].label}: </span>
                <span className="opacity-90">{scoreDetails[score].desc}</span>
              </div>
            </div>
          </div>

          {/* Date & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Дата изучения:
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Заметки / формулы / вопрос:
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Что вызвало сложность?"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-md shadow-indigo-600/25 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span>{t.save}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
