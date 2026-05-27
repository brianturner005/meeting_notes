# 📋 Meeting Survival Kit

A single-page React app that turns raw meeting notes into structured, actionable summaries — powered by the Anthropic Claude API. Paste your messy notes and get back a clean breakdown of decisions, action items (with owner and due date), and open questions in seconds.

---

## ✨ Features

- **AI-powered extraction** — uses Claude to pull decisions, action items, and open questions from unstructured text
- **Action item badges** — each action item displays an owner chip and a due date badge when present
- **Copy to clipboard** — one-click copy of the full summary in clean plain text
- **API key stays local** — your Anthropic key is typed in at runtime, held only in React state, and never persisted or sent anywhere but Anthropic's API
- **Error resilience** — distinguishes API errors (with retry) from JSON parse failures (shows raw model output)
- **Dark theme** — Tailwind CSS dark palette, fully responsive down to mobile

---

## 🖥️ Screenshots

```
┌─────────────────────────────────────────┐
│  📋 Meeting Survival Kit                │
│  Paste your raw notes — get back        │
│  decisions, action items, open questions│
├─────────────────────────────────────────┤
│  Anthropic API Key  [••••••••••••••••]  │
│                                         │
│  Meeting Title  Date       Attendees    │
│  [          ]  [        ]  [         ] │
│                                         │
│  Meeting Notes                          │
│  ┌─────────────────────────────────┐   │
│  │ Discussed Q3 roadmap...         │   │
│  └─────────────────────────────────┘   │
│                                         │
│        ✨ Summarize Meeting             │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Meeting Summary          📋 Copy all  │
│  Q3 Planning · 2025-05-27               │
│                                         │
│  The team aligned on Q3 priorities...  │
│                                         │
│  ✅ DECISIONS                           │
│  • Ship v2.0 by end of July             │
│  • Hire two backend engineers           │
│                                         │
│  🎯 ACTION ITEMS                        │
│  ┌──────────────────────────────────┐  │
│  │ Draft job descriptions  👤 Alice │  │
│  │                         📅 Jun 5 │  │
│  └──────────────────────────────────┘  │
│                                         │
│  ❓ OPEN QUESTIONS                      │
│  • What's the infra budget for Q3?      │
└─────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and **npm** 8+
- An **Anthropic API key** — get one at [console.anthropic.com](https://console.anthropic.com)

### Install & run

```bash
# 1. Clone the repo
git clone https://github.com/brianturner005/meeting_notes.git
cd meeting_notes

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for production

```bash
npm run build      # outputs to dist/
npm run preview    # locally preview the production build
```

---

## 🧭 How to Use

1. **Enter your Anthropic API key** in the password field at the top. It is used only for this browser session and is never stored.
2. **Fill in the optional fields** — meeting title, date, and attendees are prepended to the notes to give Claude more context.
3. **Paste your raw notes** into the large textarea. Bullet points, paragraphs, transcripts — any format works.
4. **Click "✨ Summarize Meeting"**. The button shows a spinner while the API call is in flight.
5. **Review the output panel** — summary, decisions, action items (with owner and due date), and open questions.
6. **Click "📋 Copy all"** to copy the full summary as plain text for pasting into Slack, email, Notion, etc.

### Copy output format

```
MEETING SUMMARY
Q3 Planning | 2025-05-27

SUMMARY
The team aligned on Q3 priorities...

DECISIONS
- Ship v2.0 by end of July
- Hire two backend engineers

ACTION ITEMS
- Draft job descriptions | Owner: Alice | Due: Jun 5
- Update roadmap doc | Owner: Bob

OPEN QUESTIONS
- What's the infra budget for Q3?
```

---

## 🏗️ Project Structure

```
meeting_notes/
├── MeetingSurvivalKit.jsx   # Main app — single self-contained React component
├── index.html               # HTML entry point
├── package.json             # Dependencies and npm scripts
├── vite.config.js           # Vite build config (React plugin)
├── tailwind.config.js       # Tailwind CSS config (content paths)
├── postcss.config.js        # PostCSS config (Tailwind + Autoprefixer)
├── src/
│   ├── main.jsx             # ReactDOM.createRoot entry point
│   └── index.css            # Tailwind base/components/utilities imports
└── README.md
```

### Component breakdown (`MeetingSurvivalKit.jsx`)

| Component | Description |
|---|---|
| `<Header>` | App title and tagline |
| `<InputPanel>` | API key field, optional metadata fields, notes textarea, submit button |
| `<OutputPanel>` | Summary, decisions list, action items with badges, open questions |
| `<ApiError>` | Shown when the Anthropic API returns a non-2xx status; includes a "Try again" link |
| `<ParseError>` | Shown when Claude's response can't be parsed as JSON; displays raw model output |
| `MeetingSurvivalKit` | Root component — owns all state, orchestrates API calls and rendering |

