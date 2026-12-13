import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Toast } from '../components/common';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { AI_SUGGESTED_PROMPTS } from '../data/mockData';
import { buildSimulatedReply } from '../services/assistantService';
import AIAssistant from './AIAssistant';

function renderAssistant(props = {}) {
  return render(
    <MemoryRouter initialEntries={['/ai-assistant']}>
      <AuthProvider simulatedDelayMs={0}>
        <ToastProvider>
          <AIAssistant typingDelayMs={40} wordDelayMs={4} {...props} />
          <Toast />
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Phase 8 AIAssistant page', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('gives prepared code-block answers for all 6 suggested prompts and an honest demo-mode fallback', async () => {
    for (const prompt of AI_SUGGESTED_PROMPTS) {
      const answer = buildSimulatedReply(prompt);
      expect(answer).toContain('```');
      expect(answer.toLowerCase()).not.toContain('demo mode:');
    }

    const fallback = buildSimulatedReply('What is the weather in Tokyo?');
    expect(fallback).toContain('Demo mode:');

    renderAssistant({ typingDelayMs: 70, wordDelayMs: 4 });
    await screen.findByText('Explain my repository architecture.');

    fireEvent.click(screen.getByRole('button', { name: 'Explain my repository architecture.' }));

    expect(screen.getByText(/DevFlow AI is thinking/i)).toBeInTheDocument();

    const messagesBox = screen.getByLabelText('Chat messages');
    await waitFor(
      () => {
        expect(messagesBox).toHaveTextContent(/separates UI pages/i);
        expect(messagesBox.querySelector('pre code')).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    const textarea = screen.getByLabelText(/Message DevFlow AI Assistant/i);
    fireEvent.change(textarea, { target: { value: 'Tell me about Mars orbit' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });

    await waitFor(
      () => {
        expect(screen.getByText(/Demo mode:/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it('starts empty on New Chat, persists old/new chats after refresh, and deletes chats cleanly', async () => {
    renderAssistant();
    const initialList = await screen.findByRole('list', { name: 'Conversation history' });

    expect(initialList).toHaveTextContent('Auth SQLi & Token Review');
    expect(initialList).toHaveTextContent('Billing Service Performance');

    fireEvent.click(screen.getByRole('button', { name: /New Chat/i }));
    expect(screen.getByText('Start a conversation')).toBeInTheDocument();

    const textarea = screen.getByLabelText(/Message DevFlow AI Assistant/i);
    fireEvent.change(textarea, { target: { value: 'Find potential bugs in my code.' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });

    await waitFor(
      () => {
        expect(screen.getByText(/missing null guard on decoded JWT payloads/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    // Simulate page refresh by unmounting and remounting
    cleanup();
    renderAssistant();
    const sidebarList = await screen.findByRole('list', { name: 'Conversation history' });
    expect(sidebarList).toHaveTextContent('Find potential bugs in my code.');
    expect(sidebarList).toHaveTextContent('Auth SQLi & Token Review');

    fireEvent.click(screen.getByRole('button', { name: 'Delete Billing Service Performance' }));
    expect(screen.getByRole('list', { name: 'Conversation history' })).not.toHaveTextContent(
      'Billing Service Performance'
    );
  });

  it('captures conversationId on send so switching chats mid-reply never leaks text into another chat', async () => {
    renderAssistant({ typingDelayMs: 60, wordDelayMs: 4 });
    const historyList = await screen.findByRole('list', { name: 'Conversation history' });

    fireEvent.click(screen.getByRole('button', { name: 'Generate unit tests for my code.' }));
    expect(await screen.findByText(/DevFlow AI is thinking/i)).toBeInTheDocument();

    // Immediately switch to the second conversation mid-reply
    fireEvent.click(within(historyList).getByRole('button', { name: /^Billing Service Performance/i }));

    // Wait until the background reply on the first conversation completes cleanly
    await waitFor(
      () => {
        expect(within(historyList).queryByText('Replying...')).not.toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    const secondChatFeed = screen.getByLabelText('Chat messages');
    expect(secondChatFeed).not.toHaveTextContent('Generate unit tests for my code.');
    expect(secondChatFeed).not.toHaveTextContent('authenticateRequest');

    // Switching back to the first conversation shows the reply landed there
    fireEvent.click(within(historyList).getByRole('button', { name: /^Auth SQLi & Token Review/i }));
    const firstChatFeed = screen.getByLabelText('Chat messages');
    expect(firstChatFeed).toHaveTextContent('Generate unit tests for my code.');
    expect(firstChatFeed).toHaveTextContent('authenticateRequest');
  });

  it('handles Enter vs Shift+Enter, blocks empty send, stops mid-stream, and copies responses', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    renderAssistant({ typingDelayMs: 30, wordDelayMs: 35 });
    await screen.findByRole('list', { name: 'Conversation history' });

    const sendBtn = screen.getByRole('button', { name: /^Send$/i });
    expect(sendBtn).toBeDisabled();

    const textarea = screen.getByLabelText(/Message DevFlow AI Assistant/i);
    fireEvent.change(textarea, { target: { value: '   ' } });
    expect(sendBtn).toBeDisabled();

    // Shift+Enter should keep text in the textarea without sending
    fireEvent.change(textarea, { target: { value: 'Explain the authentication logic.' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true });
    expect(textarea).toHaveValue('Explain the authentication logic.');

    // Enter sends
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });
    const stopBtn = await screen.findByRole('button', { name: /^Stop$/i });
    expect(stopBtn).toBeInTheDocument();

    // Wait for streaming to emit initial text, then click Stop
    await waitFor(() => {
      expect(screen.getByText(/Streaming simulated response/i)).toBeInTheDocument();
    });
    await act(async () => {
      fireEvent.click(stopBtn);
    });

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /^Stop$/i })).not.toBeInTheDocument();
    });

    const copyButtons = screen.getAllByRole('button', { name: 'Copy response' });
    fireEvent.click(copyButtons[0]);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Copied response')).toBeInTheDocument();
    });
  });
});
