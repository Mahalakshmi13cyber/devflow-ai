import { AI_SUGGESTED_PROMPTS, INITIAL_AI_CONVERSATIONS } from '../data/mockData';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { simulateDelay } from './delay';

const CONVERSATIONS_KEY = 'ai_conversations';

const PREPARED_REPLIES = [
  {
    match: (lower) => lower.includes('architecture'),
    reply: `DevFlow AI separates UI pages (\`src/pages/\`), shared primitives (\`src/components/\`), async service wrappers (\`src/services/\`), and simulated datasets (\`src/data/\`) so a live API can replace mock calls without changing React components.

\`\`\`
src/
├── pages/        # Route screens (Dashboard, Repositories, Analyzer, Security, Assistant)
├── components/   # Reusable layout shell, charts, and common UI primitives
├── services/     # Async domain APIs + LocalStorage persistence
└── data/         # Seeded demo repositories, issues, alerts, and templates
\`\`\``,
  },
  {
    match: (lower) => lower.includes('bug'),
    reply: `Across the 12 demo repositories, 11 bugs are flagged—including a missing null guard on decoded JWT payloads in \`controllers/auth.js\` and an empty-slice panic in \`ast/walker.go\`.

\`\`\`js
// Guard decoded JWT payload before reading nested fields
export function readUserId(token, jwt) {
  const payload = jwt.decode(token);
  if (!payload || !payload.userId) {
    return null;
  }
  return payload.userId;
}
\`\`\``,
  },
  {
    match: (lower) => lower.includes('auth'),
    reply: `\`controllers/auth.js\` reads the \`Authorization\` header and validates the user session. Strip the \`Bearer \` prefix first, reject empty tokens with \`401\`, and pass parameters cleanly instead of building raw SQL strings.

\`\`\`js
const rawHeader = req.headers.authorization || '';
const token = rawHeader.replace(/^Bearer\\s+/i, '').trim();
if (!token) {
  return res.status(401).json({ error: 'Missing bearer token' });
}
const { rows } = await db.query(
  'SELECT id, email, role FROM users WHERE token = $1 LIMIT 1',
  [token]
);
\`\`\``,
  },
  {
    match: (lower) => lower.includes('optimiz'),
    reply: `Two high-impact optimizations stand out: batch-loading invoice line items in \`workers/invoice_pdf.py\` to eliminate N+1 database round-trips, and compiling regexes once at module load in \`ast/walker.go\`.

\`\`\`python
# Prefetch all invoice line items in one query instead of querying per customer
line_items_by_invoice = fetch_items_grouped(
    "SELECT invoice_id, amount_cents FROM line_items WHERE invoice_id = ANY(%s)",
    [invoice_ids],
)
\`\`\``,
  },
  {
    match: (lower) => lower.includes('test'),
    reply: `Here is a focused Vitest suite covering missing bearer headers and valid session responses for \`authenticateRequest\`:

\`\`\`js
import { describe, expect, it, vi } from 'vitest';
import { authenticateRequest } from './auth';

describe('authenticateRequest', () => {
  it('returns 401 when the Authorization header is missing', async () => {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    await authenticateRequest({ headers: {} }, res, { query: vi.fn() });
    expect(res.status).toHaveBeenCalledWith(401);
  });
});
\`\`\``,
  },
  {
    match: (lower) => lower.includes('dependenc'),
    reply: `The frontend workspace runs React 19, Vite 8, Tailwind CSS 4, React Router 7, Recharts 3, and \`react-markdown\` + \`remark-gfm\`. Meanwhile \`billing-service/requirements.txt\` flags an outdated \`pyyaml==5.4.1\` pin that should be bumped:

\`\`\`txt
# billing-service/requirements.txt
stripe>=8.0.0
pyyaml>=6.0.2  # Resolves CVE advisory in older YAML loaders
\`\`\``,
  },
];

/**
 * Generates an honest simulated response for the 6 suggested prompts or an explicit demo-mode reply.
 */
export function buildSimulatedReply(prompt) {
  const clean = String(prompt || '').trim();
  const lower = clean.toLowerCase();

  for (const entry of PREPARED_REPLIES) {
    if (entry.match(lower)) {
      return entry.reply;
    }
  }

  return `**Demo mode:** This workspace simulates AI responses locally with no live LLM or repository indexing backend, so I don't have a real answer for "${clean}".\n\nTry one of the six suggested prompts below (architecture, bugs, authentication logic, optimization, unit tests, or dependencies) to inspect prepared code examples.`;
}

