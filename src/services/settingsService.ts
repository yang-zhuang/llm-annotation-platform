import { HighlightConfig } from '../types/annotation.types';
import { DEFAULT_HIGHLIGHT_CONFIG } from '../utils/highlightUtils';

/**
 * Storage keys for settings persistence
 */
const STORAGE_KEYS = {
  HIGHLIGHT_CONFIG: 'llm_annotation_highlight_config',
  HIGHLIGHT_ENABLED: 'llm_annotation_highlight_enabled',
  SETTINGS_VERSION: 'llm_annotation_settings_version',
} as const;

/**
 * Current settings version for migration handling
 */
const CURRENT_SETTINGS_VERSION = '1.0.0';

/**
 * Check if localStorage is available
 */
function isLocalStorageAvailable(): boolean {
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    console.warn('localStorage is not available:', e);
    return false;
  }
}

/**
 * Load highlight settings from localStorage
 * @returns Highlight config or default config if not found/error
 */
export function loadHighlightSettings(): {
  config: HighlightConfig;
  enabled: boolean;
} {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage unavailable, using default settings');
    return {
      config: DEFAULT_HIGHLIGHT_CONFIG,
      enabled: false,
    };
  }

  try {
    const storedConfig = localStorage.getItem(STORAGE_KEYS.HIGHLIGHT_CONFIG);
    const storedEnabled = localStorage.getItem(STORAGE_KEYS.HIGHLIGHT_ENABLED);

    const config = storedConfig
      ? { ...DEFAULT_HIGHLIGHT_CONFIG, ...JSON.parse(storedConfig) }
      : DEFAULT_HIGHLIGHT_CONFIG;

    const enabled = storedEnabled ? JSON.parse(storedEnabled) : false;

    return { config, enabled };
  } catch (error) {
    console.error('Failed to load highlight settings:', error);
    return {
      config: DEFAULT_HIGHLIGHT_CONFIG,
      enabled: false,
    };
  }
}

/**
 * Save highlight settings to localStorage
 * @param config - Highlight configuration to save
 * @returns true if successful, false otherwise
 */
export function saveHighlightSettings(config: HighlightConfig): boolean {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage unavailable, settings not saved');
    return false;
  }

  try {
    localStorage.setItem(STORAGE_KEYS.HIGHLIGHT_CONFIG, JSON.stringify(config));
    localStorage.setItem(STORAGE_KEYS.SETTINGS_VERSION, CURRENT_SETTINGS_VERSION);
    return true;
  } catch (error) {
    console.error('Failed to save highlight settings:', error);
    return false;
  }
}

/**
 * Save highlight enabled state to localStorage
 * @param enabled - Whether highlighting is enabled
 * @returns true if successful, false otherwise
 */
export function saveHighlightEnabled(enabled: boolean): boolean {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage unavailable, setting not saved');
    return false;
  }

  try {
    localStorage.setItem(STORAGE_KEYS.HIGHLIGHT_ENABLED, JSON.stringify(enabled));
    return true;
  } catch (error) {
    console.error('Failed to save highlight enabled state:', error);
    return false;
  }
}

/**
 * Reset all highlight settings to defaults
 * @returns true if successful, false otherwise
 */
export function resetHighlightSettings(): boolean {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage unavailable, settings not reset');
    return false;
  }

  try {
    localStorage.removeItem(STORAGE_KEYS.HIGHLIGHT_CONFIG);
    localStorage.removeItem(STORAGE_KEYS.HIGHLIGHT_ENABLED);
    localStorage.setItem(STORAGE_KEYS.SETTINGS_VERSION, CURRENT_SETTINGS_VERSION);
    return true;
  } catch (error) {
    console.error('Failed to reset highlight settings:', error);
    return false;
  }
}

/**
 * Clear all settings data from localStorage
 * @returns true if successful, false otherwise
 */
export function clearAllSettings(): boolean {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage unavailable, settings not cleared');
    return false;
  }

  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    return true;
  } catch (error) {
    console.error('Failed to clear settings:', error);
    return false;
  }
}

/**
 * Get current settings version
 * @returns Current version string or null if not found
 */
export function getSettingsVersion(): string | null {
  if (!isLocalStorageAvailable()) {
    return null;
  }

  try {
    return localStorage.getItem(STORAGE_KEYS.SETTINGS_VERSION);
  } catch (error) {
    console.error('Failed to get settings version:', error);
    return null;
  }
}

/**
 * Settings service object for convenient imports
 */
export const settingsService = {
  loadHighlightSettings,
  saveHighlightSettings,
  saveHighlightEnabled,
  resetHighlightSettings,
  clearAllSettings,
  getSettingsVersion,
};
