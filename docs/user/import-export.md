# Import, export, and the Chrome extension

## Export a deck

Open the deck menu and choose **Export**. Pick a format:

- **CSV**: front, back, and tags separated by commas.
- **TSV**: the same columns separated by tabs.
- **JSON**: front, back, type, and tags per card.

The download is generated from the live cards in the deck.

## Import cards

1. Open a deck and choose **Import**.
2. Upload a CSV, TSV, or JSON file, or paste the content.
3. Say whether the first row is a header.
4. For delimited files, choose the column delimiter and the tag separator.
5. Check the preview and import.

### Delimited format

The first three columns are front, back, and tags:

```csv
front,back,tags
la casa,house,spanish;basics
el libro,book,spanish;basics
```

- `delimiter` can be a comma, semicolon, or tab, or leave it on automatic detection.
- `tagSeparator` controls how the third column splits into tags (`;`, `,`, or `|`).
- A header row is optional.

### JSON format

```json
[
   { "front": "la casa", "back": "house", "tags": ["spanish", "basics"] },
   { "front": "el libro", "back": "book", "tags": ["spanish", "basics"] }
]
```

## What happens on import

- Rows are capped at **500** and the file at **1 MB** per import.
- A deck holds at most **500 cards**. If an import would pass the cap, nothing is written. Split the file or delete cards first.
- Repeated fronts in one file are merged; the last row wins.
- Cards are deduplicated by **front**. An existing card with the same front is updated instead of duplicated.
- Empty and malformed rows are reported, not dropped silently.
- Imported cards are term/definition cards with the source set to `import`.
- Tags from the file and the import form are combined, up to 20 tags.

## Clone a Quizlet set with the Chrome extension

The browser extension adds a **Clone this to my Takhtabush account** button to Quizlet set pages. It reads the term/definition pairs visible on the page and creates a new deck for you.

### Install the extension

The extension ships in the repository under `packages/browser-extension`. It is not on the Chrome Web Store yet, so load it unpacked:

1. Build it from the repo: `pnpm install`, then `pnpm --filter @caly/browser-extension build`. If someone else runs your Takhtabush instance, they can hand you the built `packages/browser-extension/dist/chrome-mv3` folder instead.
2. Open `chrome://extensions` in Chrome or another Chromium browser and turn on **Developer mode**.
3. Choose **Load unpacked** and select `packages/browser-extension/dist/chrome-mv3`.

### Connect it to your instance

1. Open the extension settings and enter your Takhtabush URL.
2. Choose **Connect Takhtabush**. The normal sign-in flow opens.
3. After signing in, approve the request on the `/extension` page. This creates a one-year API key with `decks:read` and `decks:write`.
4. If you prefer not to use the button flow, create a key on `/mcp` with those two scopes and paste it into **Use an API key instead**.

The extension stores the key in its local browser storage and sends it only to the instance URL you set. Revoke it at any time on `/mcp`.

### Clone a set

Open any Quizlet set page. The clone button appears just above the terms list. One click creates a deck and imports the terms.

A few limits to know:

- Text only. Images, audio, and rich formatting are ignored.
- Sets with more than 500 cards are rejected before anything is sent.
- You can rename, edit, or export the deck afterwards like any other.

## Tips

- Export before a large edit so you have a copy.
- Use tags in the third column to build study subsets.
- Keep one concept per card; long cards are harder to grade.
