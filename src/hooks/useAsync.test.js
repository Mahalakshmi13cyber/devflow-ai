import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAsync } from './useAsync';

describe('useAsync hook', () => {
  it('transitions from loading to resolved data', async () => {
    const fetcher = vi.fn().mockResolvedValue({ score: 87 });
    const { result } = renderHook(() => useAsync(fetcher, []));

    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBeNull();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual({ score: 87 });
    expect(result.current.error).toBeNull();
  });

  it('captures rejected promise into error state', async () => {
    const failing = vi.fn().mockRejectedValue(new Error('Simulated network timeout'));
    const { result } = renderHook(() => useAsync(failing, []));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toBeNull();
    expect(result.current.error).toBe('Simulated network timeout');
  });

  it('supports manual execution when immediate is false', async () => {
    const manual = vi.fn().mockResolvedValue('ready');
    const { result } = renderHook(() => useAsync(manual, [], { immediate: false }));

    expect(result.current.loading).toBe(false);
    expect(manual).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.execute();
    });

    expect(result.current.data).toBe('ready');
    expect(manual).toHaveBeenCalledTimes(1);
  });
});
