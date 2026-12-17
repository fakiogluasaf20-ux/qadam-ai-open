import React, { useState } from 'react';
import { AppState, Language, Lesson, Subject } from '../types';
import { translations } from '../i18n/translations';
import {
  Calendar,
  Clock,
  Plus,
  Edit2,
  Trash2,
  RotateCcw,
  MapPin,
  Check,
  X,
} from 'lucide-react';
import { DEFAULT_SCHEDULE } from '../data/defaultData';

interface ScheduleTabProps {
  state: AppState;
  language: Language;
  onUpdateSchedule: (newSchedule: Lesson[]) => void;
}

export const ScheduleTab: React.FC<ScheduleTabProps> = ({
  state,
  language,
  onUpdateSchedule,
}) => {
  const t = translations[language];

  // Active day: 1 = Mon, 2 = Tue, ..., 6 = Sat
  const initialDay = new Date().getDay() === 0 ? 1 : new Date().getDay();
  const [selectedDay, setSelectedDay] = useState<number>(initialDay <= 6 ? initialDay : 1);

  // Lesson edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);

  // Form states
  const [formSubjectId, setFormSubjectId] = useState(state.subjects[0]?.id || '');
  const [formOrder, setFormOrder] = useState<number>(1);
  const [formTimeStart, setFormTimeStart] = useState('08:30');
  const [formTimeEnd, setFormTimeEnd] = useState('09:15');
  const [formClassroom, setFormClassroom] = useState('Каб. 302');

  const days = [
    { id: 1, label: t.dayMon, short: 'Пн' },
    { id: 2, label: t.dayTue, short: 'Вт' },
    { id: 3, label: t.dayWed, short: 'Ср' },
    { id: 4, label: t.dayThu, short: 'Чт' },
    { id: 5, label: t.dayFri, short: 'Пт' },
    { id: 6, label: t.daySat, short: 'Сб' },
  ];

  const currentDayLessons = state.schedule
    .filter((l) => l.dayOfWeek === selectedDay)
    .sort((a, b) => a.order - b.order);

  const getSubjectById = (id: string): Subject | undefined => {
    return state.subjects.find((s) => s.id === id);
  };

  const handleOpenAdd = () => {
    setEditingLesson(null);
    setFormSubjectId(state.subjects[0]?.id || '');
    setFormOrder(currentDayLessons.length + 1);
    setFormTimeStart('08:30');
    setFormTimeEnd('09:15');
    setFormClassroom('Каб. 302');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setFormSubjectId(lesson.subjectId);
    setFormOrder(lesson.order);
    setFormTimeStart(lesson.timeStart);
    setFormTimeEnd(lesson.timeEnd);
    setFormClassroom(lesson.classroom);
    setIsModalOpen(true);
  };

  const handleDeleteLesson = (lessonId: string) => {
    const updated = state.schedule.filter((l) => l.id !== lessonId);
    onUpdateSchedule(updated);
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSubjectId) return;

    if (editingLesson) {
      const updated = state.schedule.map((l) =>
        l.id === editingLesson.id
          ? {
              ...l,
              subjectId: formSubjectId,
              order: formOrder,
              timeStart: formTimeStart,
              timeEnd: formTimeEnd,
              classroom: formClassroom,
            }
          : l
      );
      onUpdateSchedule(updated);
    } else {
      const newLesson: Lesson = {
        id: `les-${Date.now()}`,
        dayOfWeek: selectedDay,
        order: formOrder,
        timeStart: formTimeStart,
        timeEnd: formTimeEnd,
        subjectId: formSubjectId,
        classroom: formClassroom,
      };
      onUpdateSchedule([...state.schedule, newLesson]);
    }
    setIsModalOpen(false);
  };

  const handleResetSchedule = () => {
    if (confirm('Сбросить расписание уроков к стандартной сетке 10 класса РК?')) {
      onUpdateSchedule(DEFAULT_SCHEDULE);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 backdrop-blur-md p-6 rounded-3xl border border-indigo-100/70 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)]">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {t.scheduleTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            {t.scheduleSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleResetSchedule}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            title="Восстановить сетку 10 класса"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Сброс к стандарту</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-black shadow-md shadow-indigo-600/25 active:scale-95 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{t.addLessonBtn}</span>
          </button>
        </div>
      </div>

      {/* Day Selector Tabs (Mon - Sat) */}
      <div className="grid grid-cols-6 gap-1 sm:gap-2">
        {days.map((day) => {
          const isSelected = selectedDay === day.id;
          const count = state.schedule.filter((l) => l.dayOfWeek === day.id).length;
          return (
            <button
              key={day.id}
              onClick={() => setSelectedDay(day.id)}
              className={`p-2 sm:p-3 rounded-xl sm:rounded-2xl border text-center transition-all cursor-pointer ${
                isSelected
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/25 font-black scale-[1.02]'
                  : 'bg-white text-slate-700 border-slate-200/80 hover:border-slate-300 font-bold'
              }`}
            >
              <span className="block text-xs sm:text-base">{day.short}</span>
              <span className="text-[10px] hidden sm:block opacity-80 mt-0.5">
                {count} ур.
              </span>
            </button>
          );
        })}
      </div>

      {/* Lesson List */}
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-indigo-100/70 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-600" />
            <h3 className="font-extrabold text-slate-900 text-base">
              {days.find((d) => d.id === selectedDay)?.label}
            </h3>
          </div>
          <span className="text-xs font-bold text-slate-500">
            Всего уроков: {currentDayLessons.length}
          </span>
        </div>

        {currentDayLessons.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <p className="text-xs font-bold">На этот день уроки не запланированы.</p>
            <button
              onClick={handleOpenAdd}
              className="mt-3 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-100"
            >
              + Добавить урок
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {currentDayLessons.map((les) => {
              const sub = getSubjectById(les.subjectId);
              return (
                <div
                  key={les.id}
                  className="p-4 rounded-2xl bg-slate-50/80 hover:bg-indigo-50/30 border border-slate-200/80 hover:border-indigo-200 transition-all flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-800 font-black text-sm flex items-center justify-center shrink-0 shadow-sm">
                      {les.order}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-black text-white"
                          style={{ backgroundColor: sub?.color || '#4F46E5' }}
                        >
                          {sub?.code}
                        </span>
                        <h4 className="font-extrabold text-slate-900 text-sm">
                          {sub?.name[language] || sub?.name.ru}
                        </h4>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 font-medium">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-indigo-600" />
                          {les.timeStart} — {les.timeEnd}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {les.classroom}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(les)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-colors"
                      title={t.editLesson}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteLesson(les.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl transition-colors"
                      title={t.deleteLesson}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lesson Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 max-w-sm w-full p-6 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-black text-slate-900 text-base">
                {editingLesson ? 'Редактировать урок' : 'Добавить урок'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLesson} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Предмет:
                </label>
                <select
                  value={formSubjectId}
                  onChange={(e) => setFormSubjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white"
                >
                  {state.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name[language] || s.name.ru} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Номер урока (1-7):
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={formOrder}
                    onChange={(e) => setFormOrder(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Кабинет:
                  </label>
                  <input
                    type="text"
                    value={formClassroom}
                    onChange={(e) => setFormClassroom(e.target.value)}
                    placeholder="Каб. 302"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Начало:
                  </label>
                  <input
                    type="time"
                    value={formTimeStart}
                    onChange={(e) => setFormTimeStart(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Конец:
                  </label>
                  <input
                    type="time"
                    value={formTimeEnd}
                    onChange={(e) => setFormTimeEnd(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-900"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-600/25"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
