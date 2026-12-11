import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for managing localStorage state with automatic persistence
 * Provides type-safe localStorage operations with error handling
 *
 * @template T - The type of value to store
 * @param key - The localStorage key
 * @param initialValue - The initial value if key doesn't exist in localStorage
 * @returns Tuple containing [value, setValue, removeValue, error]
 *
 * @example
 * ```tsx
 * const [settings, setSettings, removeSettings, error] = useLocalStorage('user-settings', {
 *   theme: 'dark',
 *   fontSize: 16
 * });
 *
 * // Update settings - automatically saved to localStorage
 * setSettings({ ...settings, theme: 'light' });
 *
 * // Remove from localStorage
 * removeSettings();
 * ```
 */
function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void, () => void, Error | null] {
  // State to store our value
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [error, setError] = useState<Error | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load from localStorage'));
      console.error(`Error loading localStorage key "${key}":`, err);
    }
  }, [key]);

  // Return a wrapped version of useState's setter function
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        // Allow value to be a function like in useState
        const valueToStore = value instanceof Function ? value(storedValue) : value;

        // Save state
        setStoredValue(valueToStore);

        // Save to localStorage
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to save to localStorage'));
        console.error(`Error setting localStorage key "${key}":`, err);
      }
    },
    [key, storedValue]
  );

  // Remove item from localStorage
  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to remove from localStorage'));
      console.error(`Error removing localStorage key "${key}":`, err);
    }
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue, error];
}

/**
 * Extended localStorage hook with additional features
 * Provides sync state, loading state, and more control
 *
 * @template T - The type of value to store
 * @param key - The localStorage key
 * @param initialValue - The initial value if key doesn't exist
 * @returns Enhanced localStorage state object
 *
 * @example
 * ```tsx
 * const {
 *   value,
 *   setValue,
 *   removeValue,
 *   isLoading,
 *   isSyncing,
 *   error,
 *   reset
 * } = useLocalStorageState('preferences', defaultPreferences);
 *
 * if (isLoading) return <LoadingSpinner />;
 * if (error) return <ErrorMessage error={error} />;
 * ```
 */
function useLocalStorageState<T>(
  key: string,
  initialValue: T
): {
  value: T;
  setValue: (value: T | ((prev: T) => T)) => void;
  removeValue: () => void;
  reset: () => void;
  isLoading: boolean;
  isSyncing: boolean;
  error: Error | null;
} {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      setIsLoading(true);
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load from localStorage'));
      console.error(`Error loading localStorage key "${key}":`, err);
    } finally {
      setIsLoading(false);
    }
  }, [key]);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        setIsSyncing(true);
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to save to localStorage'));
        console.error(`Error setting localStorage key "${key}":`, err);
      } finally {
        setIsSyncing(false);
      }
    },
    [key, storedValue]
  );

  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to remove from localStorage'));
      console.error(`Error removing localStorage key "${key}":`, err);
    }
  }, [key, initialValue]);

  const reset = useCallback(() => {
    setStoredValue(initialValue);
    setError(null);
  }, [initialValue]);

  return {
    value: storedValue,
    setValue,
    removeValue,
    reset,
    isLoading,
    isSyncing,
    error,
  };
}

/**
 * Hook for managing multiple localStorage values with batch operations
 * Useful when you need to manage several related settings
 *
 * @param keys - Object mapping of storage keys to their initial values
 * @returns Object containing all values and operations
 *
 * @example
 * ```tsx
 * const {
 *   values,
 *   updateValue,
 *   updateMultiple,
 *   removeAll,
 *   isLoading
 * } = useLocalStorageBatch({
 *   theme: 'light',
 *   language: 'en',
 *   fontSize: 14
 * });
 *
 * // Update single value
 * updateValue('theme', 'dark');
 *
 * // Update multiple values atomically
 * updateMultiple({ theme: 'dark', fontSize: 16 });
 * ```
 */
function useLocalStorageBatch<T extends Record<string, any>>(
  keys: T
): {
  values: T;
  updateValue: <K extends keyof T>(key: K, value: T[K]) => void;
  updateMultiple: (updates: Partial<T>) => void;
  removeValue: <K extends keyof T>(key: K) => void;
  removeAll: () => void;
  isLoading: boolean;
  error: Error | null;
} {
  const [values, setValues] = useState<T>(keys);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Load all values on mount
  useEffect(() => {
    try {
      setIsLoading(true);
      const loadedValues: any = {};

      for (const key in keys) {
        const item = window.localStorage.getItem(key);
        if (item) {
          loadedValues[key] = JSON.parse(item);
        } else {
          loadedValues[key] = keys[key];
        }
      }

      setValues(loadedValues);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load from localStorage'));
      console.error('Error loading batch localStorage values:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateValue = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    try {
      const newValues = { ...values, [key]: value };
      setValues(newValues);
      window.localStorage.setItem(String(key), JSON.stringify(value));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update localStorage'));
      console.error(`Error updating localStorage key "${String(key)}":`, err);
    }
  }, [values]);

  const updateMultiple = useCallback((updates: Partial<T>) => {
    try {
      const newValues = { ...values, ...updates };
      setValues(newValues);

      for (const key in updates) {
        window.localStorage.setItem(key, JSON.stringify(updates[key]));
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to batch update localStorage'));
      console.error('Error batch updating localStorage:', err);
    }
  }, [values]);

  const removeValue = useCallback(<K extends keyof T>(key: K) => {
    try {
      const newValues = { ...values };
      delete newValues[key];
      setValues(newValues);
      window.localStorage.removeItem(String(key));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to remove from localStorage'));
      console.error(`Error removing localStorage key "${String(key)}":`, err);
    }
  }, [values]);

  const removeAll = useCallback(() => {
    try {
      for (const key in values) {
        window.localStorage.removeItem(key);
      }
      setValues(keys);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to remove all from localStorage'));
      console.error('Error removing all localStorage values:', err);
    }
  }, [values, keys]);

  return {
    values,
    updateValue,
    updateMultiple,
    removeValue,
    removeAll,
    isLoading,
    error,
  };
}

export { useLocalStorage, useLocalStorageState, useLocalStorageBatch };
export default useLocalStorage;
