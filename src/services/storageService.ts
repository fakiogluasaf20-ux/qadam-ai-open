import { AppState } from '../types';
import {
  DEFAULT_PROFILE,
  DEFAULT_SUBJECTS,
  DEFAULT_TOPICS,
  DEFAULT_SCHEDULE,
  DEFAULT_EXAMS,
} from '../data/defaultData';
import { getCurriculumForGrade } from '../data/kazakhstanCurriculum';

const STORAGE_KEY = 'qadam_ai_state_v9_pure';

const LEGACY_STORAGE_KEYS = [
  'qadam_ai_state',
  'qadam_ai_state_v1',
  'qadam_ai_state_v2',
  'qadam_ai_state_v3',
  'qadam_ai_state_v4',
  'qadam_ai_state_v5',
  'qadam_ai_state_v6',
  'qadam_ai_state_v6_clean',
  'qadam_ai_state_v7',
  'qadam_ai_state_v8_pure_zero',
];

export function getInitialState(): AppState {
  if (typeof window === 'undefined') {
    return createFreshZeroState();
  }

  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    // Backward compatibility: migrate seamlessly from v8 if available
    if (!raw) {
      const v8Raw = localStorage.getItem('qadam_ai_state_v8_pure_zero');
      if (v8Raw) {
        raw = v8Raw;
      }
    }

    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      const grade = parsed.profile?.grade || DEFAULT_PROFILE.grade;
      const curriculum = getCurriculumForGrade(grade);

      // Crucial: Automatically synchronize subject translations (ru/kz/en), icons and colors
      // with latest curriculum standards so updates always show up immediately!
      const currentSubjects = (parsed.subjects && parsed.subjects.length > 0)
        ? parsed.subjects
        : curriculum.subjects;

      const syncedSubjects = currentSubjects.map((sub) => {
        const match = curriculum.subjects.find(
          (cs) => cs.id === sub.id || cs.code === sub.code
        );
        if (match) {
          return {
            ...sub,
            name: match.name, // Fresh updated translations
            color: match.color || sub.color,
            icon: match.icon || sub.icon,
          };
        }
        return sub;
      });

      // Also ensure any newly added curriculum subjects for the grade are included
      curriculum.subjects.forEach((cs) => {
        if (!syncedSubjects.some((s) => s.id === cs.id || s.code === cs.code)) {
          syncedSubjects.push(cs);
        }
      });

      const cleanParsedProfile = { ...(parsed.profile || {}) } as Record<string, unknown>;
      delete cleanParsedProfile.telegramChatId;
      delete cleanParsedProfile.telegramBotToken;
      delete cleanParsedProfile.telegramEnabled;
      delete cleanParsedProfile.telegramUserHandle;

      const updatedState: AppState = {
        profile: {
          ...DEFAULT_PROFILE,
          ...(cleanParsedProfile as Partial<AppState['profile']>),
          goals: parsed.profile?.goals || [],
          focusOfTheWeek: parsed.profile?.focusOfTheWeek || '',
        },
        subjects: syncedSubjects,
        topics: parsed.topics || [],
        schedule: parsed.schedule || [],
        exams: parsed.exams || [],
        lastActiveDate: parsed.lastActiveDate || new Date().toISOString(),
        isLocked: parsed.profile?.pinEnabled ? true : false,
      };

      // Save migrated and updated state
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedState));

      // Clean older legacy keys
      LEGACY_STORAGE_KEYS.forEach((oldKey) => {
        try {
          if (oldKey !== STORAGE_KEY) {
            localStorage.removeItem(oldKey);
          }
        } catch {
          // Ignore
        }
      });

      return updatedState;
    }
  } catch (err) {
    console.error('Failed to parse saved state from localStorage:', err);
  }

  // Purge any legacy states
  LEGACY_STORAGE_KEYS.forEach((oldKey) => {
    try {
      localStorage.removeItem(oldKey);
    } catch {
      // Ignore
    }
  });

  const fresh = createFreshZeroState();
  saveState(fresh);
  return fresh;
}

export function createFreshZeroState(gradeStr: string = '10 класс'): AppState {
  const curriculum = getCurriculumForGrade(gradeStr);
  return {
    profile: {
      ...DEFAULT_PROFILE,
      grade: gradeStr,
      goals: [],
      focusOfTheWeek: '',
    },
    subjects: curriculum.subjects,
    topics: [], // 100% clean start: zero topics, zero mock scores
    schedule: [], // Clean schedule: user builds it or uses template
    exams: [], // Clean exams list
    lastActiveDate: new Date().toISOString(),
    isLocked: false,
  };
}

export function clearAllDataAndReset(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    LEGACY_STORAGE_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch (err) {
    console.error('Failed to clear storage:', err);
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save state to localStorage:', err);
  }
}

export function exportStateAsJson(state: AppState): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `qadam_ai_backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function importStateFromJson(file: File): Promise<AppState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text) as AppState;
        if (!parsed.profile || !parsed.subjects) {
          throw new Error('Invalid Qadam AI backup format');
        }
        const cleanProfile = { ...(parsed.profile as unknown as Record<string, unknown>) };
        delete cleanProfile.telegramChatId;
        delete cleanProfile.telegramBotToken;
        delete cleanProfile.telegramEnabled;
        delete cleanProfile.telegramUserHandle;
        resolve({
          ...parsed,
          profile: {
            ...DEFAULT_PROFILE,
            ...(cleanProfile as Partial<AppState['profile']>),
          },
        });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('File reading error'));
    reader.readAsText(file);
  });
}
