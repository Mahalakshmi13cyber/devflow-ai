import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Download,
  Eye,
  FileCode2,
  Save,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  Button,
  EmptyState,
  MarkdownMessage,
  Modal,
  Skeleton,
} from '../components/common';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../hooks/useAsync';
import {
  buildDocFilename,
  buildDocumentationTemplate,
  generateDocumentation,
  getDocumentationKey,
  getDocumentationWorkspace,
  saveDocumentation,
} from '../services';

/**
 * Documentation Studio page (Phase 9):
 * - Repository and 6 documentation type selectors
 * - Simulated Generate template flow with loading state + unsaved-edits overwrite confirmation
 * - Split Markdown editor & live safe react-markdown preview (tabbed on mobile < lg)
 * - Copy, Download as <repo>-<type>.md, and per-repo/type LocalStorage Save
 */
export default function DocumentationStudio({ generateDelayMs = 180 }) {
  const { showToast } = useToast();
  const { data, loading, error, execute } = useAsync(() => getDocumentationWorkspace(), []);

  const [hasLoaded, setHasLoaded] = useState(false);
  const [selectedRepoId, setSelectedRepoId] = useState('devflow-core-api');
  const [selectedDocType, setSelectedDocType] = useState('README.md');
  const [savedDocsMap, setSavedDocsMap] = useState({});
  const [markdown, setMarkdown] = useState('');
  const [baselineMarkdown, setBaselineMarkdown] = useState('');
  const [statusMessage, setStatusMessage] = useState('Ready');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mobileTab, setMobileTab] = useState('editor');
  const [pendingAction, setPendingAction] = useState(null);

  const generateAbortRef = useRef(null);
  const repoSelectId = useId();
  const typeSelectId = useId();
  const editorId = useId();

  useEffect(() => {
    document.title = 'Documentation Studio — DevFlow AI';
  }, []);

  useEffect(() => {
    return () => {
      if (generateAbortRef.current) {
        generateAbortRef.current.abort();
      }
    };
  }, []);

  function loadContentForPair(repoId, docType, savedMap, repos) {
    const key = getDocumentationKey(repoId, docType);
    if (typeof savedMap[key] === 'string') {
      return {
        text: savedMap[key],
        status: `Loaded saved ${docType} for ${repoId}`,
      };
    }
    const repo = repos.find((r) => r.id === repoId) || repos[0];
    return {
      text: buildDocumentationTemplate(repo, docType),
      status: `Ready · Template for ${repoId} (${docType})`,
    };
  }

  useEffect(() => {
    if (data && !hasLoaded) {
      const repos = data.repositories || [];
      const docTypes = data.docTypes || [];
      const initialRepo = repos[0]?.id || 'devflow-core-api';
      const initialType = docTypes[0] || 'README.md';
      const initialSaved = data.savedDocs || {};
      const resolved = loadContentForPair(initialRepo, initialType, initialSaved, repos);

      setSelectedRepoId(initialRepo);
      setSelectedDocType(initialType);
      setSavedDocsMap(initialSaved);
      setMarkdown(resolved.text);
      setBaselineMarkdown(resolved.text);
      setStatusMessage(resolved.status);
      setHasLoaded(true);
    }
  }, [data, hasLoaded]);

  const isDirty = hasLoaded && markdown !== baselineMarkdown;
  const downloadFilename = useMemo(
    () => buildDocFilename(selectedRepoId, selectedDocType),
    [selectedRepoId, selectedDocType]
  );

  function cancelPendingGeneration() {
    if (generateAbortRef.current) {
      generateAbortRef.current.abort();
      generateAbortRef.current = null;
    }
    setGenerating(false);
  }

  async function executeGenerate(repoId = selectedRepoId, docType = selectedDocType) {
    cancelPendingGeneration();
    const controller = new AbortController();
    generateAbortRef.current = controller;
    setGenerating(true);
    setStatusMessage(`Generating demo ${docType} for ${repoId}...`);

    try {
      const result = await generateDocumentation(
        { repoId, docType },
        { delayMs: generateDelayMs, signal: controller.signal }
      );
      if (controller.signal.aborted) return;

      setMarkdown(result.markdown);
      setBaselineMarkdown(result.markdown);
      setStatusMessage(`Generated demo ${docType} for ${repoId}`);
      showToast({
        title: `Generated ${docType} (demo)`,
        message: `Loaded simulated template for ${repoId}.`,
        variant: 'info',
      });
    } catch (err) {
      if (err?.name !== 'AbortError' && !controller.signal.aborted) {
        showToast({
          title: 'Generation failed',
          message: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
      }
    } finally {
      if (generateAbortRef.current === controller) {
        generateAbortRef.current = null;
      }
      setGenerating(false);
    }
  }

  function applySelectionChange(nextRepoId, nextDocType) {
    cancelPendingGeneration();
    const repos = data?.repositories || [];
    const resolved = loadContentForPair(nextRepoId, nextDocType, savedDocsMap, repos);
    setSelectedRepoId(nextRepoId);
    setSelectedDocType(nextDocType);
    setMarkdown(resolved.text);
    setBaselineMarkdown(resolved.text);
    setStatusMessage(resolved.status);
  }

  function handleRepoChange(event) {
    const nextRepoId = event.target.value;
    if (nextRepoId === selectedRepoId) return;
    if (isDirty) {
      setPendingAction({ kind: 'switch', nextRepoId, nextDocType: selectedDocType });
      return;
    }
    applySelectionChange(nextRepoId, selectedDocType);
  }

  function handleTypeChange(event) {
    const nextDocType = event.target.value;
    if (nextDocType === selectedDocType) return;
    if (isDirty) {
      setPendingAction({ kind: 'switch', nextRepoId: selectedRepoId, nextDocType });
      return;
    }
    applySelectionChange(selectedRepoId, nextDocType);
  }

  function handleGenerateClick() {
    if (isDirty) {
      setPendingAction({ kind: 'generate', nextRepoId: selectedRepoId, nextDocType: selectedDocType });
      return;
    }
    executeGenerate(selectedRepoId, selectedDocType);
  }

  function handleConfirmPendingAction() {
    if (!pendingAction) return;
    const action = pendingAction;
    setPendingAction(null);
    if (action.kind === 'generate') {
      executeGenerate(action.nextRepoId, action.nextDocType);
    } else if (action.kind === 'switch') {
      applySelectionChange(action.nextRepoId, action.nextDocType);
    }
  }

  async function handleCopyContent() {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(markdown);
      }
      setStatusMessage('Copied Markdown to clipboard');
      showToast({
        title: 'Copied documentation',
        message: 'Markdown content copied to clipboard.',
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

  function handleDownloadMarkdown() {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const objectUrl =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
        ? URL.createObjectURL(blob)
        : `data:text/markdown;charset=utf-8,${encodeURIComponent(markdown)}`;

    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = downloadFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function' && objectUrl.startsWith('blob:')) {
      URL.revokeObjectURL(objectUrl);
    }

    setStatusMessage(`Downloaded ${downloadFilename}`);
    showToast({
      title: `Downloaded ${downloadFilename}`,
      message: 'Markdown exported from editor content.',
      variant: 'success',
    });
  }

  async function handleSaveDocumentation() {
    if (saving) return;
    setSaving(true);
    try {
      const updatedMap = await saveDocumentation({
        repoId: selectedRepoId,
        docType: selectedDocType,
        markdown,
      });
      setSavedDocsMap(updatedMap);
      setBaselineMarkdown(markdown);
      setStatusMessage(`Saved ${selectedDocType} for ${selectedRepoId}`);
      showToast({
        title: 'Documentation saved',
        message: `Stored ${selectedDocType} for ${selectedRepoId} in LocalStorage.`,
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Save failed',
        message: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  if (error && !loading) {
    return (
      <EmptyState
        variant="error"
        title="Unable to load Documentation Studio"
        description={error}
        action={
          <Button variant="primary" onClick={() => execute()}>
            Retry
          </Button>
        }
      />
    );
  }

  const repositories = data?.repositories || [];
  const docTypes = data?.docTypes || [];
  const isSavedKeyPresent =
    typeof savedDocsMap[getDocumentationKey(selectedRepoId, selectedDocType)] === 'string';

  return (
    <div className="flex flex-col gap-5 min-w-0">
      {/* Header & Generator Controls */}
      <section className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--df-text)]">
              Documentation Studio
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface/65 border border-accent/25 px-2.5 py-0.5 text-[11px] font-semibold text-text">
              <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Demo data</span>
            </span>
          </div>
          <p className="text-sm text-[var(--df-text-muted)]">
            Generate simulated Markdown templates, edit safely with live GFM preview, and save per
            repository.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={repoSelectId}
              className="text-xs font-semibold text-[var(--df-text-muted)]"
            >
              Repository
            </label>
            <select
              id={repoSelectId}
              value={selectedRepoId}
              disabled={!hasLoaded || generating}
              onChange={handleRepoChange}
              className="rounded-md bg-[var(--df-card)] border border-[var(--df-border)] px-3 py-2 text-sm font-mono text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
            >
              {repositories.map((repo) => (
                <option key={repo.id} value={repo.id}>
                  {repo.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor={typeSelectId}
              className="text-xs font-semibold text-[var(--df-text-muted)]"
            >
              Documentation Type
            </label>
            <select
              id={typeSelectId}
              value={selectedDocType}
              disabled={!hasLoaded || generating}
              onChange={handleTypeChange}
              className="rounded-md bg-[var(--df-card)] border border-[var(--df-border)] px-3 py-2 text-sm text-[var(--df-text)] focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
            >
              {docTypes.map((typeName) => (
                <option key={typeName} value={typeName}>
                  {typeName}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="primary"
            onClick={handleGenerateClick}
            disabled={!hasLoaded || generating}
          >
            <Wand2 className="h-4 w-4" aria-hidden="true" />
            <span>{generating ? 'Generating...' : 'Generate Documentation'}</span>
          </Button>
        </div>
      </section>

      {/* Action & Status Bar */}
      <section className="rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] shadow-soft px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0 text-xs sm:text-sm">
          <span
            role="status"
            aria-live="polite"
            className="text-[var(--df-text-muted)] font-medium truncate"
          >
            {statusMessage}
          </span>
          {isDirty ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/25 border border-accent/40 px-2 py-0.5 text-[11px] font-semibold text-text">
              <AlertTriangle className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>Unsaved edits</span>
            </span>
          ) : isSavedKeyPresent ? (
            <span className="rounded-full bg-surface/65 border border-[var(--df-border-subtle)] px-2 py-0.5 text-[11px] font-semibold text-text">
              Saved locally
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopyContent}
            disabled={!hasLoaded}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy Content</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleDownloadMarkdown}
            disabled={!hasLoaded}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .md</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSaveDocumentation}
            disabled={!hasLoaded || saving}
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Documentation'}</span>
          </Button>
        </div>
      </section>

      {/* Mobile View Switcher Tabs (< lg) */}
      <div
        role="tablist"
        aria-label="Editor and preview tabs"
        className="flex lg:hidden rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] p-1 gap-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'editor'}
          onClick={() => setMobileTab('editor')}
          className={[
            'flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold cursor-pointer transition-colors',
            mobileTab === 'editor'
              ? 'bg-primary text-text'
              : 'text-[var(--df-text-muted)] hover:bg-surface/40',
          ].join(' ')}
        >
          <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Markdown Editor</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'preview'}
          onClick={() => setMobileTab('preview')}
          className={[
            'flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold cursor-pointer transition-colors',
            mobileTab === 'preview'
              ? 'bg-primary text-text'
              : 'text-[var(--df-text-muted)] hover:bg-surface/40',
          ].join(' ')}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Live Preview</span>
        </button>
      </div>

      {/* Split Editor & Safe Live Preview */}
      {!hasLoaded ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[520px] w-full" />
          <Skeleton className="h-[520px] w-full" />
        </div>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Left Pane: Markdown Editor */}
          <article
            className={[
              'rounded-lg bg-[var(--color-text)] text-[var(--color-background)] border border-[var(--df-border)] shadow-soft flex-col overflow-hidden min-h-[520px]',
              mobileTab === 'editor' ? 'flex' : 'hidden lg:flex',
            ].join(' ')}
          >
            <header className="px-4 py-2.5 border-b border-[var(--color-surface)]/20 flex items-center justify-between gap-2">
              <label
                htmlFor={editorId}
                className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wide"
              >
                Markdown Editor
              </label>
              <span className="font-mono text-[11px] text-[var(--color-surface)]/80">
                {downloadFilename}
              </span>
            </header>
            <textarea
              id={editorId}
              value={markdown}
              disabled={generating}
              onChange={(e) => setMarkdown(e.target.value)}
              spellCheck={false}
              className="flex-1 w-full min-h-[460px] bg-transparent text-[var(--color-background)] font-mono text-xs sm:text-sm p-4 leading-relaxed resize-y border-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary disabled:opacity-60"
            />
          </article>

          {/* Right Pane: Safe Live Preview */}
          <article
            aria-label="Markdown live preview"
            className={[
              'rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] shadow-soft flex-col overflow-hidden min-h-[520px]',
              mobileTab === 'preview' ? 'flex' : 'hidden lg:flex',
            ].join(' ')}
          >
            <header className="px-4 py-2.5 border-b border-[var(--df-border)] bg-[var(--df-surface-muted)] flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--df-text-muted)]">
                Live Preview
              </span>
              <span className="text-[11px] text-[var(--df-text-muted)]">
                Safe GFM preview (raw HTML disabled)
              </span>
            </header>
            <div className="flex-1 p-5 overflow-y-auto max-h-[600px]">
              {markdown.trim() ? (
                <MarkdownMessage content={markdown} />
              ) : (
                <EmptyState
                  title="Nothing to preview yet"
                  description="Type Markdown in the editor or click Generate Documentation to populate a template."
                />
              )}
            </div>
          </article>
        </section>
      )}

      {/* Confirm Overwrite Modal */}
      <Modal
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        title={
          pendingAction?.kind === 'switch'
            ? 'Discard unsaved edits?'
            : 'Overwrite unsaved edits?'
        }
        description="You have unsaved edits in the Markdown editor."
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingAction(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmPendingAction}>
              {pendingAction?.kind === 'switch'
                ? 'Discard & Switch'
                : 'Overwrite & Generate'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--df-text)] leading-relaxed">
          {pendingAction?.kind === 'switch'
            ? `Switching to ${pendingAction?.nextRepoId} (${pendingAction?.nextDocType}) will discard your current unsaved changes unless you save them first.`
            : `Generating a new template for ${selectedRepoId} (${selectedDocType}) will replace your current unsaved edits in the editor.`}
        </p>
      </Modal>
    </div>
  );
}
