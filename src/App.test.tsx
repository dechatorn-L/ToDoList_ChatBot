import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';
import { LanguageProvider } from './i18n/LanguageContext';

const renderApp = () =>
  render(
    <LanguageProvider>
      <App />
    </LanguageProvider>
  );

const switchTo = (name: RegExp) => fireEvent.click(screen.getAllByRole('button', { name })[0]);

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    // A plain stub: restoring mocks must not break a component that is still mounted.
    window.matchMedia = () =>
      ({ matches: true, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList;
  });
  afterEach(() => vi.restoreAllMocks());

  it('starts in the browser language', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('th-TH');
    renderApp();
    expect(screen.getByPlaceholderText('เพิ่มงาน')).toBeDefined();
    expect(document.documentElement.lang).toBe('th');
  });

  it('switches between English and Thai and remembers the choice', () => {
    const { unmount } = renderApp();
    expect(screen.getByPlaceholderText('Add a task')).toBeDefined();

    switchTo(/เปลี่ยนเป็นภาษาไทย/);
    expect(screen.getByPlaceholderText('เพิ่มงาน')).toBeDefined();

    unmount();
    renderApp();
    expect(screen.getByPlaceholderText('เพิ่มงาน')).toBeDefined();

    switchTo(/switch to english/i);
    expect(screen.getByPlaceholderText('Add a task')).toBeDefined();
    expect(document.documentElement.lang).toBe('en');
  });

  it('keeps the title and names the task when the companion changes only its priority', async () => {
    localStorage.setItem('todolist_language', 'th');
    localStorage.setItem(
      'todolist_tasks',
      JSON.stringify([
        { id: 'task-1', title: 'จ่ายค่าไฟ', completed: false, priority: 'low', createdAt: 1 },
      ])
    );
    localStorage.setItem(
      'todolist_ai_settings',
      JSON.stringify({ provider: 'gemini', geminiKey: 'test-key', voiceMuted: true })
    );
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                { functionCall: { name: 'update_task', args: { id: 'task-1', priority: 'high' } } },
              ],
            },
          },
        ],
      }),
    } as Response);

    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'ถามผู้ช่วย AI' }));
    fireEvent.change(screen.getByLabelText('ข้อความ'), { target: { value: 'เร่งงานนี้' } });
    fireEvent.click(screen.getByRole('button', { name: 'ส่งข้อความ' }));

    await waitFor(() =>
      expect(screen.getByText('แก้ไขงาน: จ่ายค่าไฟ (ความสำคัญ: สูง)')).toBeDefined()
    );
    const [task] = JSON.parse(localStorage.getItem('todolist_tasks')!);
    expect(task).toMatchObject({ title: 'จ่ายค่าไฟ', priority: 'high' });
  });

  const seed = (...tasks: { id: string; title: string; completed?: boolean }[]) =>
    localStorage.setItem(
      'todolist_tasks',
      JSON.stringify(
        tasks.map((task, i) => ({ completed: false, priority: 'medium', createdAt: 10 - i, ...task }))
      )
    );
  const stored = () => JSON.parse(localStorage.getItem('todolist_tasks')!);
  const settings = () => JSON.parse(localStorage.getItem('todolist_ai_settings')!);

  it('keeps the add form open until the click that leaves it has landed', async () => {
    seed({ id: 'a', title: 'Water plants' });
    renderApp();
    const input = screen.getByPlaceholderText('Add a task');
    act(() => input.focus());
    expect(screen.getByRole('button', { name: 'Add task' })).toBeDefined();

    // Mouse down blurs the field; collapsing now would move the list from under the pointer.
    const checkbox = screen.getByRole('checkbox', { name: 'Mark complete: Water plants' });
    fireEvent.pointerDown(checkbox);
    act(() => checkbox.focus());
    await act(() => new Promise((r) => setTimeout(r, 20)));
    expect(screen.getByRole('button', { name: 'Add task' })).toBeDefined();

    fireEvent.pointerUp(checkbox);
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Add task' })).toBeNull());
  });

  it('saves an edit when the touch that leaves it turns into a scroll', async () => {
    seed({ id: 'a', title: 'Water plants' });
    renderApp();
    fireEvent.click(screen.getByText('Water plants'));
    fireEvent.change(screen.getByLabelText('Task title'), { target: { value: 'Water the ferns' } });
    const outside = screen.getByPlaceholderText('Add a task');
    fireEvent.pointerDown(outside);
    act(() => outside.focus());
    expect(stored()[0].title).toBe('Water plants');
    fireEvent.pointerCancel(outside);
    await waitFor(() => expect(stored()[0].title).toBe('Water the ferns'));
  });

  it('saves an edit when focus moves elsewhere', async () => {
    seed({ id: 'a', title: 'Water plants' });
    renderApp();
    fireEvent.click(screen.getByText('Water plants'));
    fireEvent.change(screen.getByLabelText('Task title'), { target: { value: 'Water the ferns' } });
    act(() => screen.getByPlaceholderText('Add a task').focus());
    await waitFor(() => expect(stored()[0].title).toBe('Water the ferns'));
  });

  it('runs several companion actions in one reply against the newest list', async () => {
    seed({ id: 'a', title: 'Water plants' }, { id: 'b', title: 'Call mom' });
    localStorage.setItem(
      'todolist_ai_settings',
      JSON.stringify({ provider: 'gemini', geminiKey: 'test-key', voiceMuted: true })
    );
    const call = (name: string, args = {}) => ({ functionCall: { name, args } });
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                call('update_task', { id: 'a', completed: true }),
                call('clear_completed_tasks'),
                call('delete_task', { id: 'gone' }),
              ],
            },
          },
        ],
      }),
    } as Response);

    renderApp();
    fireEvent.click(screen.getByRole('button', { name: /mascot/i }));
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'tidy up' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => expect(stored().map((t: { id: string }) => t.id)).toEqual(['b']));
    expect(screen.getByText('That task is no longer on the list')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(stored()).toHaveLength(2);
  });

  it('moves dictation to the interface language when it is switched', () => {
    renderApp();
    expect(settings().speechLanguage).toBe('en-US');
    switchTo(/เปลี่ยนเป็นภาษาไทย/);
    expect(settings().speechLanguage).toBe('th-TH');
  });

  it('leaves a saved dictation language alone on load', () => {
    localStorage.setItem('todolist_ai_settings', JSON.stringify({ speechLanguage: 'th-TH' }));
    renderApp();
    expect(settings().speechLanguage).toBe('th-TH');
  });

  it('picks up changes made in another tab', () => {
    seed({ id: 'a', title: 'Water plants' });
    renderApp();
    seed({ id: 'b', title: 'From the other tab' });
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'todolist_tasks',
          newValue: localStorage.getItem('todolist_tasks'),
        })
      );
    });
    expect(screen.getByText('From the other tab')).toBeDefined();
    expect(screen.queryByText('Water plants')).toBeNull();
  });
});
