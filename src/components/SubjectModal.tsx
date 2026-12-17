import React, { useState, useEffect } from 'react';
import { Subject, Language } from '../types';
import { translations } from '../i18n/translations';
import { X, Palette, Hash, BookOpen } from 'lucide-react';

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectToEdit?: Subject | null;
  onSave: (subject: Partial<Subject>) => void;
  language: Language;
}

const COLOR_PALETTE = [
  '#4F46E5', // Indigo
  '#2563EB', // Blue
  '#0891B2', // Cyan
  '#0D9488', // Teal
  '#059669', // Emerald
  '#16A34A', // Green
  '#D97706', // Amber
  '#EA580C', // Orange
  '#DC2626', // Red
  '#DB2777', // Pink
  '#9333EA', // Purple
  '#475569', // Slate
];

export const SubjectModal: React.FC<SubjectModalProps> = ({
  isOpen,
  onClose,
  subjectToEdit,
  onSave,
  language,
}) => {
  if (!isOpen) return null;

  const t = translations[language];

  const [nameRu, setNameRu] = useState(subjectToEdit?.name.ru || '');
  const [nameKz, setNameKz] = useState(subjectToEdit?.name.kz || '');
  const [nameEn, setNameEn] = useState(subjectToEdit?.name.en || '');
  const [code, setCode] = useState(subjectToEdit?.code || '');
  const [color, setColor] = useState(subjectToEdit?.color || '#4F46E5');

  useEffect(() => {
    if (subjectToEdit) {
      setNameRu(subjectToEdit.name.ru);
      setNameKz(subjectToEdit.name.kz);
      setNameEn(subjectToEdit.name.en);
      setCode(subjectToEdit.code);
      setColor(subjectToEdit.color);
    } else {
      setNameRu('');
      setNameKz('');
      setNameEn('');
      setCode('');
      setColor('#4F46E5');
    }
  }, [subjectToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameRu.trim()) return;

    onSave({
      id: subjectToEdit ? subjectToEdit.id : undefined,
      code: code.trim().toUpperCase() || nameRu.slice(0, 3).toUpperCase(),
      name: {
        ru: nameRu.trim(),
        kz: nameKz.trim() || nameRu.trim(),
        en: nameEn.trim() || nameRu.trim(),
      },
      color,
      icon: subjectToEdit?.icon || 'BookOpen',
      isDefault: subjectToEdit ? subjectToEdit.isDefault : false,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 max-w-md w-full p-6 relative">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-md"
              style={{ backgroundColor: color }}
            >
              {code ? code.slice(0, 3) : 'РК'}
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">
                {subjectToEdit ? 'Редактировать предмет' : 'Добавить предмет'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Настройка учебного плана и цветового маркера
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
          
          {/* Name RU */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Название (Русский) *:
            </label>
            <input
              type="text"
              required
              value={nameRu}
              onChange={(e) => {
                setNameRu(e.target.value);
                if (!code) setCode(e.target.value.slice(0, 3).toUpperCase());
              }}
              placeholder="например: Робототехника"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>

          {/* Name KZ */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Название (Қазақша):
            </label>
            <input
              type="text"
              value={nameKz}
              onChange={(e) => setNameKz(e.target.value)}
              placeholder="мысалы: Робототехника"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>

          {/* Code & Color */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Код / Аббревиатура:
              </label>
              <input
                type="text"
                maxLength={5}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="ROB"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Цвет маркера:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-10 h-10 p-0.5 rounded-xl border border-slate-200 cursor-pointer"
                />
                <span className="text-xs font-mono font-bold text-slate-600">{color}</span>
              </div>
            </div>
          </div>

          {/* Preset Color Swatches */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1.5">
              Быстрый выбор цвета:
            </label>
            <div className="flex flex-wrap gap-2">
              {COLOR_PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-lg transition-transform ${
                    color === c ? 'scale-115 ring-2 ring-indigo-500 ring-offset-2' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Buttons */}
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
