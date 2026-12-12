import { Highlight } from 'prism-react-renderer';

const LANGUAGE_MAP = {
  JavaScript: 'javascript',
  Python: 'python',
  Go: 'go',
  jsx: 'jsx',
};

/**
 * Custom Prism theme derived strictly from the 5 DevFlow AI palette tokens.
 */
const DEVFLOW_PRISM_THEME = {
  plain: {
    color: 'var(--color-background)',
    backgroundColor: 'var(--color-text)',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: { color: 'var(--color-surface)', opacity: 0.7, fontStyle: 'italic' },
    },
    {
      types: ['punctuation', 'operator'],
      style: { color: 'var(--color-surface)' },
    },
    {
      types: ['keyword', 'control-flow', 'selector', 'tag'],
      style: { color: 'var(--color-primary)', fontWeight: '600' },
    },
    {
      types: ['function', 'class-name', 'builtin', 'property'],
      style: { color: 'var(--color-surface)', fontWeight: '600' },
    },
    {
      types: ['string', 'attr-value', 'char', 'template-string'],
      style: { color: 'var(--color-primary)' },
    },
    {
      types: ['number', 'boolean', 'constant', 'important'],
      style: { color: 'var(--color-accent)', fontWeight: '600' },
    },
  ],
};

/**
 * Renders syntax-highlighted code with line numbers and optional active-line highlighting.
 */
export default function CodeHighlight({
  code = '',
  language = 'JavaScript',
  activeLine = null,
  className = '',
  ariaLabel = 'Syntax highlighted code',
}) {
  const prismLang = LANGUAGE_MAP[language] || String(language || 'javascript').toLowerCase();

  return (
    <Highlight theme={DEVFLOW_PRISM_THEME} code={code} language={prismLang}>
      {({ className: preClass, style, tokens, getLineProps, getTokenProps }) => (
        <pre
          aria-label={ariaLabel}
          style={style}
          className={[
            preClass,
            'font-mono text-xs sm:text-[13px] leading-relaxed overflow-x-auto p-3 sm:p-4 m-0 rounded-md',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {tokens.map((line, index) => {
            const lineNumber = index + 1;
            const isHighlighted = activeLine === lineNumber;
            const lineProps = getLineProps({ line });

            return (
              <div
                key={lineNumber}
                data-line={lineNumber}
                data-highlighted={isHighlighted ? 'true' : 'false'}
                {...lineProps}
                className={[
                  lineProps.className,
                  'flex items-start gap-3 px-2 rounded-sm transition-colors',
                  isHighlighted ? 'bg-primary/25 border-l-2 border-accent' : 'border-l-2 border-transparent',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span
                  aria-hidden="true"
                  className={[
                    'select-none w-7 text-right shrink-0 tabular-nums',
                    isHighlighted ? 'text-primary font-bold' : 'text-surface/60',
                  ].join(' ')}
                >
                  {lineNumber}
                </span>
                <span className="flex-1 whitespace-pre">
                  {line.map((token, tokenIndex) => {
                    const tokenProps = getTokenProps({ token });
                    return <span key={tokenIndex} {...tokenProps} />;
                  })}
                </span>
              </div>
            );
          })}
        </pre>
      )}
    </Highlight>
  );
}