### State shape

```js
// formData (useState)
{
  title: string,      // optional meeting title
  date: string,       // optional meeting date
  attendees: string,  // optional comma-separated attendees
  notes: string,      // required raw meeting notes
  apiKey: string,     // Anthropic API key (runtime only, never persisted)
  loading: boolean,   // true while API call is in flight
}

// error (useState)
null
| { type: 'api',   message: string }   // HTTP / network error
| { type: 'parse', raw: string }       // JSON parse failure

// result (useState)
null | {
  summary: string,
  decisions: string[],
  action_items: Array<{ item: string, owner: string, due_date: string }>,
  open_questions: string[],
}
```

---

## 🤖 AI / API Details

### Model

`claude-sonnet-4-6` — the current Sonnet-tier Claude model. Balances speed and quality well for extraction tasks.

### API call

The app calls the Anthropic Messages API directly from the browser using the `anthropic-dangerous-direct-browser-access: true` header (which enables browser CORS). No proxy or backend is needed.

```
POST https://api.anthropic.com/v1/messages
```

**Headers:**
```
Content-Type: application/json
x-api-key: <your key>
anthropic-version: 2023-06-01
anthropic-dangerous-direct-browser-access: true
```

**Body:**
```json
{
  "model": "claude-sonnet-4-6",
  "max_tokens": 1000,
  "system": "<extraction prompt>",
  "messages": [{ "role": "user", "content": "<your notes>" }]
}
```

### System prompt

The system prompt instructs Claude to return **only** a JSON object with no markdown, no preamble, and no backtick fences:

```
You are a meeting notes assistant. Extract structured information from raw
meeting notes and return ONLY valid JSON — no markdown, no preamble, no backticks.

Return this exact shape:
{
  "summary": "2-3 sentence overview of the meeting",
  "decisions": ["decision 1", "decision 2"],
  "action_items": [
    { "item": "description", "owner": "name or blank", "due_date": "date or blank" }
  ],
  "open_questions": ["question 1", "question 2"]
}
```

### Response parsing

The app strips leading/trailing backtick fences (in case the model ignores the no-markdown instruction) before calling `JSON.parse`. If parsing still fails, the `<ParseError>` component surfaces the raw text so you can see exactly what Claude returned.

---

## 🛡️ Security & Privacy

| Concern | How it's handled |
|---|---|
| API key storage | Held only in React `useState`; cleared on page refresh; never written to `localStorage`, cookies, or sent to any server other than `api.anthropic.com` |
| Meeting content | Sent directly from your browser to Anthropic's API over HTTPS. Subject to [Anthropic's privacy policy](https://www.anthropic.com/privacy). |
| No backend | There is no server component — the app is entirely static HTML/JS |

> **Tip:** If you're processing confidential meetings, review your Anthropic API plan's data-retention settings at [console.anthropic.com](https://console.anthropic.com).

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| UI framework | [React 18](https://react.dev/) (`useState` only — no external state library) |
| Styling | [Tailwind CSS v3](https://tailwindcss.com/) — dark theme utility classes |
| Build tool | [Vite 6](https://vitejs.dev/) with `@vitejs/plugin-react` |
| AI | [Anthropic Messages API](https://docs.anthropic.com/en/api/messages) — direct browser fetch |
| Model | `claude-sonnet-4-6` |

---

## 🔧 Configuration

### Changing the model

Open `MeetingSurvivalKit.jsx` and update the constant at the top:

```js
const MODEL = 'claude-sonnet-4-6';   // change to e.g. 'claude-opus-4-7'
```

### Changing max tokens

```js
const MAX_TOKENS = 1000;   // increase if summaries are getting cut off
```

### Tweaking the extraction prompt

Edit the `SYSTEM_PROMPT` constant in `MeetingSurvivalKit.jsx`. The prompt currently asks for a strict JSON shape — if you change the shape, update the TypeScript/JSDoc types and the `OutputPanel` rendering to match.

---

## 🐛 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `HTTP 401` | Invalid or missing API key | Double-check your key at [console.anthropic.com](https://console.anthropic.com) |
| `HTTP 429` | Rate limit exceeded | Wait a moment, then retry; consider upgrading your Anthropic plan |
| `HTTP 400` | Malformed request | Check that `MODEL` and `MAX_TOKENS` constants are valid |
| "Could not parse response" yellow box | Claude returned non-JSON text | Usually temporary — retry; or adjust the system prompt to re-emphasise JSON-only output |
| Blank output panel | Notes or API key field empty | Both are required; the Submit button is disabled until both are filled |
| CORS error in console | Missing browser-access header | The `anthropic-dangerous-direct-browser-access: true` header must be present — check it hasn't been removed |

---

## 📄 License

See [LICENSE](./LICENSE).
