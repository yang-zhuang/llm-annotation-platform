import { useState, useEffect, useCallback, useMemo } from 'react';
import { AnnotationEntry, AnnotationFilter, AnnotationStats, AnnotationStatus } from '../types/annotation.types';
import { storageService } from '../services/storageService';
import { annotationService } from '../services/annotationService';
import { useDebounce } from './useDebounce';

/**
 * Main data management hook for annotation entries
 * Provides comprehensive state management for the annotation platform
 *
 * @returns Object containing annotation state and operations
 *
 * @example
 * ```tsx
 * const {
 *   entries,
 *   filteredEntries,
 *   stats,
 *   isLoading,
 *   error,
 *   updateEntry,
 *   deleteEntry,
 *   filterEntries
 * } = useAnnotationData();
 * ```
 */
function useAnnotationData() {
  const [entries, setEntries] = useState<AnnotationEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<AnnotationEntry[]>([]);
  const [filter, setFilter] = useState<AnnotationFilter>({});
  const [stats, setStats] = useState<AnnotationStats>({
    total: 0,
    pending: 0,
    completed: 0,
    deleted: 0,
    critical: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Debounce filter to prevent excessive recomputations
  const debouncedFilter = useDebounce(filter, 150);

  /**
   * Load all entries from storage
   */
  const loadEntries = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const allEntries = await storageService.getAllEntries();
      setEntries(allEntries);

      // Calculate initial stats
      const initialStats = annotationService.calculateStats(allEntries);
      setStats(initialStats);

      // Apply initial filter
      const initialFiltered = await annotationService.filterEntries(allEntries, debouncedFilter);
      setFilteredEntries(initialFiltered);
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('Failed to load entries');
      setError(errorObj);
      console.error('Error loading entries:', err);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedFilter]);

  /**
   * Initialize data on mount
   */
  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  /**
   * Apply filter whenever debounced filter changes
   */
  useEffect(() => {
    const applyFilter = async () => {
      if (entries.length === 0) return;

      try {
        const newFiltered = await annotationService.filterEntries(entries, debouncedFilter);
        setFilteredEntries(newFiltered);
      } catch (err) {
        console.error('Error applying filter:', err);
      }
    };

    applyFilter();
  }, [entries, debouncedFilter]);

  /**
   * Update a single entry
   */
  const updateEntry = useCallback(async (entryId: string, updates: Partial<AnnotationEntry>): Promise<boolean> => {
    try {
      setError(null);

      const existingEntry = await storageService.getEntryById(entryId);
      if (!existingEntry) {
        throw new Error(`Entry ${entryId} not found`);
      }

      const updatedEntry: AnnotationEntry = {
        ...existingEntry,
        ...updates,
        last_modified: Date.now(),
      };

      // Validate entry
      const validation = annotationService.validateEntry(updatedEntry);
      if (!validation.valid) {
        throw new Error(`Invalid entry: ${validation.errors.join(', ')}`);
      }

      const saved = await storageService.saveEntry(updatedEntry);
      if (!saved) {
        throw new Error('Failed to save entry to storage');
      }

      // Update local state
      setEntries(prevEntries =>
        prevEntries.map(entry =>
          entry.id === entryId ? updatedEntry : entry
        )
      );

      return true;
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('Failed to update entry');
      setError(errorObj);
      console.error('Error updating entry:', err);
      return false;
    }
  }, []);

  /**
   * Update edited response with validation
   */
  const updateEditedResponse = useCallback(async (entryId: string, editedResponse: string): Promise<{ success: boolean; warnings?: string[] }> => {
    try {
      setError(null);

      const result = await annotationService.updateEditedResponse(entryId, editedResponse);

      if (result.success) {
        // Update local state to reflect changes
        const entry = await storageService.getEntryById(entryId);
        if (entry) {
          setEntries(prevEntries =>
            prevEntries.map(e =>
              e.id === entryId ? entry : e
            )
          );
        }
      }

      return result;
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('Failed to update edited response');
      setError(errorObj);
      return { success: false, warnings: [errorObj.message] };
    }
  }, []);

  /**
   * Delete an entry (marks as deleted)
   */
  const deleteEntry = useCallback(async (entryId: string): Promise<boolean> => {
    try {
      setError(null);

      const success = await storageService.updateEntryStatus(entryId, 'deleted');
      if (!success) {
        throw new Error('Failed to delete entry');
      }

      // Update local state
      setEntries(prevEntries =>
        prevEntries.map(entry =>
          entry.id === entryId ? { ...entry, status: 'deleted' as const } : entry
        )
      );

      return true;
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('Failed to delete entry');
      setError(errorObj);
      console.error('Error deleting entry:', err);
      return false;
    }
  }, []);

  /**
   * Permanently remove an entry
   */
  const removeEntry = useCallback(async (entryId: string): Promise<boolean> => {
    try {
      setError(null);

      const success = await storageService.deleteEntry(entryId);
      if (!success) {
        throw new Error('Failed to remove entry');
      }

      // Update local state
      setEntries(prevEntries =>
        prevEntries.filter(entry => entry.id !== entryId)
      );

      return true;
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('Failed to remove entry');
      setError(errorObj);
      console.error('Error removing entry:', err);
      return false;
    }
  }, []);

  /**
   * Update entry status
   */
  const updateEntryStatus = useCallback(async (entryId: string, status: AnnotationStatus): Promise<boolean> => {
    try {
      setError(null);

      const success = await storageService.updateEntryStatus(entryId, status);
      if (!success) {
        throw new Error('Failed to update status');
      }

      // Update local state
      setEntries(prevEntries =>
        prevEntries.map(entry =>
          entry.id === entryId ? { ...entry, status } : entry
        )
      );

      return true;
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('Failed to update status');
      setError(errorObj);
      console.error('Error updating status:', err);
      return false;
    }
  }, []);

  /**
   * Toggle critical status
   */
  const toggleCritical = useCallback(async (entryId: string): Promise<boolean> => {
    try {
      setError(null);

      const success = await annotationService.toggleCriticalStatus(entryId);
      if (!success) {
        throw new Error('Failed to toggle critical status');
      }

      // Update local state
      setEntries(prevEntries =>
        prevEntries.map(entry => {
          if (entry.id === entryId) {
            return { ...entry, is_critical: !entry.is_critical };
          }
          return entry;
        })
      );

      return true;
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('Failed to toggle critical status');
      setError(errorObj);
      console.error('Error toggling critical status:', err);
      return false;
    }
  }, []);

  /**
   * Filter entries by criteria
   */
  const filterEntries = useCallback(async (newFilter: AnnotationFilter) => {
    setFilter(newFilter);
  }, []);

  /**
   * Search entries by query
   */
  const searchEntries = useCallback(async (query: string) => {
    setFilter({ searchQuery: query });
  }, []);

  /**
   * Clear all filters
   */
  const clearFilters = useCallback(() => {
    setFilter({});
  }, []);

  /**
   * Refresh all data from storage
   */
  const refresh = useCallback(async () => {
    await loadEntries();
  }, [loadEntries]);

  /**
   * Calculate statistics from current entries
   */
  useEffect(() => {
    const newStats = annotationService.calculateStats(entries);
    setStats(newStats);
  }, [entries]);

  /**
   * Memoized computed values for performance
   */
  const computedValues = useMemo(() => {
    return {
      pendingCount: stats.pending,
      completedCount: stats.completed,
      deletedCount: stats.deleted,
      criticalCount: stats.critical,
      completionRate: stats.total > 0 ? (stats.completed / (stats.total - stats.deleted)) * 100 : 0,
    };
  }, [stats]);

  return {
    // State
    entries,
    filteredEntries,
    stats,
    isLoading,
    error,
    filter,
    computedValues,

    // Operations
    updateEntry,
    updateEditedResponse,
    deleteEntry,
    removeEntry,
    updateEntryStatus,
    toggleCritical,
    filterEntries,
    searchEntries,
    clearFilters,
    refresh,

    // Utility
    hasError: error !== null,
    isEmpty: entries.length === 0,
  };
}

export default useAnnotationData;
export { useAnnotationData };
