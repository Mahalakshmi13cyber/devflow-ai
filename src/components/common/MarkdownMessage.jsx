import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MARKDOWN_COMPONENTS = {
  h1: ({ children }) => (
    <h1 className="text-lg sm:text-xl font-bold text-[var(--df-text)] mt-3 first:mt-0 mb-2">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-base sm:text-lg font-bold text-[var(--df-text)] mt-3 first:mt-0 mb-1.5">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-sm sm:text-base font-semibold text-[var(--df-text)] mt-2.5 first:mt-0 mb-1">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="text-sm text-[var(--df-text)] leading-relaxed mb-2 last:mb-0">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--df-text)] mb-2 last:mb-0">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-5 space-y-1 text-sm text-[var(--df-text)] mb-2 last:mb-0">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-accent bg-surface/35 px-3 py-1.5 rounded-r-md text-sm text-[var(--df-text)] my-2">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-accent underline hover:opacity-85"
    >
      {children}
    </a>
  ),
  pre: ({ children }) => (
    <pre className="my-2 rounded-md bg-[var(--color-text)] text-[var(--color-background)] border border-[var(--df-border)] p-3 font-mono text-xs leading-relaxed overflow-x-auto">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="rounded bg-surface/55 border border-[var(--df-border-subtle)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--df-text)]">
      {children}
    </code>
  ),
  table: ({ children }) => (
    <div className="my-2 w-full overflow-x-auto rounded-md border border-[var(--df-border)]">
      <table className="w-full text-left border-collapse text-xs sm:text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-[var(--df-surface-muted)] border-b border-[var(--df-border)]">
      {children}
    </thead>
  ),
  th: ({ children }) => (
    <th className="px-3 py-2 font-semibold text-[var(--df-text)] whitespace-nowrap">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 border-t border-[var(--df-border-subtle)] text-[var(--df-text)]">
      {children}
    </td>
  ),
  hr: () => <hr className="my-3 border-[var(--df-border)]" />,
};

/**
 * Safe Markdown renderer using react-markdown + remark-gfm.
 * Never enables raw HTML parsing so embedded HTML/script tags stay inert.
 */
export default function MarkdownMessage({ content = '', className = '' }) {
  return (
    <div
      className={[
        'min-w-0 break-words [&_pre>code]:bg-transparent [&_pre>code]:border-0 [&_pre>code]:p-0 [&_pre>code]:text-inherit [&_pre>code]:text-xs',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
        {String(content || '')}
      </ReactMarkdown>
    </div>
  );
}
