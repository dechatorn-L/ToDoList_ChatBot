# Design

The visual system as built. Tokens live in `src/index.css`; this file explains the choices. It replaces `design-system/todolist-ai/MASTER.md`, which describes the earlier teal and orange look.

## Idea

The shell wears the traditional Thai colour of the day: Monday yellow, Tuesday pink, Wednesday green, Thursday orange, Friday light blue, Saturday purple, Sunday red. Everything beside it stays white and quiet, so the list is the loudest thing on the page after the day itself.

## Colour

- `shell` is the day colour. `day` (dark ink), `tint` (selection) and `dayline` derive from the same hue through `--day-hue`. `App` sets `data-day` on `<html>`.
- Primary buttons are `day` with white text. Selected chips are `tint` with `day` text.
- Neutrals: `ink` text, `soft` secondary text, `line` row rules, `field` control borders, `wash` hover fill.
- Status colours never change with the day: `late` for overdue and destructive, `ok` for success, `high` / `medium` / `low` for priority marks only.
- Text pairs meet 4.5:1 on all seven days; control borders and priority marks meet 3:1.

## Type

Anuphan for everything, because it draws Thai and Latin as one family. Weights 400, 500 and 600. The weekday is the only display-sized text. Body is 16px, task titles 17px, nothing below 14px.

## Language

The interface ships in Thai and English from `src/i18n/messages.ts`; no component holds its own copy. The switch shows the language it changes to. Thai is set without negative tracking and with a taller line, and shows Buddhist-era years.

## Layout

- From 1024px: a fixed 24rem day panel and a list column of at most 48rem.
- Below 1024px: the panel becomes a sticky band with the weekday, summary, settings and companion.
- Tasks are rows with a rule between them, not cards. Radius: 16px for the add form, editor and sheets, 8 to 12px for controls.

## Behaviour

- Tasks are grouped by when they are due: Overdue, Today, Upcoming, No date, Completed (folded).
- Options appear when they are needed: the add form opens on focus, and a task opens into an editor on click.
- Priority is three bars. The number filled carries the level; colour only reinforces it.
- Completing and deleting never ask for confirmation; a toast offers Undo for 7 seconds.
- The companion peeks over the button that opens the chat and speaks only when something happened. On wide screens the chat takes over the day panel, so the list stays visible and usable.
- Motion is 150 to 200ms and answers an action. The celebration hop runs three times and stops. Reduced motion is respected.
