import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Bug,
  Check,
  Copy,
  Gauge,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  Button,
  Card,
  CodeHighlight,
  EmptyState,
  SkeletonCard,
  SkeletonList,
  StatusBadge,
} from '../components/common';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../hooks/useAsync';
import { analyzeCodeSnippet, getAnalyzerWorkspaceData } from '../services';

/**
 * Interactive AI Code Analyzer page (/code-analyzer).
 * Uses prepared results for sample files and displays an honest demo notice for custom code.
 */
export default function CodeAnalyzer({ stepDelayMs = 140 }) {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const { data: workspace, loading: workspaceLoading, error: workspaceError, execute: reloadWorkspace } =
    useAsync(() => getAnalyzerWorkspaceData(), []);

  const [selectedRepoId, setSelectedRepoId] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [language, setLanguage] = useState('');
  const [code, setCode] = useState(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [progressStep, setProgressStep] = useState('');
  const [analysisError, setAnalysisError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [severityFilter, setSeverityFilter] = useState('All');
  const [activeLine, setActiveLine] = useState(null);
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [copied, setCopied] = useState(false);

  const abortRef = useRef(null);
  const copyTimerRef = useRef(null);

  const repoSelectId = useId();
  const fileSelectId = useId();
  const langSelectId = useId();
  const editorId = useId();
  const sevSelectId = useId();

  useEffect(() => {
    document.title = 'Code Analyzer — DevFlow AI';
  }, []);

  const cancelPendingAnalysis = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setAnalyzing(false);
    setProgressStep('');
  }, []);

  // Cancel any in-flight simulated analysis on page unmount
  useEffect(() => {
    return () => {
      cancelPendingAnalysis();
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, [cancelPendingAnalysis]);

  const requestedRepo = searchParams.get('repo') || location.state?.repoId || '';
  const defaultSample = useMemo(() => {
    if (!workspace?.sampleFiles?.length) return null;
    return (
      workspace.sampleFiles.find((f) => f.repoId === requestedRepo) ||
      workspace.sampleFiles[0]
    );
  }, [workspace, requestedRepo]);

  const activeRepoId = selectedRepoId || requestedRepo || defaultSample?.repoId || '';
  const activeFileName = selectedFileName || defaultSample?.fileName || '';
  const activeLanguage = language || defaultSample?.language || 'JavaScript';
  const activeCode = code !== null ? code : defaultSample?.originalCode || '';

  const selectedSample = useMemo(
    () => workspace?.sampleFiles?.find((f) => f.fileName === activeFileName) || null,
    [workspace, activeFileName]
  );

  const isEditedFromSample = Boolean(
    selectedSample && activeCode.trim() !== selectedSample.originalCode.trim()
  );

  function resetResultsState() {
    cancelPendingAnalysis();
    setAnalysis(null);
    setAnalysisError('');
    setActiveLine(null);
    setSelectedIssueId(null);
    setSeverityFilter('All');
  }

  function handleRepoChange(nextRepoId) {
    resetResultsState();
    setSelectedRepoId(nextRepoId);
    const match = workspace?.sampleFiles?.find((f) => f.repoId === nextRepoId);
    if (match) {
      setSelectedFileName(match.fileName);
      setLanguage(match.language);
      setCode(match.originalCode);
    } else if (!selectedFileName && defaultSample) {
      setSelectedFileName(defaultSample.fileName);
      setLanguage(defaultSample.language);
      setCode(defaultSample.originalCode);
    }
  }

  function handleFileChange(nextFileName) {
    resetResultsState();
    setSelectedFileName(nextFileName);
    const match = workspace?.sampleFiles?.find((f) => f.fileName === nextFileName);
    if (match) {
      setSelectedRepoId(match.repoId);
      setLanguage(match.language);
      setCode(match.originalCode);
    }
  }

  function handleLanguageChange(nextLanguage) {
    resetResultsState();
    setLanguage(nextLanguage);
  }

  function handleCodeChange(nextCode) {
    resetResultsState();
    setCode(nextCode);
  }

  function handleResetSample() {
    if (!selectedSample) return;
    resetResultsState();
    setCode(selectedSample.originalCode);
    setLanguage(selectedSample.language);
  }

  async function handleAnalyze() {
    cancelPendingAnalysis();
    setAnalysis(null);
    setAnalysisError('');
    setActiveLine(null);
    setSelectedIssueId(null);

    const controller = new AbortController();
    abortRef.current = controller;
    setAnalyzing(true);

    try {
      const result = await analyzeCodeSnippet({
        repoId: activeRepoId,
        fileName: activeFileName,
        language: activeLanguage,
        code: activeCode,
        stepDelayMs,
        signal: controller.signal,
        onStep: (step) => {
          if (!controller.signal.aborted) {
            setProgressStep(step);
          }
        },
      });
      if (!controller.signal.aborted) {
        setAnalysis(result);
        setAnalyzing(false);
        setProgressStep('');
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      setAnalyzing(false);
      setProgressStep('');
      setAnalysisError(err instanceof Error ? err.message : 'Unable to analyze code.');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }

  async function handleCopyImproved() {
    if (!analysis?.improvedCode) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(analysis.improvedCode);
      }
    } catch {
      // Clipboard API may be restricted in headless/test environments; still show feedback
    }
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    showToast({
      title: 'Improved code copied',
      message: 'Suggested snippet copied to your clipboard.',
      variant: 'success',
    });
  }

  const filteredIssues = useMemo(() => {
    const list = analysis?.issues || [];
    if (severityFilter === 'All') return list;
    return list.filter((issue) => issue.severity === severityFilter);
  }, [analysis, severityFilter]);

  if (workspaceLoading) {
    return (
      <div className="flex flex-col gap-6">
        <SkeletonCard />
        <SkeletonList rows={5} />
      </div>
    );
  }

  if (workspaceError) {
    return (
      <EmptyState
        variant="error"
        title="Unable to load Code Analyzer"
        description={workspaceError}
        action={
          <Button variant="primary" onClick={() => reloadWorkspace()}>
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 min-w-0">
      {/* Header & Controls */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--df-text)]">
                Code Analyzer
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-surface border border-accent/25 px-2.5 py-0.5 text-[11px] font-semibold text-text">
                <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
                <span>Demo data</span>
              </span>
            </div>
            <p className="text-sm text-[var(--df-text-muted)]">
              Inspect prepared repository samples for bugs, complexity hotspots, and simulated AI refactorings.
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-[var(--df-card)] border border-[var(--df-border)] shadow-soft p-4 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1 min-w-[170px] flex-1">
            <label htmlFor={repoSelectId} className="text-xs font-semibold text-[var(--df-text)]">
              Repository
            </label>
            <select
              id={repoSelectId}
              value={activeRepoId}
              onChange={(e) => handleRepoChange(e.target.value)}
              className="px-3 py-2 rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] font-mono text-xs sm:text-sm text-[var(--df-text)] focus:border-accent focus:outline-none"
            >
              {(workspace?.repositories || []).map((repo) => (
                <option key={repo.id} value={repo.id}>
                  {repo.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 min-w-[180px] flex-1">
            <label htmlFor={fileSelectId} className="text-xs font-semibold text-[var(--df-text)]">
              Sample File
            </label>
            <select
              id={fileSelectId}
              value={activeFileName}
              onChange={(e) => handleFileChange(e.target.value)}
              className="px-3 py-2 rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] font-mono text-xs sm:text-sm text-[var(--df-text)] focus:border-accent focus:outline-none"
            >
              {(workspace?.sampleFiles || []).map((file) => (
                <option key={file.id} value={file.fileName}>
                  {file.fileName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 min-w-[140px]">
            <label htmlFor={langSelectId} className="text-xs font-semibold text-[var(--df-text)]">
              Language
            </label>
            <select
              id={langSelectId}
              value={activeLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="px-3 py-2 rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] text-xs sm:text-sm text-[var(--df-text)] focus:border-accent focus:outline-none"
            >
              {(workspace?.languages || ['JavaScript', 'Python', 'Go']).map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            {isEditedFromSample ? (
              <Button variant="secondary" size="md" onClick={handleResetSample}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset sample</span>
              </Button>
            ) : null}
            <Button variant="primary" onClick={handleAnalyze} loading={analyzing}>
              {!analyzing ? <Play className="h-4 w-4" aria-hidden="true" /> : null}
              <span>{analyzing ? 'Analyzing...' : 'Analyze Code'}</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Progress indicator while simulated analysis runs */}
      {analyzing ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg bg-[var(--df-surface-muted)] border border-accent/35 px-4 py-3 flex items-center gap-3 text-sm text-[var(--df-text)]"
        >
          <Loader2 className="h-4 w-4 text-accent animate-spin shrink-0" aria-hidden="true" />
          <span className="font-semibold">Simulated scan running:</span>
          <span>{progressStep || 'Initializing...'}</span>
        </div>
      ) : null}

      {analysisError ? (
        <EmptyState variant="error" title="Analysis could not run" description={analysisError} />
      ) : null}

      {/* Editor + Results Summary Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Highlighted Code View + Editable Source */}
        <div className="xl:col-span-7 min-w-0 flex flex-col gap-4">
          <Card
            title={activeFileName || 'Source Workspace'}
            subtitle={
              activeLine
                ? `Highlighting line ${activeLine}`
                : 'Syntax-highlighted view with line numbers'
            }
            actions={
              <span className="rounded-full bg-surface border border-accent/25 px-2.5 py-0.5 text-xs font-semibold text-text">
                {activeLanguage}
              </span>
            }
          >
            <CodeHighlight
              code={activeCode}
              language={activeLanguage}
              activeLine={activeLine}
              ariaLabel="Highlighted source code"
            />

            <div className="flex flex-col gap-1.5 pt-2 border-t border-[var(--df-border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={editorId} className="text-xs font-semibold text-[var(--df-text)]">
                  Edit source code
                </label>
                {isEditedFromSample ? (
                  <span className="text-[11px] font-semibold text-accent">
                    Edited (custom snippet)
                  </span>
                ) : null}
              </div>
              <textarea
                id={editorId}
                rows={7}
                spellCheck={false}
                value={activeCode}
                onChange={(e) => handleCodeChange(e.target.value)}
                className="w-full rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] p-3 font-mono text-xs sm:text-sm text-[var(--df-text)] leading-relaxed focus:border-accent focus:outline-none"
              />
            </div>
          </Card>
        </div>

        {/* Right: Summary Metrics */}
        <div className="xl:col-span-5 min-w-0">
          {!analysis ? (
            <Card
              title="Analysis Results"
              subtitle="Press Analyze Code to run simulated diagnostics on the selected sample."
              demoLabel
              className="h-full"
            >
              <EmptyState
                title="Ready to analyze"
                description="Select a repository sample and click Analyze Code above to inspect quality score, issue counts, complexity, and optimizations."
              />
            </Card>
          ) : analysis.isCustomCode ? (
            <Card title="Custom Code Notice" demoLabel className="h-full">
              <EmptyState
                icon={AlertCircle}
                title="Demo mode cannot analyze custom code"
                description={analysis.message}
                action={
                  selectedSample ? (
                    <Button variant="primary" size="sm" onClick={handleResetSample}>
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset to prepared sample</span>
                    </Button>
                  ) : null
                }
              />
            </Card>
          ) : (
            <Card
              title="Analysis Summary"
              subtitle={`Results for ${analysis.fileName}`}
              demoLabel
              className="h-full"
            >
              {/* 1. Overall Code Quality Score */}
              <div className="flex items-center justify-between gap-3 rounded-md bg-[var(--df-surface-muted)] border border-[var(--df-border)] p-4">
                <div>
                  <div className="text-xs font-semibold text-[var(--df-text-muted)]">
                    Overall Code Quality Score
                  </div>
                  <div className="text-3xl font-bold text-[var(--df-text)] tabular-nums mt-0.5">
                    {analysis.qualityScore}
                    <span className="text-base font-semibold text-[var(--df-text-muted)]">/100</span>
                  </div>
                </div>
                <StatusBadge
                  status={analysis.qualityScore >= 85 ? 'Healthy' : 'Needs Review'}
                />
              </div>

              {/* 2, 3, 4, 5: Bugs, Code Smells, Performance, Complexity */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] p-3">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--df-text-muted)]">
                    <Bug className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>Bugs Detected</span>
                  </div>
                  <p className="text-xl font-bold text-[var(--df-text)] tabular-nums mt-1">
                    {analysis.counts.bugs}
                  </p>
                </div>

                <div className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] p-3">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--df-text-muted)]">
                    <Wrench className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>Code Smells</span>
                  </div>
                  <p className="text-xl font-bold text-[var(--df-text)] tabular-nums mt-1">
                    {analysis.counts.codeSmells}
                  </p>
                </div>

                <div className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] p-3">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--df-text-muted)]">
                    <Zap className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>Performance Issues</span>
                  </div>
                  <p className="text-xl font-bold text-[var(--df-text)] tabular-nums mt-1">
                    {analysis.counts.performance}
                  </p>
                </div>

                <div className="rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] p-3">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--df-text-muted)]">
                    <Gauge className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>Complexity Analysis</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-[var(--df-text)] mt-1">
                    {analysis.complexity}
                  </p>
                </div>
              </div>

              {/* 6. Optimization Suggestions */}
              <div className="rounded-md bg-[var(--df-surface-muted)] border border-[var(--df-border)] p-4 flex flex-col gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--df-text)]">
                  Optimization Suggestions
                </h3>
                <ul className="list-disc pl-4 text-xs text-[var(--df-text)] space-y-1">
                  {analysis.optimizations.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </Card>
          )}
        </div>
      </section>

      {/* Issue List & AI Code Improvement (only for prepared sample analysis) */}
      {analysis && !analysis.isCustomCode ? (
        <>
          <Card
            title="Detected Issues"
            subtitle="Click any issue row to highlight its line in the code viewer above"
            actions={
              <div className="flex items-center gap-2">
                <label htmlFor={sevSelectId} className="text-xs font-semibold text-[var(--df-text-muted)]">
                  Severity
                </label>
                <select
                  id={sevSelectId}
                  aria-label="Filter issues by severity"
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] text-xs text-[var(--df-text)] focus:border-accent focus:outline-none"
                >
                  <option value="All">All Severities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            }
          >
            {filteredIssues.length === 0 ? (
              <EmptyState
                title="No issues match this severity"
                description="Try selecting All Severities to view all detected findings for this file."
                action={
                  <Button size="sm" variant="secondary" onClick={() => setSeverityFilter('All')}>
                    Show all severities
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-[var(--df-border-subtle)]">
                {filteredIssues.map((issue) => {
                  const isSelected = selectedIssueId === issue.id;
                  return (
                    <li key={issue.id} className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIssueId(issue.id);
                          setActiveLine(issue.line);
                        }}
                        aria-pressed={isSelected}
                        className={[
                          'w-full text-left rounded-md p-3 transition-colors flex flex-col gap-1.5 cursor-pointer border',
                          isSelected
                            ? 'bg-primary/20 border-accent'
                            : 'bg-transparent border-transparent hover:bg-surface/30',
                        ].join(' ')}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--df-text)]">
                            {issue.title}
                          </span>
                          <StatusBadge status={issue.severity} />
                        </div>
                        <p className="font-mono text-xs text-[var(--df-text-muted)]">
                          {issue.file}:{issue.line} · {issue.type}
                        </p>
                        <p className="text-xs text-[var(--df-text-muted)]">{issue.description}</p>
                        <p className="text-xs font-medium text-[var(--df-text)]">
                          Suggested fix: <span className="font-mono">{issue.suggestedFix}</span>
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card
            title="AI Code Improvement"
            subtitle="Side-by-side comparison between original snippet and suggested improvement"
            demoLabel
            actions={
              <Button size="sm" variant="primary" onClick={handleCopyImproved}>
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied!' : 'Copy Improved Code'}</span>
              </Button>
            }
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2 min-w-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-accent">
                  Original Code
                </h3>
                <CodeHighlight
                  code={analysis.originalCode}
                  language={activeLanguage}
                  ariaLabel="Original code"
                />
              </div>

              <div className="flex flex-col gap-2 min-w-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--df-text)]">
                  Suggested Improved Code
                </h3>
                <CodeHighlight
                  code={analysis.improvedCode}
                  language={activeLanguage}
                  ariaLabel="Suggested improved code"
                />
              </div>
            </div>
          </Card>
        </>
      ) : null}
    </div>
  );
}
