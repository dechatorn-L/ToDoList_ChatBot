import { Task, Priority } from '../hooks/useTasks';
import { Language, MESSAGES } from '../i18n/messages';
import { AISettings, MODELS } from './aiSettings';
import { requestJson } from './apiError';
import { isValidDate } from './date';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  actions?: string[];
}

export interface ToolActionHandler {
  createTask: (title: string, priority?: Priority, dueDate?: string) => void;
  updateTask: (
    id: string,
    updates: Partial<{
      title: string;
      priority: Priority;
      dueDate?: string;
      completed: boolean;
    }>
  ) => void;
  deleteTask: (id: string) => void;
  clearCompleted: () => void;
}

export function buildSystemPrompt(tasks: Task[], language: Language = 'en'): string {
  const today = new Date().toLocaleDateString('en-CA');
  const snapshot = JSON.stringify(
    tasks.map((t) => ({
      id: t.id,
      title: t.title,
      completed: t.completed,
      priority: t.priority,
      dueDate: t.dueDate || null,
    })),
    null,
    2
  );

  return `You are an intelligent, friendly AI Companion for a Todolist productivity app.
Today's local date is ${today}.

## Active Tasks Snapshot:
${snapshot}

## Instructions:
1. Always use the provided tool functions whenever the user asks to add, complete, update, delete, or clear tasks.
2. To complete a task, call update_task with completed=true and the matching task id from the snapshot.
3. If the user refers to tasks by title, number, or relative terms (e.g. "finish the groceries task", "the first task"), look up the exact id in the Active Tasks Snapshot.
4. Keep your replies concise, helpful, and supportive.
5. If the user asks for guidance or advice (e.g. "what should I do next?"), analyze the tasks, deadlines, and priorities from the snapshot and provide actionable suggestions.
6. Reply in the language the user writes in. If that is unclear, reply in ${MESSAGES[language].ai.replyLanguage}.`;
}

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

/** Models sometimes send values outside the schema; drop those rather than store them. */
function cleanArgs({ title, priority, dueDate, ...rest }: Record<string, any>) {
  return {
    ...rest,
    title: typeof title === 'string' && title.trim() ? title.trim() : undefined,
    priority: PRIORITIES.includes(priority) ? (priority as Priority) : undefined,
    // An empty date is a request to remove it.
    dueDate: dueDate === '' || dueDate === null || isValidDate(dueDate) ? dueDate ?? '' : undefined,
  } as Record<string, any>;
}

export function executeToolCall(
  name: string,
  rawArgs: Record<string, any>,
  handlers: ToolActionHandler,
  tasks?: Task[],
  language: Language = 'en'
): { actionName: string; summary: string } {
  const { ai, priority: levels } = MESSAGES[language];
  // English keeps the raw tool value; other languages show the interface's own word for it.
  const levelName = (level: Priority) => (language === 'en' ? level : levels[level] ?? level);
  const nameOf = (id: string) => tasks?.find((task) => task.id === id)?.title ?? id;
  const isMissing = (id: string) => tasks !== undefined && !tasks.some((task) => task.id === id);
  const args = cleanArgs(rawArgs);

  switch (name) {
    case 'create_task': {
      const { title, priority, dueDate } = args;
      if (!title) return { actionName: 'create_task', summary: ai.noTitle };
      handlers.createTask(title, priority, dueDate || undefined);
      return {
        actionName: 'create_task',
        summary: ai.created(title, priority && levelName(priority)),
      };
    }
    case 'update_task': {
      const { id, title, priority, dueDate, completed } = args;
      if (isMissing(id)) return { actionName: 'update_task', summary: ai.notFound };
      handlers.updateTask(id, { title, priority, dueDate, completed });
      const changes: string[] = [];
      if (completed !== undefined) changes.push(completed ? ai.changes.completed : ai.changes.active);
      if (title) changes.push(ai.changes.renamed(title));
      if (priority) changes.push(ai.changes.priority(levelName(priority)));
      if (dueDate) changes.push(ai.changes.due(dueDate));
      return {
        actionName: 'update_task',
        summary: ai.updated(nameOf(id), changes.join(', ')),
      };
    }
    case 'delete_task': {
      const { id } = args;
      if (isMissing(id)) return { actionName: 'delete_task', summary: ai.notFound };
      handlers.deleteTask(id);
      return {
        actionName: 'delete_task',
        summary: ai.deleted(nameOf(id)),
      };
    }
    case 'clear_completed_tasks': {
      handlers.clearCompleted();
      return {
        actionName: 'clear_completed_tasks',
        summary: ai.cleared,
      };
    }
    default:
      return {
        actionName: name,
        summary: ai.unknown(name),
      };
  }
}

