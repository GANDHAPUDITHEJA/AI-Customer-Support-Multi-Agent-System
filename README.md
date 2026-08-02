# AI Customer Support Multi-Agent System

A customer support backend built with the OpenAI **Agents SDK**, where a triage agent reads an incoming customer message, checks it with a guardrail, and hands it off to one of three specialist agents — **Order**, **Refund**, or **FAQ** — each with its own tools. A Flask API and a React frontend sit on top so the system can be used from a browser or driven from the command line.

Repo: [AI-Customer-Support-Multi-Agent-System](https://github.com/GANDHAPUDITHEJA/AI-Customer-Support-Multi-Agent-System)

---

## How it works

```
                     ┌─────────────────────┐
                     │   Support Checker    │  (input guardrail)
                     │  is this a support   │
                     │      question?       │
                     └──────────┬───────────┘
                                │ passes
                                ▼
                     ┌─────────────────────┐
   customer message  │   Triage Agent       │
   ─────────────────▶│  (Customer Support)  │
                     └──────────┬───────────┘
                                │ routes to exactly one specialist
              ┌─────────────────┼─────────────────┐
              ▼                 ▼                 ▼
      ┌───────────────┐ ┌───────────────┐ ┌───────────────┐
      │  Order Agent  │ │ Refund Agent  │ │   FAQ Agent   │
      │ lookup_order  │ │process_refund │ │  web_search   │
      └───────────────┘ └───────────────┘ └───────────────┘
```

- **Support Checker (guardrail)** — a small agent that reads the user's message and returns `is_support_question: true/false`. If it's not a support question, the triage agent's guardrail trips and the request is rejected before any specialist runs.
- **Triage Agent (`Customer Support`)** — never answers directly. It classifies the message and hands off to exactly one specialist based on intent (order status vs. refund vs. general/FAQ).
- **Order Agent** — looks up an order by ID using the `lookup_order` tool against an in-memory order database.
- **Refund Agent** — processes a refund request using the `process_refund` tool.
- **FAQ Agent** — always calls the `web_search` tool (powered by Tavily) before answering, so general questions are grounded in real search results instead of the model's own guesses.
- **Model** — all agents run on `openai/gpt-oss-20b:free` via **OpenRouter**, configured once in `config.py`.

---

## Project structure

```
AI-Customer-Support-Multi-Agent-System/
├── main.py            # CLI chat loop (talk to the agent system in the terminal)
├── server.py           # Flask API + serves the built React frontend
├── agents_setup.py     # Defines the triage agent and the 3 specialist agents
├── tools.py            # lookup_order / process_refund tools + mock orders DB
├── guardrails.py       # Support Checker agent + the input guardrail
├── web_search.py       # Tavily-backed web_search tool used by the FAQ agent
├── config.py           # OpenRouter client + shared model config
├── requirements.txt    # Python dependencies
├── .env                # API keys (you create this — see below)
└── frontend/           # React app (chat UI + status dashboard)
    ├── src/
    ├── public/
    └── build/           # production build, served by server.py at "/"
```

---

## Prerequisites

- **Python 3.10+**
- **Node.js 18+** and npm (only needed for the frontend)
- An **OpenRouter** API key — [openrouter.ai](https://openrouter.ai)
- A **Tavily** API key (used for the FAQ agent's web search) — [tavily.com](https://tavily.com)

---

## Setup

### 1. Clone the repo

```bash
git clone https://github.com/GANDHAPUDITHEJA/AI-Customer-Support-Multi-Agent-System.git
cd AI-Customer-Support-Multi-Agent-System
```

### 2. Backend — create a virtualenv and install dependencies

```bash
python -m venv .venv

# Windows
.\.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
```

> **Note:** `web_search.py` uses the `tavily` package, which isn't currently listed in `requirements.txt`. Install it too:
> ```bash
> pip install tavily-python
> ```

### 3. Add your API keys

Create a `.env` file in the project root:

```
OPENROUTER_API_KEY=your_openrouter_key_here
TAVILY_API_KEY=your_tavily_key_here
```

### 4. Frontend — install dependencies

```bash
cd frontend
npm install
cd ..
```

---

## Running the system

You can use it two ways: as a terminal chatbot, or as an API + web UI.

### Option A — Terminal chat (`main.py`)

Runs the whole agent pipeline in a simple REPL, no server needed.

```bash
python main.py
```

```
Customer> where is my order ORD-001?
Final Output: Your order (ORD-001, Wireless Headphones) has shipped and is expected March 22.
Last Agent: Order Agent
```

Type `exit` or `quit` to stop.

### Option B — API server + frontend (`server.py`)

Start the Flask API:

```bash
python server.py
```

By default it runs on **http://localhost:8000**.

Then, either:

- **Development mode** — run the React dev server in a second terminal:
  ```bash
  cd frontend
  npm start
  ```
  The app opens at `http://localhost:3000` and talks to the API at `http://localhost:8000`.

- **Production mode** — build the frontend once, and let Flask serve it directly:
  ```bash
  cd frontend
  npm run build
  cd ..
  python server.py
  ```
  Then open **http://localhost:8000** — the built React app is served at `/`, with the API available on the same origin.

---

## API reference

### `POST /api/chat`

Send a customer message through the full triage → guardrail → specialist pipeline.

**Request**
```json
{ "message": "I want a refund for ORD-002, it arrived damaged" }
```

**Response**
```json
{ "reply": "Refund initiated for ORD-002. Reason: arrived damaged", "last_agent": "Refund Agent" }
```

If the guardrail rejects the message (not support-related), or if something goes wrong, you'll get an error instead:
```json
{ "error": "..." }
```

### `GET /api/status`

Returns a simple health check plus the list of specialist agents currently configured.

**Response**
```json
{ "status": "ok", "agents": ["Order Agent", "Refund Agent", "FAQ Agent"] }
```

---

## Example conversations

| You ask | Routed to | Why |
|---|---|---|
| "Where is my order ORD-003?" | Order Agent | order status / tracking |
| "I'd like to return ORD-001, it's the wrong item" | Refund Agent | refund / return request |
| "What are your business hours?" | FAQ Agent | general company question, answered via live web search |
| "Tell me a joke" | rejected by guardrail | not a support question |

---

## Customizing

- **Add or edit orders** — update the `ORDERS_DB` dict in `tools.py`.
- **Change routing rules** — edit the `triage_agent` instructions in `agents_setup.py`.
- **Swap the model** — change the `model` string in `config.py` (any model available on OpenRouter).
- **Change the guardrail's strictness** — edit the `Support Checker` instructions in `guardrails.py`.

---

## Troubleshooting

- **`ModuleNotFoundError: No module named 'tavily'`** — run `pip install tavily-python`.
- **401 / auth errors from the model** — check `OPENROUTER_API_KEY` in `.env` is set and valid.
- **FAQ Agent returns "No search results found."** — check `TAVILY_API_KEY` is set and valid.
- **Frontend shows `{"status":"no-frontend", ...}`** — you're hitting `server.py` without a production build; either run `npm run build` inside `frontend/`, or use the frontend dev server (`npm start`) instead.