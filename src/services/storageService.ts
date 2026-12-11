import { AnnotationEntry, StorageData, AnnotationStatus } from '../types/annotation.types';

/**
 * Storage key for localStorage persistence
 */
const STORAGE_KEY = 'llm-annotation-platform-data';
const STORAGE_VERSION = '1.0';

/**
 * Maximum number of entries to prevent localStorage overflow
 * localStorage has a limit of ~5MB, so we need to be careful
 */
const MAX_ENTRIES = 5000;

/**
 * Storage service for managing annotation data persistence
 * Provides a clean abstraction over localStorage with error handling and validation
 */
class StorageService {
  private cache: Map<string, AnnotationEntry> | null = null;
  private lastFetch: number = 0;
  private readonly CACHE_DURATION = 1000; // Cache for 1 second

  /**
   * Retrieves all annotation entries from localStorage
   * Uses in-memory caching for performance optimization
   */
  async getAllEntries(): Promise<AnnotationEntry[]> {
    try {
      // Use cache if available and fresh
      if (this.cache && Date.now() - this.lastFetch < this.CACHE_DURATION) {
        return Array.from(this.cache.values());
      }

      const data = this.getRawStorageData();
      if (!data) {
        return [];
      }

      // Update cache
      this.cache = new Map(data.entries.map(entry => [entry.id, entry]));
      this.lastFetch = Date.now();

      return data.entries;
    } catch (error) {
      console.error('Error retrieving entries from storage:', error);
      return [];
    }
  }

  /**
   * Gets a single entry by ID
   */
  async getEntryById(id: string): Promise<AnnotationEntry | null> {
    try {
      // Try cache first
      if (this.cache?.has(id)) {
        return this.cache.get(id)!;
      }

      const entries = await this.getAllEntries();
      return entries.find(entry => entry.id === id) || null;
    } catch (error) {
      console.error(`Error retrieving entry ${id}:`, error);
      return null;
    }
  }

  /**
   * Saves or updates a single annotation entry
   * Updates the last_modified timestamp automatically
   */
  async saveEntry(entry: AnnotationEntry): Promise<boolean> {
    try {
      const entries = await this.getAllEntries();
      const existingIndex = entries.findIndex(e => e.id === entry.id);

      // Update timestamp
      const updatedEntry: AnnotationEntry = {
        ...entry,
        last_modified: Date.now(),
      };

      if (existingIndex >= 0) {
        entries[existingIndex] = updatedEntry;
      } else {
        // Prevent exceeding max entries
        if (entries.length >= MAX_ENTRIES) {
          console.warn(`Maximum entries limit (${MAX_ENTRIES}) reached. Cannot add new entry.`);
          return false;
        }
        entries.push(updatedEntry);
      }

      return this.saveAllEntries(entries);
    } catch (error) {
      console.error('Error saving entry:', error);
      return false;
    }
  }

  /**
   * Saves multiple entries in a single batch operation
   * More efficient than calling saveEntry multiple times
   */
  async saveEntries(entries: AnnotationEntry[]): Promise<boolean> {
    try {
      // Prevent exceeding max entries
      if (entries.length > MAX_ENTRIES) {
        console.warn(`Truncating entries to maximum limit of ${MAX_ENTRIES}`);
        entries = entries.slice(0, MAX_ENTRIES);
      }

      return this.saveAllEntries(entries);
    } catch (error) {
      console.error('Error saving entries:', error);
      return false;
    }
  }

  /**
   * Deletes a single entry by ID
   */
  async deleteEntry(id: string): Promise<boolean> {
    try {
      const entries = await this.getAllEntries();
      const filteredEntries = entries.filter(entry => entry.id !== id);

      if (filteredEntries.length === entries.length) {
        console.warn(`Entry ${id} not found for deletion`);
        return false;
      }

      return this.saveAllEntries(filteredEntries);
    } catch (error) {
      console.error(`Error deleting entry ${id}:`, error);
      return false;
    }
  }

  /**
   * Updates the status of an entry
   */
  async updateEntryStatus(id: string, status: AnnotationStatus): Promise<boolean> {
    try {
      const entry = await this.getEntryById(id);
      if (!entry) {
        console.warn(`Entry ${id} not found for status update`);
        return false;
      }

      entry.status = status;
      return this.saveEntry(entry);
    } catch (error) {
      console.error(`Error updating status for entry ${id}:`, error);
      return false;
    }
  }

  /**
   * Clears all annotation data from localStorage
   */
  async clearAll(): Promise<boolean> {
    try {
      localStorage.removeItem(STORAGE_KEY);
      this.cache = null;
      this.lastFetch = 0;
      console.log('All annotation data cleared');
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  }

  /**
   * Exports all data as JSON string
   */
  async exportData(): Promise<string> {
    try {
      const entries = await this.getAllEntries();
      const data: StorageData = {
        entries,
        version: STORAGE_VERSION,
        lastSaved: Date.now(),
      };
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  }

  /**
   * Imports data from JSON string
   */
  async importData(jsonString: string): Promise<boolean> {
    try {
      const data: StorageData = JSON.parse(jsonString);

      // Validate data structure
      if (!data.entries || !Array.isArray(data.entries)) {
        throw new Error('Invalid data format: missing entries array');
      }

      return this.saveAllEntries(data.entries);
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }

  /**
   * Gets storage usage statistics
   */
  async getStorageStats(): Promise<{ used: number; total: number; percentage: number }> {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      const used = data ? new Blob([data]).size : 0;
      const total = 5 * 1024 * 1024; // ~5MB typical limit
      const percentage = (used / total) * 100;

      return { used, total, percentage };
    } catch (error) {
      console.error('Error getting storage stats:', error);
      return { used: 0, total: 5 * 1024 * 1024, percentage: 0 };
    }
  }

  /**
   * Private method to retrieve raw storage data
   */
  private getRawStorageData(): StorageData | null {
    try {
      const dataStr = localStorage.getItem(STORAGE_KEY);
      if (!dataStr) {
        return null;
      }

      const data: StorageData = JSON.parse(dataStr);

      // Validate version compatibility
      if (data.version !== STORAGE_VERSION) {
        console.warn(`Storage version mismatch. Expected ${STORAGE_VERSION}, got ${data.version}`);
        // You could implement migration logic here
      }

      return data;
    } catch (error) {
      console.error('Error parsing storage data:', error);
      return null;
    }
  }

  /**
   * Private method to save all entries to localStorage
   * Invalidates cache and updates timestamp
   */
  private saveAllEntries(entries: AnnotationEntry[]): boolean {
    try {
      const data: StorageData = {
        entries,
        version: STORAGE_VERSION,
        lastSaved: Date.now(),
      };

      const dataStr = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, dataStr);

      // Invalidate cache
      this.cache = new Map(entries.map(entry => [entry.id, entry]));
      this.lastFetch = Date.now();

      return true;
    } catch (error) {
      console.error('Error saving to localStorage:', error);

      // Check if we're over quota
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.error('localStorage quota exceeded. Try clearing some data or reducing entry count.');
      }

      return false;
    }
  }

  /**
   * Clears the internal cache
   * Useful when data might have been modified externally
   */
  clearCache(): void {
    this.cache = null;
    this.lastFetch = 0;
  }
}

// Export singleton instance
export const storageService = new StorageService();
export default storageService;
