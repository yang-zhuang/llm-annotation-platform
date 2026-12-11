import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Keyboard navigation configuration options
 */
interface KeyboardNavigationOptions {
  /** Enable/disable keyboard navigation */
  enabled?: boolean;
  /** Function to call when navigation occurs */
  onNavigate?: (direction: 'up' | 'down' | 'left' | 'right') => void;
  /** Function to call when Enter is pressed */
  onEnter?: () => void;
  /** Function to call when Escape is pressed */
  onEscape?: () => void;
  /** Function to call when a specific key is pressed */
  onKeyPress?: (key: string) => void;
  /** Custom key mappings */
  keyMap?: Record<string, string>;
  /** Prevent default browser behavior for specified keys */
  preventDefault?: boolean;
}

/**
 * Custom hook for keyboard navigation
 * Provides arrow key navigation, Enter/Escape handlers, and custom key bindings
 *
 * @param options - Configuration options for keyboard navigation
 * @returns Object containing navigation state and methods
 *
 * @example
 * ```tsx
 * const {
 *   focusedIndex,
 *   setFocusedIndex,
 *   focusNext,
 *   focusPrevious,
 *   resetFocus
 * } = useKeyboardNavigation({
 *   onNavigate: (direction) => console.log('Navigating:', direction),
 *   onEnter: () => console.log('Enter pressed'),
 *   onEscape: () => console.log('Escape pressed'),
 *   itemCount: 100
 * });
 * ```
 */
function useKeyboardNavigation(options: KeyboardNavigationOptions = {}) {
  const {
    enabled = true,
    onNavigate,
    onEnter,
    onEscape,
    onKeyPress,
    keyMap = {},
    preventDefault = true,
  } = options;

  const [focusedIndex, setFocusedIndex] = useState(0);
  const itemCountRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  /**
   * Navigate to the next item
   */
  const focusNext = useCallback(() => {
    setFocusedIndex(prev => {
      const nextIndex = prev + 1;
      if (itemCountRef.current > 0 && nextIndex >= itemCountRef.current) {
        return 0; // Wrap to beginning
      }
      return nextIndex;
    });
    onNavigate?.('down');
  }, [onNavigate]);

  /**
   * Navigate to the previous item
   */
  const focusPrevious = useCallback(() => {
    setFocusedIndex(prev => {
      const prevIndex = prev - 1;
      if (prevIndex < 0) {
        return Math.max(0, itemCountRef.current - 1); // Wrap to end
      }
      return prevIndex;
    });
    onNavigate?.('up');
  }, [onNavigate]);

  /**
   * Reset focus to the first item
   */
  const resetFocus = useCallback(() => {
    setFocusedIndex(0);
    containerRef.current?.focus();
  }, []);

  /**
   * Focus a specific item by index
   */
  const focusIndex = useCallback((index: number) => {
    if (index >= 0 && index < itemCountRef.current) {
      setFocusedIndex(index);
    }
  }, []);

  /**
   * Handle keyboard events
   */
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      const target = event.target as HTMLElement;
      // Ignore if typing in an input/textarea
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        // Still allow Escape to work
        if (event.key === 'Escape' && onEscape) {
          event.preventDefault();
          onEscape();
          target.blur();
        }
        return;
      }

      // Map custom keys
      const customAction = keyMap[event.key];
      if (customAction && onKeyPress) {
        if (preventDefault) event.preventDefault();
        onKeyPress(customAction);
        return;
      }

      switch (event.key) {
        case 'ArrowDown':
        case 'j':
          if (preventDefault) event.preventDefault();
          focusNext();
          break;

        case 'ArrowUp':
        case 'k':
          if (preventDefault) event.preventDefault();
          focusPrevious();
          break;

        case 'ArrowLeft':
        case 'h':
          if (preventDefault) event.preventDefault();
          onNavigate?.('left');
          break;

        case 'ArrowRight':
        case 'l':
          if (preventDefault) event.preventDefault();
          onNavigate?.('right');
          break;

        case 'Enter':
          if (preventDefault) event.preventDefault();
          onEnter?.();
          break;

        case 'Escape':
          if (preventDefault) event.preventDefault();
          onEscape?.();
          break;

        case 'Home':
          if (preventDefault) event.preventDefault();
          setFocusedIndex(0);
          break;

        case 'End':
          if (preventDefault) event.preventDefault();
          setFocusedIndex(Math.max(0, itemCountRef.current - 1));
          break;

        case 'PageDown':
          if (preventDefault) event.preventDefault();
          setFocusedIndex(prev => Math.min(prev + 10, itemCountRef.current - 1));
          break;

        case 'PageUp':
          if (preventDefault) event.preventDefault();
          setFocusedIndex(prev => Math.max(prev - 10, 0));
          break;

        default:
          if (onKeyPress) {
            onKeyPress(event.key);
          }
          break;
      }
    },
    [
      enabled,
      focusNext,
      focusPrevious,
      onNavigate,
      onEnter,
      onEscape,
      onKeyPress,
      keyMap,
      preventDefault,
    ]
  );

  /**
   * Set up keyboard event listeners
   */
  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, handleKeyDown]);

  /**
   * Scroll focused item into view
   */
  useEffect(() => {
    if (focusedIndex >= 0 && containerRef.current) {
      const focusedElement = containerRef.current.children[focusedIndex] as HTMLElement;
      if (focusedElement) {
        focusedElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    }
  }, [focusedIndex]);

  return {
    // State
    focusedIndex,
    setFocusedIndex,

    // Actions
    focusNext,
    focusPrevious,
    focusIndex,
    resetFocus,

    // Refs
    containerRef,

    // Configuration
    setItemCount: (count: number) => {
      itemCountRef.current = count;
    },
  };
}

