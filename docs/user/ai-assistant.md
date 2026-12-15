# Study with an AI assistant

Takhtabush has an MCP endpoint, so an AI assistant can work with your decks inside the chat. Ask it to build a deck on any topic, search what you already have, or run a study session and quiz you until the cards stick.

## What you need

- Your Takhtabush URL.
- An MCP client: ChatGPT, Claude Desktop, Codex, or a script.
- An API key from the `/mcp` screen, or an OAuth approval for ChatGPT.

## Connect ChatGPT

1. In ChatGPT, open **Plugins → Add custom MCP server**.
2. Set the server URL to `https://<your-instance>/mcp`.
3. Choose **OAuth** and leave the client ID and secret blank.
4. Sign in with your Takhtabush email link or code and approve the scopes.

## Connect Claude, Codex, or another client

1. Open `/mcp` in Takhtabush and choose **Create key**.
2. Name the key and select only the scopes it needs.
3. Copy the secret. It is shown once.
4. Add the server to your client:

```json
{
   "mcpServers": {
      "takhtabush": {
         "url": "https://your-app.example.com/mcp",
         "headers": { "Authorization": "Bearer <key>" }
      }
   }
}
```

Pick scopes by what you want the assistant to do:

| You want to…                            | Give the key                              |
| --------------------------------------- | ----------------------------------------- |
| Read decks and ask for a study plan     | `decks:read`, `stats:read`                |
| Build or edit decks from a conversation | `decks:read`, `stats:read`, `decks:write` |
| Run and grade sessions in chat          | add `study:write`, `study:render`         |

Revoke a key at any time on `/mcp`.

## Things to ask

- "Make me a 15-card deck on the Roman house, with short definitions and tags."
- "Search my decks for cards about the atrium and add the missing ones."
- "Quiz me on Spanish Essentials. Use multiple choice and keep going until I get everything right."
- "Which cards in Roman Daily Life am I getting wrong?"
- "Start a 10-minute cram session for World Capitals."

When you ask to study inside ChatGPT, the assistant calls `render_study_session`, which opens an interactive study card in the conversation. Other MCP clients can start a session and receive a direct `/study/<sessionId>` link.

## What the assistant can do

- List decks, read cards, and search across your collection.
- Read accuracy, due counts, and weak cards.
- Create a deck, add up to 100 cards at a time, or import CSV, TSV, or JSON.
- Update or soft-delete a card.
- Start a study session, record reviews, and render the study widget.

Every write is recorded in the audit log. The assistant cannot run arbitrary code, change account settings, share decks, or reach another account.

## More detail

Protocol, OAuth, and the generated tool list live in the [developer MCP guide](../developer/mcp.md) and the [MCP tools reference](../developer/reference/mcp-tools.md).
