# DocsLite — Ajaia AI-Native Full Stack Assignment

A lightweight Google-Docs-inspired document editor built for the Ajaia
AI-Native Full Stack Developer assignment by Siddharth Singh Sengar.

## Live demo
https://mpca100-gif.github.io/ajaia-docslite/

## Seeded users (mock auth — switch in the header, no password)
| User | Email | Role in demo |
|---|---|---|
| Siddharth (owner) | siddharth@docslite.demo | Owns the seeded "Welcome" doc |
| Priya Sharma | priya@docslite.demo | "Welcome" doc is shared with her |
| Rahul Verma | rahul@docslite.demo | No access until you share with him |

## Features
- Create, rename and edit documents; rich text: **bold**, *italic*,
  underline, H1/H2 headings, bullet and numbered lists
- Autosave on every keystroke; documents persist after refresh
  (browser localStorage)
- Upload `.txt`, `.md` or `.docx` and it becomes an editable document
  (docx converted with mammoth.js; markdown headings/lists converted)
- Sharing: owner grants access to a seeded user; the sidebar separates
  **My documents** (owned) from **Shared with me**, with owner shown
- Access control: a user only sees documents they own or that are
  shared with them

## Run locally
Open `index.html` in a browser, or serve the folder:
`python3 -m http.server 8000` then visit http://localhost:8000

## Tests
`node tests/test_app.js` — 5 tests covering ownership/sharing lists,
access control, grant-access idempotency, and txt/md upload conversion.

## Architecture note
Single-page app (vanilla JS + Tailwind CDN) with a small pure-logic core
(`ownedDocs`, `sharedDocs`, `canAccess`, `grantAccess`, upload converters)
kept separate from DOM rendering so it is unit-testable in Node. State is
one JSON document in localStorage, autosaved on each edit. Trade-off made
for the time box: persistence is browser-local instead of a server
database, and auth is seeded/mocked users. The data model
(`{id, title, owner, sharedWith[], content, updatedAt}`) maps directly to
a Postgres `documents` table plus a `document_shares` join table, and the
pure helpers become the API's authorisation checks unchanged. Next steps
with more time: FastAPI + Postgres backend, real auth, WebSocket
collaboration with operational transforms, version history.

## AI workflow note
Built with an AI assistant used intentionally and extensively, as the
brief encourages: I scoped the feature list against the brief, had the
assistant generate the editor/sharing/upload implementation and tests,
then verified behaviour end to end (create/edit/share across seeded
users, upload conversion, persistence after refresh, 5/5 tests) before
submitting. Design trade-offs above are my decisions.
