import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTasks } from './hooks/useTasks';
import { Header } from './components/Header';
import { TaskInput } from './components/TaskInput';
import { TaskList } from './components/TaskList';
import { TaskFilterBar, TaskFilter } from './components/TaskFilterBar';
import { AvatarWidget } from './components/AvatarWidget';
import { SettingsModal } from './components/SettingsModal';
import { ChatDrawer } from './components/ChatDrawer';
import { Toast } from './components/Toast';
import { useAvatarState } from './hooks/useAvatarState';
import { useMediaQuery } from './hooks/useMediaQuery';
import { useToday } from './hooks/useToday';
import { useLanguage } from './i18n/LanguageContext';
import { LOCALES, Messages } from './i18n/messages';
import { Task } from './types/task';
import { isOverdue, parseDate } from './utils/date';
import {
  hasSavedSettings,
  loadSettings,
  saveSettings,
  AISettings,
  AvatarCharacter,
} from './utils/aiSettings';
import { ToolActionHandler } from './utils/aiDispatcher';

type UndoableEvent =
  | { kind: 'deleted'; tasks: Task[] }
  | { kind: 'completed'; tasks: Task[] };

const describeEvent = ({ kind, tasks }: UndoableEvent, { tasks: text }: Messages): string => {
  if (kind === 'completed') return text.completedOne(tasks[0].title);
  return tasks.length === 1 ? text.deletedOne(tasks[0].title) : text.deletedMany(tasks.length);
};

