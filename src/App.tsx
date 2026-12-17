import React, { useState, useEffect } from 'react';
import {
  AppState,
  Language,
  Subject,
  Topic,
  Lesson,
  ExamDate,
  UserProfile,
} from './types';
import {
  getInitialState,
  saveState,
} from './services/storageService';
import {
  showPushNotification,
  syncReminderPreferencesToServer,
  checkServerPendingReminders,
  getReminderUserId,
} from './services/notificationService';
import { Header } from './components/Header';
import { DashboardTab } from './components/DashboardTab';

const SubjectsTab = React.lazy(() => import('./components/SubjectsTab').then((m) => ({ default: m.SubjectsTab })));
const AiTutorTab = React.lazy(() => import('./components/AiTutorTab').then((m) => ({ default: m.AiTutorTab })));
const ScheduleTab = React.lazy(() => import('./components/ScheduleTab').then((m) => ({ default: m.ScheduleTab })));
const ReadinessTab = React.lazy(() => import('./components/ReadinessTab').then((m) => ({ default: m.ReadinessTab })));
const CabinetTab = React.lazy(() => import('./components/CabinetTab').then((m) => ({ default: m.CabinetTab })));
const SettingsTab = React.lazy(() => import('./components/SettingsTab').then((m) => ({ default: m.SettingsTab })));
import { OnboardingModal } from './components/OnboardingModal';
import { PinLockModal } from './components/PinLockModal';
import { TopicModal } from './components/TopicModal';
import { SubjectModal } from './components/SubjectModal';
import { ExamModal } from './components/ExamModal';
import { UpgradeModal } from './components/UpgradeModal';
import { useDeviceAdaptability } from './hooks/useDeviceAdaptability';
import { DEFAULT_SUBJECTS, DEFAULT_SCHEDULE, DEFAULT_EXAMS, DEFAULT_TOPICS, DEFAULT_PROFILE } from './data/defaultData';
import { getCurriculumForGrade } from './data/kazakhstanCurriculum';
import { auth, syncStateToCloud, loadStateFromCloud } from './services/firebaseService';
import { onAuthStateChanged } from 'firebase/auth';

