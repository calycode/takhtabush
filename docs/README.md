# Takhtabush documentation

Takhtabush is a self-hosted flashcard app that ships as **one Cloudflare Worker**: decks and cards, six study modes, a deterministic scheduler, an authenticated media proxy, and an MCP endpoint for AI assistants.

![Takhtabush dashboard](_media/screenshots/dashboard.png)

## Start here

| I want to…                            | Go to                                                                                   |
| ------------------------------------- | --------------------------------------------------------------------------------------- |
| Study my decks                        | [User guide](user/README.md)                                                            |
| Let ChatGPT, Claude, or Codex quiz me | [Study with an AI assistant](user/ai-assistant.md)                                      |
| Clone a Quizlet set                   | [Chrome extension](user/import-export.md#clone-a-quizlet-set-with-the-chrome-extension) |
| Self-host or contribute               | [Developer guide](developer/README.md)                                                  |
| Query the docs from a script          | [llms.txt](../llms.txt)                                                                 |

## What is inside

- **Study:** create or import decks, pick from six study modes, follow due dates and weak cards, and read your progress.
- **Practice with an AI assistant:** connect any MCP client, ask it to build a deck on any topic, and let it quiz you in the chat.
- **Own it:** one Worker, D1 and R2, magic-link sign-in, single tenancy by default, and an MIT license.

## Screenshots

| Deck                                      | Study                                          |
| ----------------------------------------- | ---------------------------------------------- |
| ![Deck view](_media/screenshots/deck.png) | ![Study session](_media/screenshots/study.png) |

![Study statistics](_media/screenshots/stats.png)

## Project links

- [Source and issues](https://github.com/calycode/takhtabush)
- [Contributing](../CONTRIBUTING.md)
- [Security policy](../SECURITY.md)
- [License](../LICENSE)
- [llms.txt](../llms.txt) and [llms-full.txt](../llms-full.txt) for LLM-friendly copies
