# Todolist

**English** | [ภาษาไทย](README.th.md)

[![React 19](https://img.shields.io/badge/React-19-2b2100.svg?logo=react&logoColor=white)](https://react.dev)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178c6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-lightgrey.svg)](LICENSE)

A to-do list that runs in your browser, in Thai or English. You can manage tasks by hand or ask an AI companion to do it in chat. Tasks are saved on your device, and there is no account or server.

![Task list for Monday, grouped into overdue, today, upcoming and no date](docs/images/list-en.webp)

## Features

**Tasks**

- Tasks are grouped by when they are due: overdue, today, upcoming, and no date.
- Each task can have a due date and a low, medium or high priority. Click a task to edit it.
- You have seven seconds to undo after completing or deleting something.

**AI companion**

- Type or say what you want, such as "add a task to submit the report tomorrow". The companion can add, edit, complete and delete tasks.
- Choose a robot, Milo the cat or Hachi the Shiba. They celebrate finished tasks, react to overdue ones, and fall asleep after a minute without activity.
- Works with Google Gemini or OpenAI, using your own API key. The task list works without one.

**Language and colour**

- One button switches the whole interface between Thai and English. The first visit follows your browser's language.
- The app changes colour every day, following the Thai tradition of a colour for each day of the week.

![The app's panel in seven colours, one for each day from Sunday to Saturday](docs/images/week-en.webp)

| On a phone | Editing a task | Choosing a companion |
| --- | --- | --- |
| ![Task list on a phone](docs/images/phone-en.webp) | ![Task editor with date and priority choices](docs/images/phone-edit-en.webp) | ![Settings with three companions and the AI provider](docs/images/phone-settings-en.webp) |

## Quick start

You need [Node.js](https://nodejs.org) 18, 20, or 22 and newer.

```bash
git clone https://github.com/dechatorn-L/ToDoList_ChatBot.git
cd ToDoList_ChatBot
npm install
npm run dev
```

Open <http://localhost:5173>. If that port is busy, Vite picks another one and prints its address.

## Set up the AI companion

1. Get an API key from [Google AI Studio](https://aistudio.google.com/app/apikey) or the [OpenAI Platform](https://platform.openai.com/api-keys).
2. Open Settings, choose the provider and paste the key.
3. Select **Test connection**, then **Save settings**.
4. Click the companion to start chatting.

Gemini uses `gemini-3.6-flash` unless you pick another model in Settings, and OpenAI uses `gpt-6-luna`. Gemini has a free tier with usage limits. OpenAI charges for usage.

> [!IMPORTANT]
> The key is stored unencrypted in your browser's `localStorage`. Don't save one on a shared computer.

## How it works

![The browser sends your chat, tasks and today's date to Gemini or OpenAI. The provider returns a command, which the browser checks before changing the task list in localStorage.](docs/images/how-it-works-en.webp)

The app calls the provider's REST API directly, so there is no backend and no AI SDK. The model can use four commands:

| Command | What it does |
| --- | --- |
| `create_task` | Adds a task with a title and an optional priority and due date |
| `update_task` | Changes a task's title, priority or due date, or marks it complete or active |
| `delete_task` | Deletes one task |
| `clear_completed_tasks` | Deletes every completed task |

Before a command runs, the app drops invalid dates and priorities and skips tasks that no longer exist. The chat shows each change it made. The code is in [`src/utils/aiDispatcher.ts`](src/utils/aiDispatcher.ts).

## Privacy

| Data | Where it goes |
| --- | --- |
| Tasks, settings and API key | Stay in your browser's `localStorage` |
| Chat messages and the full task list | Sent to Gemini or OpenAI, with your key, each time you send a message |
| Voice input | Handled by your browser. Some browsers, including Chrome, send the audio to their own speech service |

On Gemini's free tier, Google may use what you send to improve its products.

The page loads its font from Google Fonts. It has no analytics.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run the tests once |
| `npm run test:watch` | Run the tests again on every change |
| `npm run build` | Check types and build into `dist/` |
| `npm run preview` | Serve the built app locally |

`dist/` contains only static files, so any static web host can serve it. The tests use mocked Gemini and OpenAI responses and don't need a key.

## Project structure

```text
src/
├── App.tsx          Connects tasks, chat, settings and undo
├── components/      Task list, chat, settings and mascots
├── hooks/           Tasks, mascot moods, voice and focus
├── i18n/            All Thai and English text
├── utils/           AI requests, dates and grouping
└── index.css        Colours and shared styles
docs/images/         Screenshots and diagrams
specs/               Original specification
```

To change any wording, edit [`src/i18n/messages.ts`](src/i18n/messages.ts). TypeScript reports an error if a translation is missing.

## Limitations

- Tasks stay in one browser on one device. Clearing the site's data deletes them, and there is no export.
- There are no reminders, repeating tasks or subtasks.
- Voice input needs a browser with speech recognition, such as Chrome or Edge.
- The model can misread a request. Deleted tasks can be restored with Undo, but edits made by the companion can't.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| "The API key was not accepted" | Check the provider and key in Settings, then select **Test connection**. |
| "This model is not available" | Choose another model in Settings. |
| The microphone doesn't work | Allow microphone access for the site, or try Chrome or Edge. |
| Thai replies are not read aloud | Install a Thai voice in your system's speech settings. |
| `npm run` fails on Windows with a "not recognized" error | Move the project to a folder without `&` in its path. |

## Documentation

- [Product overview](PRODUCT.md)
- [Design system](DESIGN.md)
- [Original specification](specs/TODOLIST_AI_AVATAR_SPEC.md)

## License

Released under the [MIT License](LICENSE).