export default function App() {
  const [state, setState] = useState<AppState>(() => getInitialState());
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [language, setLanguage] = useState<Language>(state.profile.language || 'ru');

  // Preselection states for seamless jumping to AI Tutor
  const [aiTutorSubjectId, setAiTutorSubjectId] = useState<string>('');
  const [aiTutorTopicTitle, setAiTutorTopicTitle] = useState<string>('');
  const [aiTutorAction, setAiTutorAction] = useState<'review' | 'cheatsheet' | 'quiz' | 'chat'>('review');

  // Modals
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [topicModalSubjectId, setTopicModalSubjectId] = useState<string | undefined>(undefined);
  const [topicModalTopicToEdit, setTopicModalTopicToEdit] = useState<Topic | null>(null);

  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [subjectModalSubjectToEdit, setSubjectModalSubjectToEdit] = useState<Subject | null>(null);

  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  // Responsive device adaptability & Smart TV controller
  const deviceAdaptability = useDeviceAdaptability(currentTab, setCurrentTab);

  // Sync state to local storage and Cloud if user is signed in
  useEffect(() => {
    saveState(state);
    if (state.profile.googleUid) {
      syncStateToCloud(state.profile.googleUid, state);
    }
  }, [state]);

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Load cloud state if available
        const cloudState = await loadStateFromCloud(firebaseUser.uid);
        if (cloudState) {
          setState({
            ...cloudState,
            profile: {
              ...cloudState.profile,
              googleUid: firebaseUser.uid,
              googleEmail: firebaseUser.email || cloudState.profile.googleEmail,
              googlePhotoURL: firebaseUser.photoURL || cloudState.profile.googlePhotoURL,
            },
          });
          if (cloudState.profile?.language) {
            setLanguage(cloudState.profile.language);
          }
        } else {
          // If first time sign-in, save current local state to cloud
          setState((prev) => ({
            ...prev,
            profile: {
              ...prev.profile,
              name: prev.profile.name || firebaseUser.displayName || 'Оқушы',
              googleUid: firebaseUser.uid,
              googleEmail: firebaseUser.email || '',
              googlePhotoURL: firebaseUser.photoURL || '',
            },
          }));
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const handleUserChanged = async (user: { uid: string; email: string; name: string; photoURL: string } | null) => {
    if (user) {
      // User logged in
      const cloudData = await loadStateFromCloud(user.uid);
      if (cloudData) {
        setState({
          ...cloudData,
          profile: {
            ...cloudData.profile,
            googleUid: user.uid,
            googleEmail: user.email,
            googlePhotoURL: user.photoURL,
          },
        });
        if (cloudData.profile?.language) {
          setLanguage(cloudData.profile.language);
        }
      } else {
        setState((prev) => {
          const updated = {
            ...prev,
            profile: {
              ...prev.profile,
              name: prev.profile.name || user.name,
              googleUid: user.uid,
              googleEmail: user.email,
              googlePhotoURL: user.photoURL,
            },
          };
          syncStateToCloud(user.uid, updated);
          return updated;
        });
      }
    } else {
      // User logged out
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          googleUid: undefined,
          googleEmail: undefined,
          googlePhotoURL: undefined,
        },
      }));
    }
  };

  // Sync reminder preferences to server database on profile update
  useEffect(() => {
    if (!state.profile) return;
    const userId = getReminderUserId();
    syncReminderPreferencesToServer({
      userId,
      name: state.profile.name,
      language: state.profile.language,
      slot: state.profile.reminderSlot || 'evening',
      customTime: state.profile.eveningNotificationTime || '20:00',
      customHour: state.profile.customReminderHour,
      enabled: Boolean(state.profile.notificationsEnabled),
    });
  }, [
    state.profile.name,
    state.profile.language,
    state.profile.reminderSlot,
    state.profile.customReminderHour,
    state.profile.eveningNotificationTime,
    state.profile.notificationsEnabled,
  ]);

  // Hourly and minute notification check: local trigger + server cron check
  useEffect(() => {
    const checkNotification = async () => {
      if (!state.profile.notificationsEnabled) return;
      const now = new Date();
      const day = now.getDay();
      // Weekdays check
      if (day >= 1 && day <= 5) {
        const currentHoursMinutes = `${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes()
        ).padStart(2, '0')}`;

        // Local check match
        if (currentHoursMinutes === state.profile.eveningNotificationTime) {
          const studentName = state.profile.name || 'Оқушы';
          const title = state.profile.language === 'kz' ? 'Qadam AI 🔔 Күнделікті ескерту' : 'Qadam AI 🔔 Ежедневное напоминание';
          const body = state.profile.language === 'kz'
            ? `${studentName}, бүгінгі сабақтарың қалай өтті? Бағаларыңды белгілеп, түсініксіз тақырыптарды талдап ал!`
            : `${studentName}, как прошли сегодняшние уроки? Зафиксируй свои оценки и разбери непонятные темы!`;
          showPushNotification(title, body);
        }
      }

      // Also check server-side cron triggers
      const userId = getReminderUserId();
      const pendingServerReminder = await checkServerPendingReminders(userId);
      if (pendingServerReminder) {
        showPushNotification(pendingServerReminder.title, pendingServerReminder.body);
      }
    };

    const interval = setInterval(checkNotification, 60000);
    return () => clearInterval(interval);
  }, [state.profile]);

  // Language change handler
  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        language: newLang,
      },
    }));
  };

  // Jump to AI Tutor from other tabs
  const handleNavigateToAiTutor = (
    subjectId: string,
    topicTitle: string,
    actionType: string = 'review'
  ) => {
    setAiTutorSubjectId(subjectId);
    setAiTutorTopicTitle(topicTitle);
    setAiTutorAction(actionType as any);
    setCurrentTab('ai-tutor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Topic handlers
  const handleOpenTopicModal = (subjectId?: string, topic?: Topic) => {
    setTopicModalSubjectId(subjectId);
    setTopicModalTopicToEdit(topic || null);
    setIsTopicModalOpen(true);
  };

  const handleSaveTopic = (partialTopic: Partial<Topic>) => {
    setState((prev) => {
      if (partialTopic.id) {
        // Edit existing
        const updated = prev.topics.map((t) =>
          t.id === partialTopic.id ? ({ ...t, ...partialTopic } as Topic) : t
        );
        return { ...prev, topics: updated };
      } else {
        // Add new
        const newTopic: Topic = {
          id: `top-${Date.now()}`,
          subjectId: partialTopic.subjectId || prev.subjects[0].id,
          title: partialTopic.title || 'Новая тема',
          score: partialTopic.score || 4,
          initialScore: partialTopic.initialScore || partialTopic.score || 4,
          date: partialTopic.date || new Date().toISOString().slice(0, 10),
          notes: partialTopic.notes,
          reviewCount: 1,
        };
        return { ...prev, topics: [newTopic, ...prev.topics] };
      }
    });

    // Auto-navigate to "readiness" (Готовность по предметам РК) so the student immediately sees updated readiness index and topic logged
    setCurrentTab('readiness');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteTopic = (topicId: string) => {
    setState((prev) => ({
      ...prev,
      topics: prev.topics.filter((t) => t.id !== topicId),
    }));
  };

  // Subject handlers
  const handleOpenSubjectModal = (subject?: Subject) => {
    setSubjectModalSubjectToEdit(subject || null);
    setIsSubjectModalOpen(true);
  };

  const handleSaveSubject = (partialSubject: Partial<Subject>) => {
    setState((prev) => {
      if (partialSubject.id) {
        const updated = prev.subjects.map((s) =>
          s.id === partialSubject.id ? ({ ...s, ...partialSubject } as Subject) : s
        );
        return { ...prev, subjects: updated };
      } else {
        const newSubject: Subject = {
          id: `sub-${Date.now()}`,
          code: partialSubject.code || 'НОВ',
          name: partialSubject.name || {
            ru: 'Новый предмет',
            kz: 'Жаңа пән',
            en: 'New Subject',
          },
          color: partialSubject.color || '#4F46E5',
          icon: 'BookOpen',
          isDefault: false,
        };
        return { ...prev, subjects: [...prev.subjects, newSubject] };
      }
    });
  };

  const handleDeleteSubject = (subjectId: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== subjectId),
      topics: prev.topics.filter((t) => t.subjectId !== subjectId),
      schedule: prev.schedule.filter((l) => l.subjectId !== subjectId),
      exams: prev.exams.filter((e) => e.subjectId !== subjectId),
    }));
  };

  // Schedule handlers
  const handleUpdateSchedule = (newSchedule: Lesson[]) => {
    setState((prev) => ({ ...prev, schedule: newSchedule }));
  };

  // Exam handlers
  const handleSaveExam = (partialExam: Partial<ExamDate>) => {
    const newExam: ExamDate = {
      id: `ex-${Date.now()}`,
      subjectId: partialExam.subjectId || state.subjects[0].id,
      type: partialExam.type || 'sor',
      title: partialExam.title || 'Новый СОР',
      date: partialExam.date || new Date().toISOString().slice(0, 10),
      quarter: partialExam.quarter || 1,
      maxPoints: partialExam.maxPoints || 15,
      completed: false,
    };
    setState((prev) => ({ ...prev, exams: [...prev.exams, newExam] }));
  };

  const handleDeleteExam = (examId: string) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== examId),
    }));
  };

  // Grade switching handler that adjusts curriculum and subjects for the selected grade
  const handleSwitchGrade = (newGrade: string) => {
    const curriculum = getCurriculumForGrade(newGrade);
    setState((prev) => {
      // Keep only topics that match the new grade's subjects without adding fake mock topics
      const matchingTopics = prev.topics.filter((t) =>
        curriculum.subjects.some((s) => s.id === t.subjectId)
      );

      return {
        ...prev,
        profile: {
          ...prev.profile,
          grade: newGrade,
        },
        subjects: curriculum.subjects,
        topics: matchingTopics,
      };
    });
  };

  // Reset to clean slate (zero start)
  const handleResetToDefaults = () => {
    const currentGrade = state.profile.grade || '10 класс';
    const curriculum = getCurriculumForGrade(currentGrade);
    const zeroState: AppState = {
      profile: {
        ...DEFAULT_PROFILE,
        grade: currentGrade,
        goals: [],
        focusOfTheWeek: '',
        isOnboarded: true,
      },
      subjects: curriculum.subjects,
      topics: [],
      schedule: [],
      exams: [],
      lastActiveDate: new Date().toISOString(),
      isLocked: false,
    };
    saveState(zeroState);
    setState(zeroState);
    setLanguage(state.profile.language || 'ru');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-indigo-500 selection:text-white relative">
      
      {/* Background ambient mesh */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 bg-violet-200/25 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 left-1/4 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen w-full min-w-0 overflow-x-auto">
        {/* Navigation Header */}
        <Header
          currentTab={currentTab}
          onTabChange={(tab) => {
            setCurrentTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          language={language}
          onLanguageChange={handleLanguageChange}
          profile={state.profile}
          onLockApp={() => setState((prev) => ({ ...prev, isLocked: true }))}
          onOpenProfile={() => {
            setCurrentTab('cabinet');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSwitchGrade={handleSwitchGrade}
          onUserChanged={handleUserChanged}
          onOpenUpgrade={() => setIsUpgradeModalOpen(true)}
          isTvMode={deviceAdaptability.isTvMode}
          isFullscreen={deviceAdaptability.isFullscreen}
          onToggleFullscreen={deviceAdaptability.toggleFullscreen}
        />

        {/* Main Content Viewport - Fluid full-screen scaling for all devices, Mac, PCs & TVs */}
        <main className="flex-1 w-full mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 pt-4 sm:pt-6 pb-12 transition-all min-w-0">
          {currentTab === 'dashboard' && (
            <DashboardTab
              state={state}
              language={language}
              onOpenTopicModal={handleOpenTopicModal}
              onNavigateToAiTutor={handleNavigateToAiTutor}
              onTabChange={setCurrentTab}
              onSwitchGrade={handleSwitchGrade}
            />
          )}

          <React.Suspense
            fallback={
              <div className="flex items-center justify-center py-20 text-indigo-600 font-bold text-xs">
                <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mr-2" />
                <span>{language === 'kz' ? 'Жүктелуде...' : 'Загрузка...'}</span>
              </div>
            }
          >
            {currentTab === 'subjects' && (
              <SubjectsTab
                state={state}
                language={language}
                onOpenTopicModal={handleOpenTopicModal}
                onOpenSubjectModal={handleOpenSubjectModal}
                onDeleteSubject={handleDeleteSubject}
                onDeleteTopic={handleDeleteTopic}
                onNavigateToAiTutor={handleNavigateToAiTutor}
              />
            )}

            {currentTab === 'ai-tutor' && (
              <AiTutorTab
                subjects={state.subjects}
                topics={state.topics}
                language={language}
                grade={state.profile.grade}
                preselectedSubjectId={aiTutorSubjectId}
                preselectedTopicTitle={aiTutorTopicTitle}
                initialAction={aiTutorAction}
                onOpenUpgrade={() => setIsUpgradeModalOpen(true)}
              />
            )}

            {currentTab === 'schedule' && (
              <ScheduleTab
                state={state}
                language={language}
                onUpdateSchedule={handleUpdateSchedule}
              />
            )}

            {currentTab === 'readiness' && (
              <ReadinessTab
                state={state}
                language={language}
                onOpenExamModal={() => setIsExamModalOpen(true)}
                onDeleteExam={handleDeleteExam}
                onNavigateToAiTutor={handleNavigateToAiTutor}
                onOpenTopicModal={handleOpenTopicModal}
              />
            )}

            {currentTab === 'cabinet' && (
              <CabinetTab
                state={state}
                language={language}
                onUpdateProfile={(updatedProfile) => {
                  const gradeChanged = updatedProfile.grade && updatedProfile.grade !== state.profile.grade;
                  if (gradeChanged) {
                    handleSwitchGrade(updatedProfile.grade);
                  } else {
                    setState((prev) => ({ ...prev, profile: updatedProfile }));
                  }
                }}
                onNavigateToTab={(tab) => {
                  setCurrentTab(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenTopicModal={handleOpenTopicModal}
                onNavigateToAiTutor={handleNavigateToAiTutor}
                onOpenUpgrade={() => setIsUpgradeModalOpen(true)}
                onUserChanged={handleUserChanged}
              />
            )}

            {currentTab === 'settings' && (
              <SettingsTab
                state={state}
                language={language}
                onUpdateProfile={(updatedProfile) => {
                  const gradeChanged = updatedProfile.grade && updatedProfile.grade !== state.profile.grade;
                  if (gradeChanged) {
                    handleSwitchGrade(updatedProfile.grade);
                  } else {
                    setState((prev) => ({ ...prev, profile: updatedProfile }));
                  }
                }}
                onLanguageChange={handleLanguageChange}
                onResetToDefaults={handleResetToDefaults}
                onImportState={(newState) => setState(newState)}
                deviceMode={deviceAdaptability.deviceMode}
                onSelectDeviceMode={deviceAdaptability.updateDeviceMode}
                deviceInfo={deviceAdaptability.deviceInfo}
                interfaceScale={deviceAdaptability.interfaceScale}
                onSelectScale={deviceAdaptability.updateInterfaceScale}
                isFullscreen={deviceAdaptability.isFullscreen}
                onToggleFullscreen={deviceAdaptability.toggleFullscreen}
              />
            )}
          </React.Suspense>
        </main>
      </div>

      {/* Onboarding Modal (First time launch) */}
      <OnboardingModal
        isOpen={!state.profile.isOnboarded}
        profile={state.profile}
        onLanguageChange={handleLanguageChange}
        onComplete={(newProfile) =>
          setState((prev) => ({ ...prev, profile: newProfile }))
        }
      />

      {/* 4-digit PIN Lock Modal */}
      <PinLockModal
        isOpen={state.profile.pinEnabled && state.isLocked}
        correctPin={state.profile.pinCode || '1234'}
        onUnlock={() => setState((prev) => ({ ...prev, isLocked: false }))}
        language={language}
      />

      {/* Topic Add / Edit Modal */}
      <TopicModal
        isOpen={isTopicModalOpen}
        onClose={() => setIsTopicModalOpen(false)}
        subjects={state.subjects}
        initialSubjectId={topicModalSubjectId}
        topicToEdit={topicModalTopicToEdit}
        onSaveTopic={handleSaveTopic}
        language={language}
      />

      {/* Subject Add / Edit Modal */}
      <SubjectModal
        isOpen={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        subjectToEdit={subjectModalSubjectToEdit}
        onSave={handleSaveSubject}
        language={language}
      />

      {/* Exam / SOR / SOCH Modal */}
      <ExamModal
        isOpen={isExamModalOpen}
        onClose={() => setIsExamModalOpen(false)}
        subjects={state.subjects}
        onSave={handleSaveExam}
        language={language}
      />

      {/* Upgrade / PRO Tariff Modal */}
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        language={language}
        userEmail={state.profile.googleEmail}
      />
    </div>
  );
}