/**
 * Extended keyboard navigation hook with additional features
 * Includes column navigation, multi-selection, and action shortcuts
 */
interface ExtendedKeyboardNavigationOptions extends KeyboardNavigationOptions {
  /** Number of columns for horizontal navigation */
  columnCount?: number;
  /** Enable multi-selection with Shift key */
  enableMultiSelect?: boolean;
  /** Function to call when multi-selection occurs */
  onMultiSelect?: (indices: number[]) => void;
}

function useExtendedKeyboardNavigation(options: ExtendedKeyboardNavigationOptions = {}) {
  const {
    columnCount = 3,
    enableMultiSelect = false,
    onMultiSelect,
    ...baseOptions
  } = options;

  const baseNavigation = useKeyboardNavigation(baseOptions);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const lastSelectedIndexRef = useRef<number>(0);

  /**
   * Navigate with column awareness
   */
  const navigateWithColumns = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    const { focusedIndex, setFocusedIndex } = baseNavigation;
    const currentIndex = focusedIndex;

    switch (direction) {
      case 'up':
        baseNavigation.focusPrevious();
        break;

      case 'down':
        baseNavigation.focusNext();
        break;

      case 'left':
        setFocusedIndex(Math.max(0, currentIndex - 1));
        break;

      case 'right':
        setFocusedIndex(currentIndex + 1);
        break;
    }
  }, [baseNavigation]);

  /**
   * Handle multi-selection with Shift key
   */
  const handleMultiSelect = useCallback((event: KeyboardEvent) => {
    if (!enableMultiSelect) return;

    const currentIndex = baseNavigation.focusedIndex;

    if (event.shiftKey) {
      // Select range from last selected to current
      const start = Math.min(lastSelectedIndexRef.current, currentIndex);
      const end = Math.max(lastSelectedIndexRef.current, currentIndex);
      const newSelection = new Set(selectedIndices);

      for (let i = start; i <= end; i++) {
        newSelection.add(i);
      }

      setSelectedIndices(newSelection);
      onMultiSelect?.(Array.from(newSelection));
    } else {
      // Single selection
      lastSelectedIndexRef.current = currentIndex;
      setSelectedIndices(new Set([currentIndex]));
      onMultiSelect?.([currentIndex]);
    }
  }, [enableMultiSelect, selectedIndices, baseNavigation.focusedIndex, onMultiSelect]);

  return {
    ...baseNavigation,

    // Extended functionality
    selectedIndices: Array.from(selectedIndices),
    setSelectedIndices: (indices: number[]) => setSelectedIndices(new Set(indices)),
    clearSelection: () => setSelectedIndices(new Set()),
    toggleSelection: (index: number) => {
      const newSelection = new Set(selectedIndices);
      if (newSelection.has(index)) {
        newSelection.delete(index);
      } else {
        newSelection.add(index);
      }
      setSelectedIndices(newSelection);
      onMultiSelect?.(Array.from(newSelection));
    },

    // Column-aware navigation
    navigateWithColumns,

    // Multi-selection handler
    handleMultiSelect,
  };
}

export { useKeyboardNavigation, useExtendedKeyboardNavigation };
export default useKeyboardNavigation;