function cloneInitialConversations() {
  return INITIAL_AI_CONVERSATIONS.map((c) => ({
    ...c,
    messages: c.messages.map((m) => ({ ...m })),
  }));
}

/**
 * Loads persisted AI conversation threads and suggested prompt chips.
 */
export async function getAssistantData(delayMs, signal) {
  await simulateDelay(delayMs, signal);
  const saved = getStorageItem(CONVERSATIONS_KEY, null);
  const conversations = Array.isArray(saved) ? saved : cloneInitialConversations();

  return {
    conversations,
    suggestedPrompts: [...AI_SUGGESTED_PROMPTS],
    isDemo: true,
  };
}

/**
 * Persists conversation history in LocalStorage under devflow:v1:ai_conversations.
 */
export function saveAssistantConversations(conversations) {
  const safe = Array.isArray(conversations) ? conversations : [];
  setStorageItem(CONVERSATIONS_KEY, safe);
  return safe;
}

/**
 * Creates a clean empty conversation record.
 */
export function createEmptyConversation(title = 'New Chat') {
  return {
    id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    updatedAt: 'Just now',
    messages: [],
  };
}

/**
 * Removes a conversation by id and persists the remaining threads.
 */
export async function deleteAssistantConversation(conversationId, currentList, delayMs = 0) {
  await simulateDelay(delayMs);
  const base = Array.isArray(currentList) ? currentList : (await getAssistantData(0)).conversations;
  const updated = base.filter((conv) => conv.id !== conversationId);
  saveAssistantConversations(updated);
  return updated;
}

/**
 * Streams a simulated word-by-word reply for a prompt, respecting AbortSignal cancellation.
 */
export async function streamAssistantReply(
  prompt,
  { signal, typingDelayMs = 150, wordDelayMs = 18, onThinking, onChunk } = {}
) {
  const cleanPrompt = String(prompt || '').trim();
  if (!cleanPrompt) {
    throw new Error('Please enter a message before sending.');
  }

  onThinking?.();
  await simulateDelay(typingDelayMs, signal);

  const fullText = buildSimulatedReply(cleanPrompt);
  const tokens = fullText.split(/(\s+)/);
  const tokensPerStep = 6; // 3 words + whitespace per step
  let accumulated = '';

  for (let i = 0; i < tokens.length; i += tokensPerStep) {
    if (signal?.aborted) {
      const abortErr = new Error('Simulated stream aborted');
      abortErr.name = 'AbortError';
      throw abortErr;
    }

    accumulated += tokens.slice(i, i + tokensPerStep).join('');
    onChunk?.(accumulated);

    if (wordDelayMs > 0 && i + tokensPerStep < tokens.length) {
      await simulateDelay(wordDelayMs, signal);
    }
  }

  return fullText;
}

/**
 * Appends a user message and simulated AI assistant response, persisting in LocalStorage.
 */
export async function sendAssistantMessage({ conversationId, prompt }, delayMs = 280) {
  await simulateDelay(delayMs);
  const cleanPrompt = (prompt || '').trim();
  if (!cleanPrompt) {
    throw new Error('Please enter a message before sending.');
  }

  const { conversations } = await getAssistantData(0);
  const nowLabel = 'Just now';
  const userMsg = {
    id: `msg-${Date.now()}-u`,
    role: 'user',
    text: cleanPrompt,
    timestamp: nowLabel,
  };
  const aiMsg = {
    id: `msg-${Date.now()}-a`,
    role: 'assistant',
    text: buildSimulatedReply(cleanPrompt),
    timestamp: nowLabel,
  };

  let targetId = conversationId;
  let updated;
  if (targetId && conversations.some((c) => c.id === targetId)) {
    updated = conversations.map((c) =>
      c.id === targetId
        ? { ...c, updatedAt: nowLabel, messages: [...c.messages, userMsg, aiMsg] }
        : c
    );
  } else {
    targetId = `conv-${Date.now()}`;
    const newThread = {
      id: targetId,
      title: cleanPrompt.slice(0, 36) + (cleanPrompt.length > 36 ? '...' : ''),
      updatedAt: nowLabel,
      messages: [userMsg, aiMsg],
    };
    updated = [newThread, ...conversations];
  }

  saveAssistantConversations(updated);
  return { conversationId: targetId, conversations: updated, reply: aiMsg };
}