const TOOL_DEFINITIONS_OPENAI = [
  {
    type: 'function',
    function: {
      name: 'create_task',
      description: 'Create a new todo task on the board',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Title or description of the task' },
          priority: {
            type: 'string',
            enum: ['low', 'medium', 'high'],
            description: 'Task priority level',
          },
          dueDate: {
            type: 'string',
            description: 'Optional due date in YYYY-MM-DD format',
          },
        },
        required: ['title'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_task',
      description: 'Update an existing task (status, title, priority, dueDate)',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Unique task id from the active tasks snapshot' },
          title: { type: 'string', description: 'Updated title' },
          completed: { type: 'boolean', description: 'True to mark complete, false for active' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'] },
          dueDate: { type: 'string', description: 'Due date in YYYY-MM-DD format' },
        },
        required: ['id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'delete_task',
      description: 'Delete a task from the board permanently',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Unique task id to remove' },
        },
        required: ['id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'clear_completed_tasks',
      description: 'Remove all finished/completed tasks from the board',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
];

const TOOL_DEFINITIONS_GEMINI = [
  {
    function_declarations: [
      {
        name: 'create_task',
        description: 'Create a new todo task on the board',
        parameters: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING', description: 'Title or description of the task' },
            priority: {
              type: 'STRING',
              enum: ['low', 'medium', 'high'],
              description: 'Task priority level',
            },
            dueDate: {
              type: 'STRING',
              description: 'Optional due date in YYYY-MM-DD format',
            },
          },
          required: ['title'],
        },
      },
      {
        name: 'update_task',
        description: 'Update an existing task (status, title, priority, dueDate)',
        parameters: {
          type: 'OBJECT',
          properties: {
            id: { type: 'STRING', description: 'Unique task id from the snapshot' },
            title: { type: 'STRING', description: 'Updated title' },
            completed: { type: 'BOOLEAN', description: 'True to mark complete, false for active' },
            priority: { type: 'STRING', enum: ['low', 'medium', 'high'] },
            dueDate: { type: 'STRING', description: 'Due date in YYYY-MM-DD format' },
          },
          required: ['id'],
        },
      },
      {
        name: 'delete_task',
        description: 'Delete a task from the board permanently',
        parameters: {
          type: 'OBJECT',
          properties: {
            id: { type: 'STRING', description: 'Unique task id to remove' },
          },
          required: ['id'],
        },
      },
      {
        name: 'clear_completed_tasks',
        description: 'Remove all finished/completed tasks from the board',
        parameters: {
          type: 'OBJECT',
          properties: {},
        },
      },
    ],
  },
];

export async function sendChatMessage(
  messages: ChatMessage[],
  tasks: Task[],
  settings: AISettings,
  handlers: ToolActionHandler,
  language: Language = 'en'
): Promise<{ reply: string; performedActions: string[]; failed?: boolean }> {
  const { ai } = MESSAGES[language];
  const isGemini = settings.provider === 'gemini';
  const key = (isGemini ? settings.geminiKey : settings.openaiKey)?.trim();

  if (!key) {
    return {
      reply: ai.keyMissing,
      performedActions: [],
      failed: true,
    };
  }

  const systemPrompt = buildSystemPrompt(tasks, language);
  const performedActions: string[] = [];

  try {
    if (isGemini) {
      const model = settings.geminiModel || MODELS.gemini[0];
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;

      const geminiContents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const body = {
        system_instruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: geminiContents,
        tools: TOOL_DEFINITIONS_GEMINI,
      };

      const data = await requestJson('Gemini', language, url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const candidate = data.candidates?.[0];
      const parts = candidate?.content?.parts || [];
      let replyText = '';

      for (const part of parts) {
        if (part.functionCall) {
          const { name, args } = part.functionCall;
          const result = executeToolCall(name, args || {}, handlers, tasks, language);
          performedActions.push(result.summary);
        }
        if (part.text) {
          replyText += part.text;
        }
      }

      if (!replyText.trim() && performedActions.length > 0) {
        replyText = `${ai.done} ${performedActions.join('. ')}`;
      }

      return {
        reply: replyText.trim() || ai.noResponse,
        performedActions,
      };
    } else {
      // OpenAI
      const model = settings.openaiModel || MODELS.openai[0];
      const url = 'https://api.openai.com/v1/chat/completions';

      const openAiMessages = [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ];

      const body = {
        model,
        messages: openAiMessages,
        tools: TOOL_DEFINITIONS_OPENAI,
        // GPT-6 Luna only calls functions through Chat Completions with reasoning off.
        reasoning_effort: 'none',
      };

      const data = await requestJson('OpenAI', language, url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify(body),
      });

      const choice = data.choices?.[0];
      const message = choice?.message;
      let replyText = message?.content || '';

      if (message?.tool_calls) {
        for (const call of message.tool_calls) {
          if (call.function) {
            let args: Record<string, any> = {};
            try {
              args = JSON.parse(call.function.arguments || '{}');
            } catch {
              // fallback
            }
            const result = executeToolCall(call.function.name, args, handlers, tasks, language);
            performedActions.push(result.summary);
          }
        }
      }

      if (!replyText.trim() && performedActions.length > 0) {
        replyText = `${ai.done} ${performedActions.join('. ')}`;
      }

      return {
        reply: replyText.trim() || ai.noResponse,
        performedActions,
      };
    }
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : ai.failed;
    return {
      reply: ai.error(errMsg),
      performedActions,
      failed: true,
    };
  }
}
