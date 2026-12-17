import React, { useState } from 'react';
import { Subject, ExamDate, ExamType, Language } from '../types';
import { translations } from '../i18n/translations';
import { X, Calendar, Award, Target } from 'lucide-react';

interface ExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  onSave: (exam: Partial<ExamDate>) => void;
  language: Language;
}

export const ExamModal: React.FC<ExamModalProps> = ({
  isOpen,
  onClose,
  subjects,
  onSave,
  language,
}) => {
  if (!isOpen) return null;

  const t = translations[language];

  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [type, setType] = useState<ExamType>('sor');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [quarter, setQuarter] = useState<number>(1);
  const [maxPoints, setMaxPoints] = useState<number>(15);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subjectId) return;

    onSave({
      subjectId,
      type,
      title: title.trim(),
      date,
      quarter,
      maxPoints,
      completed: false,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 max-w-md w-full p-6 relative">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">
                {t.addExamBtn}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                СОР, СОЧ и четвертные зачеты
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
          
          {/* Exam Type Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Тип оценивания:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'sor', label: t.examTypeSor },
                { id: 'soch', label: t.examTypeSoch },
                { id: 'exam', label: t.examTypeExam },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setType(item.id as ExamType)}
                  className={`py-2 px-1 text-center rounded-xl border text-xs font-bold transition-all ${
                    type === item.id
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Предмет РК:
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name[language] || sub.name.ru} ({sub.code})
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Название СОР / Раздел:
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="например: СОР №2: Производная функции"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>

          {/* Date, Quarter & Points */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Дата сдачи:
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Четверть:
              </label>
              <select
                value={quarter}
                onChange={(e) => setQuarter(parseInt(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              >
                <option value={1}>1 четверть</option>
                <option value={2}>2 четверть</option>
                <option value={3}>3 четверть</option>
                <option value={4}>4 четверть</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Макс. балл:
              </label>
              <input
                type="number"
                min={5}
                max={50}
                value={maxPoints}
                onChange={(e) => setMaxPoints(parseInt(e.target.value) || 10)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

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
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-md shadow-indigo-600/25 active:scale-95 transition-all"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
