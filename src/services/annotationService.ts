import { AnnotationEntry, AnnotationStatus, AnnotationFilter, AnnotationStats } from '../types/annotation.types';
import { storageService } from './storageService';

/**
 * Business logic and validation service for annotation entries
 * Provides high-level operations and validation rules
 */
class AnnotationService {
  /**
   * Initialize the annotation system with mock data if no data exists
   */
  async initializeWithMockData(generateMock: () => AnnotationEntry[]): Promise<void> {
    try {
      const existingEntries = await storageService.getAllEntries();

      if (existingEntries.length === 0) {
        console.log('No existing data found. Initializing with mock data...');
        const mockEntries = generateMock();
        await storageService.saveEntries(mockEntries);
        console.log(`Initialized with ${mockEntries.length} mock entries`);
      } else {
        console.log(`Found ${existingEntries.length} existing entries. Skipping initialization.`);
      }
    } catch (error) {
      console.error('Error initializing with mock data:', error);
      throw error;
    }
  }

  /**
   * Validates an annotation entry for completeness and correctness
   */
  validateEntry(entry: AnnotationEntry): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Required fields
    if (!entry.id || typeof entry.id !== 'string') {
      errors.push('Invalid or missing ID');
    }

    if (!entry.input_data || typeof entry.input_data !== 'string' || entry.input_data.trim() === '') {
      errors.push('Invalid or missing input data');
    }

    if (!entry.response || typeof entry.response !== 'string' || entry.response.trim() === '') {
      errors.push('Invalid or missing response');
    }

    // Optional but type-checked fields
    if (entry.edited_response && typeof entry.edited_response !== 'string') {
      errors.push('Invalid edited response type');
    }

    // Status validation
    if (!['pending', 'completed', 'deleted'].includes(entry.status)) {
      errors.push('Invalid status value');
    }

    // Timestamp validation
    if (!entry.last_modified || typeof entry.last_modified !== 'number' || entry.last_modified <= 0) {
      errors.push('Invalid last modified timestamp');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validates edited response content
   */
  validateEditedResponse(editedResponse: string, originalResponse: string): { valid: boolean; warnings: string[] } {
    const warnings: string[] = [];

    // Check if edited response is too similar to original
    if (editedResponse.trim() === originalResponse.trim()) {
      warnings.push('Edited response is identical to the original response');
    }

    // Check for empty response when marking as completed
    if (editedResponse.trim() === '') {
      warnings.push('Edited response is empty');
    }

    // Check for suspicious patterns
    if (editedResponse.length > 0 && editedResponse.length < 10) {
      warnings.push('Edited response seems too short');
    }

    // Check for potential formatting issues
    if (editedResponse.includes('[AUTO-GENERATED]') || editedResponse.includes('[PLACEHOLDER]')) {
      warnings.push('Edited response contains placeholder text');
    }

    return {
      valid: warnings.length === 0,
      warnings,
    };
  }

  /**
   * Filters and sorts annotation entries based on provided criteria
   */
  async filterEntries(entries: AnnotationEntry[], filter: AnnotationFilter): Promise<AnnotationEntry[]> {
    let filtered = [...entries];

    // Filter by status
    if (filter.status) {
      filtered = filtered.filter(entry => entry.status === filter.status);
    }

    // Filter by search query
    if (filter.searchQuery && filter.searchQuery.trim() !== '') {
      const query = filter.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(entry =>
        entry.input_data.toLowerCase().includes(query) ||
        entry.response.toLowerCase().includes(query) ||
        entry.edited_response.toLowerCase().includes(query) ||
        entry.id.toLowerCase().includes(query)
      );
    }

    // Sort by last modified (newest first)
    filtered.sort((a, b) => b.last_modified - a.last_modified);

    return filtered;
  }

  /**
   * Calculates statistics for a collection of annotation entries
   */
  calculateStats(entries: AnnotationEntry[]): AnnotationStats {
    const stats: AnnotationStats = {
      total: entries.length,
      pending: 0,
      completed: 0,
      deleted: 0,
      critical: 0,
    };

    for (const entry of entries) {
      stats[entry.status]++;
      if (entry.is_critical) {
        stats.critical++;
      }
    }

    return stats;
  }

  /**
   * Updates an entry's edited response with validation
   */
  async updateEditedResponse(entryId: string, editedResponse: string): Promise<{ success: boolean; warnings?: string[] }> {
    try {
      const entry = await storageService.getEntryById(entryId);
      if (!entry) {
        return { success: false, warnings: ['Entry not found'] };
      }

      // Validate the edited response
      const validation = this.validateEditedResponse(editedResponse, entry.response);

      // Update the entry
      entry.edited_response = editedResponse;

      // Auto-update status based on whether there's an edited response
      if (editedResponse.trim() !== '' && entry.status === 'pending') {
        entry.status = 'completed';
      } else if (editedResponse.trim() === '' && entry.status === 'completed') {
        entry.status = 'pending';
      }

      const saved = await storageService.saveEntry(entry);

      return {
        success: saved,
        warnings: validation.warnings,
      };
    } catch (error) {
      console.error('Error updating edited response:', error);
      return { success: false, warnings: ['Failed to save changes'] };
    }
  }

  /**
   * Marks an entry as critical or non-critical
   */
  async toggleCriticalStatus(entryId: string): Promise<boolean> {
    try {
      const entry = await storageService.getEntryById(entryId);
      if (!entry) {
        return false;
      }

      entry.is_critical = !entry.is_critical;
      return await storageService.saveEntry(entry);
    } catch (error) {
      console.error('Error toggling critical status:', error);
      return false;
    }
  }

  /**
   * Batch updates status for multiple entries
   */
  async batchUpdateStatus(entryIds: string[], status: AnnotationStatus): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const id of entryIds) {
      const result = await storageService.updateEntryStatus(id, status);
      if (result) {
        success++;
      } else {
        failed++;
      }
    }

