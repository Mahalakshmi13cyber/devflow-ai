import { useId } from 'react';
import { Search, X } from 'lucide-react';

/**
 * Labelled search input with clear button and optional popover results slot.
 */
export default function SearchBar({
  value,
  onChange,
  onClear,
  onFocus,
  placeholder = 'Search...',
  label = 'Search',
  className = '',
  inputRef,
  children,
  ...props
}) {
  const inputId = useId();

  return (
    <div className={['relative', className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <div className="relative flex items-center">
        <Search
          className="h-4 w-4 text-[var(--df-text-muted)] absolute left-3 pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          placeholder={placeholder}
          className="w-full pl-9 pr-8 py-2 rounded-md bg-[var(--df-card)] border border-[var(--df-border)] text-sm text-[var(--df-text)] placeholder:text-[var(--df-text-muted)] focus:border-accent focus:outline-none"
          {...props}
        />
        {value ? (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute right-2 inline-flex h-6 w-6 items-center justify-center rounded-sm text-[var(--df-text-muted)] hover:bg-[var(--df-surface-muted)] hover:text-[var(--df-text)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {children}
    </div>
  );
}
