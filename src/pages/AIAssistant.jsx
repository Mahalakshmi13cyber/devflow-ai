import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Copy,
  MessageSquarePlus,
  PanelLeft,
  Send,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  MarkdownMessage,
  SkeletonList,
} from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../hooks/useAsync';
import { useDismissible } from '../hooks/useDismissible';
import {
  createEmptyConversation,
  getAssistantData,
  saveAssistantConversations,
  streamAssistantReply,
} from '../services';

/**
 * AI Developer Assistant page (Phase 8):
 * - Conversation history sidebar (mobile slide-over drawer) with New Chat and Delete Chat
 * - Simulated word-by-word replies, typing indicator, and Stop button
 * - Isolated per-conversation AbortControllers so switching chats mid-reply never leaks output
 * - All 6 suggested prompts with code blocks plus honest Demo mode reply for other prompts
 */
export default function AIAssistant({ typingDelayMs = 150, wordDelayMs = 18 }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading, error, execute } = useAsync(() => getAssistantData(), []);

  const [conversations, setConversations] = useState([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [streamingByConv, setStreamingByConv] = useState({});
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const conversationsRef = useRef([]);
  const streamControllersRef = useRef({});
  const drawerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const composerId = useId();

  useEffect(() => {
    document.title = 'AI Developer Assistant — DevFlow AI';
  }, []);

  useEffect(() => {
    if (data && !hasLoaded) {
      const initialList = data.conversations || [];
      conversationsRef.current = initialList;
      setConversations(initialList);
      setActiveConversationId(initialList[0]?.id || null);
      setHasLoaded(true);
    }
  }, [data, hasLoaded]);

  useEffect(() => {
    conversationsRef.current = conversations;
    if (hasLoaded) {
      saveAssistantConversations(conversations);
    }
  }, [conversations, hasLoaded]);

  // Abort any in-flight simulated streams and timers when leaving the page
  useEffect(() => {
    return () => {
      Object.values(streamControllersRef.current).forEach((controller) => {
        controller.abort();
      });
      streamControllersRef.current = {};
    };
  }, []);

  useDismissible({
    isOpen: mobileDrawerOpen,
    onClose: () => setMobileDrawerOpen(false),
    ref: drawerRef,
  });

  const activeConversation = useMemo(
    () => conversations.find((conv) => conv.id === activeConversationId) || null,
    [conversations, activeConversationId]
  );

  const activeStreamStatus = activeConversationId
    ? streamingByConv[activeConversationId] || null
    : null;

  useEffect(() => {
    if (typeof messagesEndRef.current?.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activeConversation?.messages?.length, activeStreamStatus]);

  function handleSelectConversation(convId) {
    setActiveConversationId(convId);
    setMobileDrawerOpen(false);
  }

  function handleNewChat() {
    const newThread = createEmptyConversation('New Chat');
    setConversations((prev) => [newThread, ...prev]);
    setActiveConversationId(newThread.id);
    setMobileDrawerOpen(false);
    inputRef.current?.focus();
  }

  function handleDeleteConversation(convId) {
    if (streamControllersRef.current[convId]) {
      streamControllersRef.current[convId].abort();
      delete streamControllersRef.current[convId];
    }

    setStreamingByConv((prev) => {
      if (!prev[convId]) return prev;
      const next = { ...prev };
      delete next[convId];
      return next;
    });

    const remaining = conversationsRef.current.filter((conv) => conv.id !== convId);
    setConversations(remaining);

    if (activeConversationId === convId) {
      setActiveConversationId(remaining[0]?.id || null);
    }

    showToast({
      title: 'Conversation deleted',
      message: 'Removed thread from workspace history.',
      variant: 'info',
    });
  }

  function handleStopReply(targetConvId = activeConversationId) {
    if (!targetConvId) return;
    const controller = streamControllersRef.current[targetConvId];
    if (controller) {
      controller.abort();
      delete streamControllersRef.current[targetConvId];
    }
    setStreamingByConv((prev) => {
      if (!prev[targetConvId]) return prev;
      const next = { ...prev };
      delete next[targetConvId];
      return next;
    });
  }

  async function handleCopyMessage(text) {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      showToast({
        title: 'Copied response',
        message: 'Assistant reply copied to clipboard.',
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Copy unavailable',
        message: 'Clipboard access was blocked by the browser.',
        variant: 'error',
      });
    }
  }

  async function handleSendPrompt(rawPrompt) {
    const cleanPrompt = String(rawPrompt ?? inputValue).trim();
    if (!cleanPrompt) return;

    let targetConversationId = activeConversationId;
    const hasTarget =
      targetConversationId &&
      conversationsRef.current.some((conv) => conv.id === targetConversationId);

    const shortTitle = cleanPrompt.slice(0, 36) + (cleanPrompt.length > 36 ? '...' : '');
    const userMsg = {
      id: `msg-${Date.now()}-u-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      text: cleanPrompt,
      timestamp: 'Just now',
    };

    if (!hasTarget) {
      const created = createEmptyConversation(shortTitle);
      created.messages = [userMsg];
      targetConversationId = created.id;
      setConversations((prev) => [created, ...prev]);
      setActiveConversationId(targetConversationId);
    } else {
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== targetConversationId) return conv;
          const nextTitle =
            conv.messages.length === 0 && conv.title === 'New Chat' ? shortTitle : conv.title;
          return {
            ...conv,
            title: nextTitle,
            updatedAt: 'Just now',
            messages: [...conv.messages, userMsg],
          };
        })
      );
    }

    if (rawPrompt === undefined) {
      setInputValue('');
    } else if (inputValue.trim() === cleanPrompt) {
      setInputValue('');
    }

    // Cancel any existing reply running on this same conversation
    if (streamControllersRef.current[targetConversationId]) {
      streamControllersRef.current[targetConversationId].abort();
    }

    const controller = new AbortController();
    streamControllersRef.current[targetConversationId] = controller;
    const aiMsgId = `msg-${Date.now()}-a-${Math.random().toString(36).slice(2, 6)}`;

    try {
      await streamAssistantReply(cleanPrompt, {
        signal: controller.signal,
        typingDelayMs,
        wordDelayMs,
        onThinking: () => {
          setStreamingByConv((prev) => ({
            ...prev,
            [targetConversationId]: 'thinking',
          }));
        },
        onChunk: (partialText) => {
          setStreamingByConv((prev) => ({
            ...prev,
            [targetConversationId]: 'streaming',
          }));

          setConversations((prev) =>
            prev.map((conv) => {
              if (conv.id !== targetConversationId) return conv;
              const hasAiMsg = conv.messages.some((m) => m.id === aiMsgId);
              const nextMessages = hasAiMsg
                ? conv.messages.map((m) =>
                    m.id === aiMsgId ? { ...m, text: partialText } : m
                  )
                : [
                    ...conv.messages,
                    {
                      id: aiMsgId,
                      role: 'assistant',
                      text: partialText,
                      timestamp: 'Just now',
                    },
                  ];
              return {
                ...conv,
                updatedAt: 'Just now',
                messages: nextMessages,
              };
            })
          );
        },
      });
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showToast({
          title: 'Simulated reply interrupted',
          message: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
      }
    } finally {
      if (streamControllersRef.current[targetConversationId] === controller) {
        delete streamControllersRef.current[targetConversationId];
      }
      setStreamingByConv((prev) => {
        if (!prev[targetConversationId]) return prev;
        const next = { ...prev };
        delete next[targetConversationId];
        return next;
      });
    }
  }

  function handleComposerKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendPrompt();
    }
  }

  if (error && !loading) {
    return (
      <EmptyState
        variant="error"
        title="Unable to load AI Developer Assistant"
        description={error}
        action={
          <Button variant="primary" onClick={() => execute()}>
            Retry
          </Button>
        }
      />
    );
  }

  const userInitials = user?.initials || 'DV';
  const suggestedPrompts = hasLoaded ? data?.suggestedPrompts || [] : [];

  function renderHistoryList() {
    return (
      <div className="flex flex-col gap-3 h-full">
        <Button variant="primary" onClick={handleNewChat} className="w-full">
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          <span>New Chat</span>
        </Button>

        <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--df-text-muted)] px-1">
          Recent Conversations
        </div>

        {loading && !hasLoaded ? (
          <SkeletonList rows={3} />
        ) : conversations.length === 0 ? (
          <p className="text-xs text-[var(--df-text-muted)] px-1 py-2">
            No saved chats yet. Start a New Chat to ask a question.
          </p>
        ) : (
          <ul aria-label="Conversation history" className="flex flex-col gap-1.5 overflow-y-auto">
            {conversations.map((conv) => {
              const isActive = conv.id === activeConversationId;
              const isBusy = Boolean(streamingByConv[conv.id]);
              return (
                <li
                  key={conv.id}
                  className={[
                    'group flex items-center gap-1 rounded-md border transition-colors',
                    isActive
                      ? 'bg-surface/65 border-accent/40 text-text'
                      : 'bg-transparent border-transparent hover:bg-surface/35 text-[var(--df-text)]',
                  ].join(' ')}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectConversation(conv.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className="flex-1 min-w-0 text-left px-3 py-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent rounded-md"
                  >
                    <div className="text-xs sm:text-sm font-semibold truncate">{conv.title}</div>
                    <div className="text-[11px] text-[var(--df-text-muted)] truncate">
                      {isBusy ? 'Replying...' : conv.updatedAt}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteConversation(conv.id)}
                    aria-label={`Delete ${conv.title}`}
                    title="Delete chat"
                    className="mr-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--df-text-muted)] hover:text-accent hover:bg-surface/60 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 min-w-0">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--df-text)]">
              AI Developer Assistant
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface/65 border border-accent/25 px-2.5 py-0.5 text-[11px] font-semibold text-text">
              <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Demo data</span>
            </span>
          </div>
          <p className="text-sm text-[var(--df-text-muted)]">
            Simulated developer assistant with prepared codebase walkthroughs (no live LLM calls).
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={() => setMobileDrawerOpen(true)}
          className="lg:hidden self-start"
          aria-expanded={mobileDrawerOpen}
        >
          <PanelLeft className="h-4 w-4" aria-hidden="true" />
          <span>Conversations ({conversations.length})</span>
        </Button>
      </section>

      {/* Mobile Conversation Drawer */}
      {mobileDrawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-text/40 backdrop-blur-[2px]">
          <aside
            ref={drawerRef}
            aria-label="Conversation history drawer"
            className="w-72 max-w-[85vw] bg-[var(--df-bg)] border-r border-[var(--df-border)] p-4 flex flex-col gap-3 shadow-elevated h-full"
          >
            <div className="flex items-center justify-between border-b border-[var(--df-border-subtle)] pb-2">
              <span className="text-sm font-bold text-[var(--df-text)]">Conversations</span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close conversations drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--df-border)] bg-[var(--df-card)] text-[var(--df-text)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {renderHistoryList()}
          </aside>
        </div>
      ) : null}

      {/* Main Chat Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Conversation history sidebar"
          className="hidden lg:flex lg:col-span-3 flex-col rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] shadow-soft p-4 min-h-[600px]"
        >
          {renderHistoryList()}
        </aside>

        {/* Chat Thread & Composer */}
        <div className="lg:col-span-9 min-w-0 flex flex-col">
          <Card
            title={activeConversation?.title || 'New Chat'}
            subtitle="Choose a suggested prompt or ask a question (Enter to send, Shift+Enter for new line)"
            className="flex-1 flex flex-col min-h-[600px]"
          >
            <div className="flex flex-col flex-1 justify-between gap-4 min-h-[480px]">
              {/* Message Feed */}
              <div
                aria-label="Chat messages"
                className="flex-1 flex flex-col gap-4 overflow-y-auto max-h-[440px] pr-1"
              >
                {loading && !hasLoaded ? (
                  <SkeletonList rows={4} />
                ) : !activeConversation || activeConversation.messages.length === 0 ? (
                  <EmptyState
                    icon={Bot}
                    title="Start a conversation"
                    description="Pick one of the six suggested prompts below or type your own question to test the simulated assistant."
                  />
                ) : (
                  activeConversation.messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return isUser ? (
                      <div key={msg.id} className="flex items-start gap-3 justify-end">
                        <div className="rounded-lg bg-surface/65 border border-[var(--df-border)] px-4 py-3 max-w-2xl text-sm text-text">
                          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                          <div className="mt-1 text-[10px] text-text/70 text-right">
                            {msg.timestamp}
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/80 border border-accent/30 text-xs font-bold text-text shrink-0"
                        >
                          {userInitials}
                        </span>
                      </div>
                    ) : (
                      <div key={msg.id} className="flex items-start gap-3 max-w-3xl">
                        <span
                          aria-label="AI Assistant avatar"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-text border border-accent/25 shrink-0"
                        >
                          <Bot className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="flex-1 min-w-0 rounded-lg bg-[var(--df-bg)] border border-[var(--df-border)] p-4 flex flex-col gap-2">
                          <MarkdownMessage content={msg.text} />
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--df-border-subtle)]">
                            <span className="text-[11px] text-[var(--df-text-muted)]">
                              {msg.timestamp} · Simulated reply
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCopyMessage(msg.text)}
                              aria-label="Copy response"
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copy</span>
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {activeStreamStatus ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-2 text-xs font-medium text-[var(--df-text-muted)] px-1"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-accent animate-pulse" aria-hidden="true" />
                    <span>
                      {activeStreamStatus === 'thinking'
                        ? 'DevFlow AI is thinking...'
                        : 'Streaming simulated response...'}
                    </span>
                  </div>
                ) : null}

                <div ref={messagesEndRef} />
              </div>

              {/* Suggested Prompts & Message Composer */}
              <div className="border-t border-[var(--df-border)] pt-4 flex flex-col gap-3">
                <div className="flex flex-wrap gap-2" aria-label="Suggested questions">
                  {suggestedPrompts.map((promptText) => (
                    <button
                      key={promptText}
                      type="button"
                      disabled={!hasLoaded}
                      onClick={() => handleSendPrompt(promptText)}
                      className="rounded-full bg-[var(--df-bg)] hover:bg-surface/65 border border-[var(--df-border)] px-3 py-1.5 text-xs font-medium text-[var(--df-text)] cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {promptText}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendPrompt();
                  }}
                  className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2"
                >
                  <div className="flex-1 flex flex-col gap-1">
                    <label htmlFor={composerId} className="sr-only">
                      Message DevFlow AI Assistant
                    </label>
                    <textarea
                      ref={inputRef}
                      id={composerId}
                      rows={2}
                      disabled={!hasLoaded}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={handleComposerKeyDown}
                      placeholder="Ask DevFlow AI about your architecture, bugs, auth logic, optimization, tests, or dependencies..."
                      className="w-full rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-3 py-2 text-sm text-[var(--df-text)] placeholder:text-[var(--df-text-muted)] resize-none disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-accent"
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {activeStreamStatus ? (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => handleStopReply(activeConversationId)}
                      >
                        <Square className="h-4 w-4 text-accent" aria-hidden="true" />
                        <span>Stop</span>
                      </Button>
                    ) : null}
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={!inputValue.trim()}
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send</span>
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