    return { success, failed };
  }

  /**
   * Finds entries that need attention (critical items or items pending for too long)
   */
  async findEntriesNeedingAttention(): Promise<AnnotationEntry[]> {
    try {
      const allEntries = await storageService.getAllEntries();
      const now = Date.now();
      const pendingThreshold = 7 * 24 * 60 * 60 * 1000; // 7 days

      return allEntries.filter(entry => {
        // Critical items always need attention
        if (entry.is_critical) {
          return true;
        }

        // Items pending for more than threshold need attention
        if (entry.status === 'pending' && (now - entry.last_modified) > pendingThreshold) {
          return true;
        }

        return false;
      });
    } catch (error) {
      console.error('Error finding entries needing attention:', error);
      return [];
    }
  }

  /**
   * Searches entries by content similarity (simple keyword matching)
   */
  async searchEntries(query: string): Promise<AnnotationEntry[]> {
    try {
      if (!query.trim()) {
        return await storageService.getAllEntries();
      }

      const allEntries = await storageService.getAllEntries();
      const lowerQuery = query.toLowerCase().trim();

      return allEntries.filter(entry =>
        entry.input_data.toLowerCase().includes(lowerQuery) ||
        entry.response.toLowerCase().includes(lowerQuery) ||
        entry.edited_response.toLowerCase().includes(lowerQuery)
      );
    } catch (error) {
      console.error('Error searching entries:', error);
      return [];
    }
  }

  /**
   * Gets entries grouped by status for efficient filtering
   */
  async getEntriesByStatus(): Promise<Map<AnnotationStatus, AnnotationEntry[]>> {
    try {
      const allEntries = await storageService.getAllEntries();
      const grouped = new Map<AnnotationStatus, AnnotationEntry[]>();

      // Initialize map with all statuses
      grouped.set('pending', []);
      grouped.set('completed', []);
      grouped.set('deleted', []);

      // Group entries
      for (const entry of allEntries) {
        const statusEntries = grouped.get(entry.status) || [];
        statusEntries.push(entry);
        grouped.set(entry.status, statusEntries);
      }

      return grouped;
    } catch (error) {
      console.error('Error getting entries by status:', error);
      return new Map();
    }
  }

  /**
   * Cleans up deleted entries older than specified days
   */
  async cleanupOldDeletedEntries(daysOld: number = 30): Promise<number> {
    try {
      const allEntries = await storageService.getAllEntries();
      const cutoffTime = Date.now() - (daysOld * 24 * 60 * 60 * 1000);

      const entriesToKeep = allEntries.filter(entry => {
        // Keep if not deleted
        if (entry.status !== 'deleted') return true;

        // Keep if recently deleted
        if (entry.last_modified > cutoffTime) return true;

        // Remove old deleted entries
        return false;
      });

      const removedCount = allEntries.length - entriesToKeep.length;

      if (removedCount > 0) {
        await storageService.saveEntries(entriesToKeep);
        console.log(`Cleaned up ${removedCount} old deleted entries`);
      }

      return removedCount;
    } catch (error) {
      console.error('Error cleaning up old entries:', error);
      return 0;
    }
  }

  /**
   * Duplicates an entry with a new ID (useful for splitting annotations)
   */
  async duplicateEntry(entryId: string): Promise<AnnotationEntry | null> {
    try {
      const original = await storageService.getEntryById(entryId);
      if (!original) {
        return null;
      }

      const duplicate: AnnotationEntry = {
        ...original,
        id: `annotation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        last_modified: Date.now(),
        status: 'pending', // Reset to pending
        edited_response: '', // Clear edited response
      };

      await storageService.saveEntry(duplicate);
      return duplicate;
    } catch (error) {
      console.error('Error duplicating entry:', error);
      return null;
    }
  }

  /**
   * Merges multiple entries into one (useful for combining related annotations)
   */
  async mergeEntries(entryIds: string[]): Promise<AnnotationEntry | null> {
    try {
      if (entryIds.length === 0) {
        return null;
      }

      const entries = await Promise.all(
        entryIds.map(id => storageService.getEntryById(id))
      );

      const validEntries = entries.filter((entry): entry is AnnotationEntry => entry !== null);

      if (validEntries.length === 0) {
        return null;
      }

      const merged: AnnotationEntry = {
        id: `annotation-${Date.now()}-merged`,
        input_data: validEntries.map(e => e.input_data).join('\n\n---\n\n'),
        response: validEntries.map(e => e.response).join('\n\n---\n\n'),
        edited_response: '',
        status: 'pending',
        last_modified: Date.now(),
        is_critical: validEntries.some(e => e.is_critical),
      };

      await storageService.saveEntry(merged);

      // Mark original entries as deleted
      for (const entryId of entryIds) {
        await storageService.updateEntryStatus(entryId, 'deleted');
      }

      return merged;
    } catch (error) {
      console.error('Error merging entries:', error);
      return null;
    }
  }
}

// Export singleton instance
export const annotationService = new AnnotationService();
export default annotationService;
