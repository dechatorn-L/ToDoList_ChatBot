# Product

<!-- impeccable:product-schema 1 -->

> Drawn from `specs/TODOLIST_AI_AVATAR_SPEC.md`, the README and the shipped code, not from an interview. Lines marked _(inferred)_ still need the owner's confirmation.

## Platform

web

## Users

Individuals managing their own daily tasks in a browser, without an account. Thai speakers are first-class: voice defaults to `th-TH`, and task titles are often Thai or mixed Thai and English _(inferred from the voice defaults)_.

## Product Purpose

Capture, triage and finish personal tasks quickly, with a mascot companion that can also do the work through chat or voice. Success is a list the user trusts at a glance: what is late, what is for today, what can wait.

## Positioning

A to-do list with a living companion that acts on the real list (create, complete, reprioritise, delete) through typed or spoken Thai or English, with everything kept in the user's browser.

## Operating Context

Short, frequent visits through the day on a laptop or phone: glance, add, tick off, leave. The AI features need the user's own Gemini or OpenAI key; the list works fully without one.

## Capabilities and Constraints

- Tasks have a title, a priority (low, medium, high), an optional due date and a completed state. There are no projects, tags, subtasks or reminders.
- Filters: all, active, completed. Clear completed removes finished tasks in one step.
- Companion: robot, Milo the cat or Hachi the Shiba, each with 7 moods.
- Chat drawer with tool calling, speech input, spoken replies and mute.
- The interface is available in Thai and English. Switching the language also switches the voice language, which can still be changed in Settings.
- Tasks, settings and keys are stored in `localStorage`. There is no backend.
- React 19, TypeScript, Vite, Tailwind CSS v4.

## Brand Commitments

- Name: Todolist.
- The three companion characters and their names.

## Product Principles

1. The list comes first; everything else waits until it is needed.
2. Adding a task takes one line and one key press.
3. What is late or due today is obvious without reading every row.
4. The companion helps and celebrates, and never covers the work.
5. Mistakes are cheap: destructive actions can be undone.

## Accessibility & Inclusion

Full keyboard use, visible focus, 4.5:1 text contrast, touch-sized targets, reduced motion respected, and type that sets Thai and Latin equally well.
