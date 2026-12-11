import { useState, useEffect } from 'react';

/**
 * Custom hook for debouncing values with automatic cleanup
 * Perfect for auto-save functionality to prevent excessive API calls or localStorage writes
 *
 * @template T - The type of value to debounce
 * @param value - The value to debounce
 * @param delay - The debounce delay in milliseconds (default: 300ms)
 * @returns The debounced value
 *
 * @example
 * ```tsx
 * const [searchTerm, setSearchTerm] = useState('');
 * const debouncedSearchTerm = useDebounce(searchTerm, 300);
 *
 * useEffect(() => {
 *   // This will only run 300ms after searchTerm stops changing
 *   performSearch(debouncedSearchTerm);
 * }, [debouncedSearchTerm]);
 * ```
 */
function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Set up timeout to update debounced value after delay
    const timeoutId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup function to clear timeout if value changes before delay expires
    // This prevents stale updates and memory leaks
    return function cleanup() {
      clearTimeout(timeoutId);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Extended debounce hook that provides additional state information
 * Useful for showing loading indicators or sync status
 *
 * @template T - The type of value to debounce
 * @param value - The value to debounce
 * @param delay - The debounce delay in milliseconds (default: 300ms)
 * @returns Object containing debounced value and sync state
 *
 * @example
 * ```tsx
 * const { debouncedValue, isSyncing } = useDebounceState(text, 300);
 *
 * return (
 *   <div>
 *     <textarea onChange={(e) => setText(e.target.value)} />
 *     {isSyncing && <span>Saving...</span>}
 *   </div>
 * );
 * ```
 */
function useDebounceState<T>(value: T, delay: number = 300): {
  debouncedValue: T;
  isSyncing: boolean;
  lastSyncTime: number;
} {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<number>(Date.now());

  useEffect(() => {
    setIsSyncing(true);

    const timeoutId = setTimeout(() => {
      setDebouncedValue(value);
      setIsSyncing(false);
      setLastSyncTime(Date.now());
    }, delay);

    return function cleanup() {
      clearTimeout(timeoutId);
      setIsSyncing(false);
    };
  }, [value, delay]);

  return {
    debouncedValue,
    isSyncing,
    lastSyncTime,
  };
}

/**
 * Debounce hook with callback execution
 * Executes a callback function after the debounce delay
 *
 * @param callback - The function to execute after debounce
 * @param delay - The debounce delay in milliseconds (default: 300ms)
 * @returns Object containing debounced function and state
 *
 * @example
 * ```tsx
 * const { debouncedCallback, isPending } = useDebounceCallback(
 *   (query) => performSearch(query),
 *   500
 * );
 *
 * <input onChange={(e) => debouncedCallback(e.target.value)} />
 * {isPending && <Spinner />}
 * ```
 */
function useDebounceCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number = 300
): {
  debouncedCallback: (...args: Parameters<T>) => void;
  isPending: boolean;
  cancel: () => void;
} {
  const [isPending, setIsPending] = useState(false);
  const [timeoutId, setTimeoutId] = useState<ReturnType<typeof setTimeout> | null>(null);

  const debouncedCallback = (...args: Parameters<T>) => {
    setIsPending(true);

    // Clear existing timeout if any
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    // Set new timeout
    const newTimeoutId = setTimeout(() => {
      callback(...args);
      setIsPending(false);
      setTimeoutId(null);
    }, delay);

    setTimeoutId(newTimeoutId);
  };

  const cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      setTimeoutId(null);
    }
    setIsPending(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [timeoutId]);

  return { debouncedCallback, isPending, cancel };
}

export { useDebounce, useDebounceState, useDebounceCallback };
export default useDebounce;
