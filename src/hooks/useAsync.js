import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Runs an async service function and manages loading, error, and data state safely.
 *
 * @template T
 * @param {() => Promise<T>} asyncFn
 * @param {Array<unknown>} [deps=[]]
 * @param {{ immediate?: boolean, initialData?: T | null }} [options]
 */
export function useAsync(asyncFn, deps = [], options = {}) {
  const { immediate = true, initialData = null } = options;
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(Boolean(immediate));
  const [error, setError] = useState(null);

  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const fnRef = useRef(asyncFn);
  fnRef.current = asyncFn;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const execute = useCallback(async (...args) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const result = await fnRef.current(...args);
      if (mountedRef.current && requestId === requestIdRef.current) {
        setData(result);
        setLoading(false);
      }
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      if (mountedRef.current && requestId === requestIdRef.current) {
        setError(message);
        setLoading(false);
      }
      return null;
    }
  }, []);

  useEffect(() => {
    if (immediate) {
      execute();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immediate, execute, ...deps]);

  return { data, loading, error, execute, setData };
}
