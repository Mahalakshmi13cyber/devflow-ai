import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Toast } from '../components/common';
import { ToastProvider } from '../context/ToastContext';
import { DOCUMENTATION_TYPES, REPOSITORIES } from '../data/mockData';
import { buildDocFilename, generateDocumentation } from '../services';
import DocumentationStudio from './DocumentationStudio';

function renderStudio(props = {}) {
  return render(
    <MemoryRouter initialEntries={['/documentation']}>
      <ToastProvider>
        <DocumentationStudio generateDelayMs={30} {...props} />
        <Toast />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('Phase 9 DocumentationStudio page', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('generates styled templates for all 6 documentation types and any repository', async () => {
    const sampleRepo = REPOSITORIES[1]; // billing-service (Python)
    for (const docType of DOCUMENTATION_TYPES) {
      const res = await generateDocumentation({ repoId: sampleRepo.id, docType }, 0);
      expect(res.markdown).toContain(sampleRepo.name);
      expect(res.markdown).toContain('```');
      expect(res.markdown).toContain('|');
    }

    renderStudio();
    await screen.findByLabelText(/Markdown Editor/i);

    fireEvent.change(screen.getByLabelText(/^Repository$/i), {
      target: { value: 'billing-service' },
    });
    fireEvent.change(screen.getByLabelText(/Documentation Type/i), {
      target: { value: 'API Documentation' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Generate Documentation/i }));
    expect(screen.getByRole('button', { name: /Generating/i })).toBeDisabled();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Generate Documentation/i })).toBeEnabled();
    });

    const preview = screen.getByRole('article', { name: 'Markdown live preview' });
    expect(preview).toHaveTextContent('billing-service — API Documentation');
    expect(preview.querySelector('table')).toBeInTheDocument();
    expect(preview.querySelector('pre code')).toBeInTheDocument();
  });

  it('updates preview live and blocks raw HTML/script execution', async () => {
    renderStudio();
    const editor = await screen.findByLabelText(/Markdown Editor/i);
    const preview = screen.getByRole('article', { name: 'Markdown live preview' });

    fireEvent.change(editor, {
      target: {
        value:
          '# Custom Notes\n\n| Key | Val |\n| :--- | :--- |\n| A | 1 |\n\n<script>alert(1)</script><img src=x onerror=alert(1)>',
      },
    });

    expect(preview).toHaveTextContent('Custom Notes');
    expect(preview.querySelector('table')).toBeInTheDocument();
    expect(preview.querySelector('script')).toBeNull();
    expect(preview.querySelector('img')).toBeNull();
  });

  it('asks before Generate overwrites unsaved edits, copies, downloads named .md, and persists saves across refresh', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const anchorClickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderStudio();
    const editor = await screen.findByLabelText(/Markdown Editor/i);

    fireEvent.change(screen.getByLabelText(/^Repository$/i), {
      target: { value: 'billing-service' },
    });
    fireEvent.change(screen.getByLabelText(/Documentation Type/i), {
      target: { value: 'API Documentation' },
    });

    const customMarkdown = '# Saved Billing API\n\nCustom persisted documentation.';
    fireEvent.change(editor, { target: { value: customMarkdown } });
    expect(screen.getByText('Unsaved edits')).toBeInTheDocument();

    // Generate should ask before overwriting unsaved edits
    fireEvent.click(screen.getByRole('button', { name: /Generate Documentation/i }));
    const confirmModal = screen.getByRole('dialog');
    expect(confirmModal).toHaveTextContent('Overwrite unsaved edits?');
    fireEvent.click(within(confirmModal).getByRole('button', { name: 'Cancel' }));
    expect(editor).toHaveValue(customMarkdown);

    // Copy & Download
    fireEvent.click(screen.getByRole('button', { name: /Copy Content/i }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(customMarkdown);
    });

    fireEvent.click(screen.getByRole('button', { name: /Download \.md/i }));
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);
    expect(buildDocFilename('billing-service', 'API Documentation')).toBe(
      'billing-service-api-documentation.md'
    );
    expect(
      screen.getAllByText('Downloaded billing-service-api-documentation.md').length
    ).toBeGreaterThanOrEqual(1);

    // Save and verify persistence across simulated reload
    fireEvent.click(screen.getByRole('button', { name: /Save Documentation/i }));
    await screen.findByText('Documentation saved');

    anchorClickSpy.mockRestore();

    cleanup();
    renderStudio();
    await screen.findByLabelText(/Markdown Editor/i);

    fireEvent.change(screen.getByLabelText(/^Repository$/i), {
      target: { value: 'billing-service' },
    });
    fireEvent.change(screen.getByLabelText(/Documentation Type/i), {
      target: { value: 'API Documentation' },
    });

    expect(screen.getByLabelText(/Markdown Editor/i)).toHaveValue(customMarkdown);
  });
});