export const App: React.FC = () => {
  const { language, t } = useLanguage();
  const {
    tasks,
    getTasks,
    addTask,
    setCompleted,
    deleteTask,
    editTask,
    clearCompleted,
    restoreTasks,
  } = useTasks();
  const today = useToday();
  const isWide = useMediaQuery('(min-width: 64rem)');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [aiSettings, setAiSettings] = useState<AISettings>(loadSettings);
  const [undoable, setUndoable] = useState<UndoableEvent | null>(null);
  const chatOpener = useRef<HTMLElement | null>(null);
  const settingsOpener = useRef<HTMLElement | null>(null);

  // The shell wears the colour of the day (see index.css).
  useLayoutEffect(() => {
    document.documentElement.dataset.day = String(parseDate(today).getDay());
  }, [today]);

  // Dictation follows the interface language; Settings can still pick another one.
  const spokenLanguage = useRef(language);
  useEffect(() => {
    if (spokenLanguage.current === language && hasSavedSettings()) return;
    spokenLanguage.current = language;
    const next = { ...loadSettings(), speechLanguage: LOCALES[language] };
    setAiSettings(next);
    saveSettings(next);
  }, [language]);

  // Give focus back to whatever opened an overlay once it closes.
  useEffect(() => {
    if (!isChatOpen) chatOpener.current?.focus();
  }, [isChatOpen]);
  useEffect(() => {
    if (!isSettingsOpen) settingsOpener.current?.focus();
  }, [isSettingsOpen]);

  const openChat = () => {
    chatOpener.current = document.activeElement as HTMLElement | null;
    setIsChatOpen(true);
  };
  const openSettings = () => {
    settingsOpener.current = document.activeElement as HTMLElement | null;
    setIsSettingsOpen(true);
  };

  const overdueCount = tasks.filter((t) => isOverdue(t.dueDate, t.completed)).length;
  const { mood, triggerCelebration, wakeUp } = useAvatarState({
    hasOverdue: overdueCount > 0,
    isChatOpen,
    isThinking,
  });

  const activeCount = tasks.filter((t) => !t.completed).length;
  const todayCount = tasks.filter((t) => !t.completed && t.dueDate === today).length;

  // Removals in quick succession (the companion can delete several) share one undo.
  const offerUndo = (kind: UndoableEvent['kind'], affected: Task[]) =>
    setUndoable((prev) => ({
      kind,
      tasks: kind === 'deleted' && prev?.kind === 'deleted' ? [...prev.tasks, ...affected] : affected,
    }));

  const handleDelete = (id: string) => {
    const task = getTasks().find((t) => t.id === id);
    if (!task) return;
    offerUndo('deleted', [task]);
    deleteTask(id);
  };

  const handleClearCompleted = () => {
    const completed = getTasks().filter((t) => t.completed);
    if (completed.length === 0) return;
    offerUndo('deleted', completed);
    clearCompleted();
  };

  const handleUndo = () => {
    if (undoable?.kind === 'deleted') restoreTasks(undoable.tasks);
    if (undoable?.kind === 'completed') undoable.tasks.forEach((t) => setCompleted(t.id, false));
    setUndoable(null);
  };

  const handleToggle = (id: string) => {
    const task = getTasks().find((t) => t.id === id);
    if (!task) return;
    if (!task.completed) {
      triggerCelebration();
      offerUndo('completed', [task]);
    } else if (undoable?.kind === 'completed') {
      setUndoable(null);
    }
    setCompleted(id, !task.completed);
  };

  const handleCloseSettings = () => {
    setIsSettingsOpen(false);
    setAiSettings(loadSettings());
  };

  const handleCharacterChange = (character: AvatarCharacter) => {
    const next = { ...aiSettings, character };
    setAiSettings(next);
    saveSettings(next);
  };

  const handleVoiceMuteToggle = (voiceMuted: boolean) => {
    const next = { ...aiSettings, voiceMuted };
    setAiSettings(next);
    saveSettings(next);
  };

  const toolHandlers: ToolActionHandler = {
    createTask: (title, priority, dueDate) => {
      addTask(title, priority, dueDate);
    },
    updateTask: (id, updates) => {
      if (updates.completed !== undefined) {
        const task = getTasks().find((t) => t.id === id);
        if (updates.completed && task && !task.completed) triggerCelebration();
        setCompleted(id, updates.completed);
      }
      if (updates.title || updates.priority !== undefined || updates.dueDate !== undefined) {
        // Pass on only what the companion set, so an omitted title isn't overwritten.
        editTask(id, {
          ...(updates.title && { title: updates.title }),
          ...(updates.priority && { priority: updates.priority }),
          ...(updates.dueDate !== undefined && { dueDate: updates.dueDate || undefined }),
        });
      }
    },
    deleteTask: handleDelete,
    clearCompleted: handleClearCompleted,
  };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[24rem_minmax(0,1fr)]">
      <div
        inert={isSettingsOpen || isChatOpen}
        className="sticky top-0 z-10 bg-shell lg:h-dvh"
      >
        <Header
          today={today}
          activeCount={activeCount}
          overdueCount={overdueCount}
          todayCount={todayCount}
          onOpenSettings={openSettings}
        >
          <AvatarWidget
            mood={mood}
            character={aiSettings.character}
            onWakeUp={wakeUp}
            onClick={openChat}
          />
        </Header>
      </div>

      {/* On small screens the chat covers the list; on wide ones both stay usable. */}
      <main
        inert={isSettingsOpen || (isChatOpen && !isWide)}
        className="mx-auto w-full max-w-3xl px-5 pt-6 pb-28 sm:px-8 lg:px-12 lg:pt-16"
      >
        <TaskInput onAddTask={addTask} />

        {tasks.length > 0 && (
          <div className="mt-5 mb-6">
            <TaskFilterBar
              currentFilter={filter}
              onFilterChange={setFilter}
              counts={{
                all: tasks.length,
                active: activeCount,
                completed: tasks.length - activeCount,
              }}
            />
          </div>
        )}

        <TaskList
          tasks={tasks}
          filter={filter}
          onToggle={handleToggle}
          onDelete={handleDelete}
          onEdit={editTask}
          onClearCompleted={handleClearCompleted}
        />
      </main>

      <div inert={isSettingsOpen}>
        <ChatDrawer
          isOpen={isChatOpen}
          onClose={() => {
            if (!isSettingsOpen) setIsChatOpen(false);
          }}
          tasks={tasks}
          settings={aiSettings}
          handlers={toolHandlers}
          onOpenSettings={openSettings}
          onLoadingChange={setIsThinking}
          onCharacterChange={handleCharacterChange}
          onVoiceMuteToggle={handleVoiceMuteToggle}
        />
      </div>

      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:left-96"
      >
        {undoable && (
          <Toast
            key={undoable.tasks.map((t) => t.id).join()}
            message={describeEvent(undoable, t)}
            onUndo={handleUndo}
            onDismiss={() => setUndoable(null)}
          />
        )}
      </div>

      <SettingsModal isOpen={isSettingsOpen} onClose={handleCloseSettings} />
    </div>
  );
};

export default App;
