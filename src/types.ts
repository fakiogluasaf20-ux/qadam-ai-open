export type Language = 'ru' | 'kz' | 'en';

export type UnderstandingScore = 1 | 2 | 3 | 4 | 5;

export interface Topic {
  id: string;
  subjectId: string;
  title: string;
  score: UnderstandingScore;
  initialScore: UnderstandingScore; // For "Было vs Стало" comparison
  date: string; // ISO date
  lastReviewedDate?: string;
  nextReviewDate?: string; // Spaced repetition
  notes?: string;
  reviewCount: number;
}

export interface Subject {
  id: string;
  code: string;
  name: {
    ru: string;
    kz: string;
    en: string;
  };
  color: string; // Hex or gradient
  icon: string; // Lucide icon key
  isDefault?: boolean;
}

export interface Lesson {
  id: string;
  dayOfWeek: number; // 1 = Mon, 2 = Tue, ..., 6 = Sat
  order: number; // 1 to 7
  timeStart: string; // e.g., "08:30"
  timeEnd: string; // e.g., "09:15"
  subjectId: string;
  classroom: string; // e.g., "Каб. 304"
}

export type ExamType = 'sor' | 'soch' | 'exam';

export interface ExamDate {
  id: string;
  subjectId: string;
  type: ExamType;
  title: string;
  date: string; // YYYY-MM-DD
  quarter: number; // 1, 2, 3, 4
  targetTopics?: string[];
  maxPoints?: number;
  actualScore?: number;
  completed?: boolean;
}

export type ReminderSlot = 'morning' | 'afternoon' | 'evening' | 'custom';

export interface UserGoal {
  id: string;
  title: string;
  targetDate?: string;
  completed: boolean;
  subjectId?: string;
}

export interface UserProfile {
  name: string;
  grade: string; // e.g., "10 класс"
  school?: string;
  city?: string;
  avatarIcon?: string; // e.g., 'graduate' | 'rocket' | 'brain' | 'star' | 'flame'
  studentBio?: string;
  focusOfTheWeek?: string;
  goals?: UserGoal[];
  language: Language;
  eveningNotificationTime: string; // e.g. "20:00"
  reminderSlot?: ReminderSlot; // 'morning' | 'afternoon' | 'evening' | 'custom'
  customReminderHour?: number; // 0..23
  notificationsEnabled: boolean;
  pinEnabled: boolean;
  pinCode?: string; // 4-digit PIN
  isOnboarded: boolean;
  // Google / Cloud Auth
  googleUid?: string;
  googleEmail?: string;
  googlePhotoURL?: string;
}

export interface AppState {
  profile: UserProfile;
  subjects: Subject[];
  topics: Topic[];
  schedule: Lesson[];
  exams: ExamDate[];
  lastActiveDate: string;
  isLocked: boolean;
}
