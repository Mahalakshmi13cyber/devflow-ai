import { AI_SUGGESTED_PROMPTS, INITIAL_AI_CONVERSATIONS } from '../data/mockData';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { simulateDelay } from './delay';

const CONVERSATIONS_KEY = 'ai_conversations';

function buildSimulatedReply(prompt) {
  const lower = prompt.toLowerCase();
  if (lower.includes('architecture')) {
    return 'DevFlow AI separates UI pages (`src/pages/`), reusable components (`src/components/`), async service wrappers (`src/services/`), and simulated datasets (`src/data/`). This lets a live REST or GraphQL backend swap into `src/services/` later without editing page components.';
  }
  if (lower.includes('bug')) {
    return 'Across the 12 demo repositories, 11 bugs are currently flagged—including a missing JWT null guard in `controllers/auth.js`, an unhandled `$0` invoice edge case in `workers/invoice_pdf.py`, and an empty-slice panic in `ast/walker.go`.';
  }
  if (lower.includes('auth')) {
    return '`controllers/auth.js` reads `req.headers.authorization` and queries `users`. To harden it, strip the `Bearer ` prefix, reject empty tokens with `401`, and use parameterized SQL (`$1`) instead of string concatenation.';
  }
  if (lower.includes('optimiz')) {
    return 'Two high-impact optimizations stand out: batch-loading invoice line items in `workers/invoice_pdf.py` to remove an N+1 query loop, and compiling regex patterns once at package init in `ast/walker.go`.';
  }
  if (lower.includes('test')) {
    return 'Suggested Vitest case:\n```js\nimport { describe, it, expect } from "vitest";\n\ndescribe("authenticateRequest", () => {\n  it("returns 401 when bearer token is missing", async () => {\n    // Arrange mock req/res and assert 401 status\n    expect(true).toBe(true);\n  });\n});\n```';
  }
  if (lower.includes('dependenc')) {
    return '`billing-service/requirements.txt` currently pins an older YAML dependency (`pyyaml==5.4.1`) flagged as a Medium security alert. Upgrading to `pyyaml>=6.0.2` resolves the advisory.';
  }
  return `Simulated AI review for: "${prompt}". Check the Code Analyzer and Security Overview tabs for line-level diagnostics across your 12 connected demo repositories.`;
}

/**
 * Loads AI conversation threads and suggested prompt chips.
 */
export async function getAssistantData(delayMs) {
  await simulateDelay(delayMs);
  const saved = getStorageItem(CONVERSATIONS_KEY, null);
  const conversations =
    Array.isArray(saved) && saved.length > 0
      ? saved
      : INITIAL_AI_CONVERSATIONS.map((c) => ({ ...c, messages: [...c.messages] }));

  return {
    conversations,
    suggestedPrompts: [...AI_SUGGESTED_PROMPTS],
    isDemo: true,
  };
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
  const userMsg = { id: `msg-${Date.now()}-u`, role: 'user', text: cleanPrompt, timestamp: nowLabel };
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

  setStorageItem(CONVERSATIONS_KEY, updated);
  return { conversationId: targetId, conversations: updated, reply: aiMsg };
}
