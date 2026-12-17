import { Subject, Topic, Lesson, ExamDate, UserProfile } from '../types';

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  grade: '10 класс',
  school: '',
  city: '',
  avatarIcon: 'graduate',
  studentBio: '',
  focusOfTheWeek: '',
  goals: [],
  language: 'ru',
  eveningNotificationTime: '20:00',
  reminderSlot: 'evening',
  customReminderHour: 20,
  notificationsEnabled: true,
  pinEnabled: false,
  pinCode: '',
  isOnboarded: false,
};

export const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: 'sub-alg',
    code: 'ALG',
    name: {
      ru: 'Алгебра и начала анализа',
      kz: 'Алгебра және анализ бастамалары',
      en: 'Algebra & Calculus',
    },
    color: '#4F46E5', // Indigo
    icon: 'Sigma',
    isDefault: true,
  },
  {
    id: 'sub-geo',
    code: 'GEO',
    name: {
      ru: 'Геометрия',
      kz: 'Геометрия',
      en: 'Geometry',
    },
    color: '#2563EB', // Blue
    icon: 'Triangle',
    isDefault: true,
  },
  {
    id: 'sub-inf',
    code: 'INF',
    name: {
      ru: 'Информатика',
      kz: 'Информатика',
      en: 'Computer Science',
    },
    color: '#0891B2', // Cyan
    icon: 'Code2',
    isDefault: true,
  },
  {
    id: 'sub-phy',
    code: 'PHY',
    name: {
      ru: 'Физика',
      kz: 'Физика',
      en: 'Physics',
    },
    color: '#7C3AED', // Purple
    icon: 'Atom',
    isDefault: true,
  },
  {
    id: 'sub-chm',
    code: 'CHM',
    name: {
      ru: 'Химия',
      kz: 'Химия',
      en: 'Chemistry',
    },
    color: '#059669', // Emerald
    icon: 'FlaskConical',
    isDefault: true,
  },
  {
    id: 'sub-bio',
    code: 'BIO',
    name: {
      ru: 'Биология',
      kz: 'Биология',
      en: 'Biology',
    },
    color: '#16A34A', // Green
    icon: 'Dna',
    isDefault: true,
  },
  {
    id: 'sub-kzh',
    code: 'KZ-H',
    name: {
      ru: 'История Казахстана',
      kz: 'Қазақстан тарихы',
      en: 'History of Kazakhstan',
    },
    color: '#D97706', // Amber
    icon: 'Landmark',
    isDefault: true,
  },
  {
    id: 'sub-wh',
    code: 'W-H',
    name: {
      ru: 'Всемирная история',
      kz: 'Дүниежүзі тарихы',
      en: 'World History',
    },
    color: '#EA580C', // Orange
    icon: 'Globe',
    isDefault: true,
  },
  {
    id: 'sub-kzl',
    code: 'KZ-L',
    name: {
      ru: 'Казахский язык и литература',
      kz: 'Қазақ тілі мен әдебиеті',
      en: 'Kazakh Language & Lit',
    },
    color: '#0D9488', // Teal
    icon: 'BookOpenText',
    isDefault: true,
  },
  {
    id: 'sub-rul',
    code: 'RU-L',
    name: {
      ru: 'Русский язык и литература',
      kz: 'Орыс тілі мен әдебиеті',
      en: 'Russian Language & Lit',
    },
    color: '#64748B', // Slate
    icon: 'BookMarked',
    isDefault: true,
  },
  {
    id: 'sub-eng',
    code: 'ENG',
    name: {
      ru: 'Ағылшын тілі (English)',
      kz: 'Ағылшын тілі (English)',
      en: 'English Language',
    },
    color: '#3B82F6', // Sky
    icon: 'Languages',
    isDefault: true,
  },
  {
    id: 'sub-geog',
    code: 'GEOG',
    name: {
      ru: 'География',
      kz: 'География',
      en: 'Geography',
    },
    color: '#0284C7', // Light Blue
    icon: 'Compass',
    isDefault: true,
  },
  {
    id: 'sub-law',
    code: 'LAW',
    name: {
      ru: 'Құқық негіздері (Основы права)',
      kz: 'Құқық негіздері',
      en: 'Fundamentals of Law',
    },
    color: '#9333EA', // Fuchsia
    icon: 'Scale',
    isDefault: true,
  },
  {
    id: 'sub-nvtp',
    code: 'NVTP',
    name: {
      ru: 'АӘТД (НВТП)',
      kz: 'Алғашқы әскери және технологиялық дайындық',
      en: 'Military & Tech Training',
    },
    color: '#475569', // Gray
    icon: 'Shield',
    isDefault: true,
  },
];

// Clean start: no pre-evaluated topics, exams or lessons
export const DEFAULT_TOPICS: Topic[] = [];

export const DEFAULT_SCHEDULE: Lesson[] = [];

export const DEFAULT_EXAMS: ExamDate[] = [];
