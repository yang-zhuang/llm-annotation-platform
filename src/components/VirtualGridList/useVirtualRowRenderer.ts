import { useCallback, useRef, useEffect } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

/**
 * Configuration for virtual row renderer
 */
interface VirtualRowRendererConfig {
  /** Total number of rows */
  count: number;
  /** Estimated height of each row in pixels */
  estimateSize?: () => number;
  /** Number of extra rows to render above/below viewport */
  overscan?: number;
  /** Parent container ref */
  parentRef: React.RefObject<HTMLDivElement>;
  /** Callback when row range changes */
  onRangeChange?: (startIndex: number, endIndex: number) => void;
}

/**
 * Custom hook for virtual row rendering
 * Provides efficient scrolling with @tanstack/react-virtual
 *
 * @param config - Virtual row renderer configuration
 * @returns Object containing virtual row instance and helper functions
 *
 * @example
 * ```tsx
 * const parentRef = useRef<HTMLDivElement>(null);
 * const virtualizer = useVirtualRowRenderer({
 *   count: entries.length,
 *   estimateSize: () => 200,
 *   overscan: 5,
 *   parentRef,
 *   onRangeChange: (start, end) => console.log(`Rendering ${start} to ${end}`)
 * });
 * ```
 */
export function useVirtualRowRenderer(config: VirtualRowRendererConfig) {
  const {
    count,
    estimateSize = () => 200,
    overscan = 5,
    parentRef,
    onRangeChange,
  } = config;

  const previousRangeRef = useRef<{ start: number; end: number } | null>(null);

  // Create virtualizer instance
  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => parentRef.current,
    estimateSize,
    overscan,
  });

  // Notify parent of range changes
  useEffect(() => {
    const range = virtualizer.range;
    if (range && onRangeChange) {
      const currentRange = { start: range.startIndex, end: range.endIndex };

      // Only call callback if range actually changed
      if (
        !previousRangeRef.current ||
        previousRangeRef.current.start !== currentRange.start ||
        previousRangeRef.current.end !== currentRange.end
      ) {
        onRangeChange(currentRange.start, currentRange.end);
        previousRangeRef.current = currentRange;
      }
    }
  }, [virtualizer.range, onRangeChange]);

  // Get virtual rows to render
  const virtualRows = virtualizer.getVirtualItems();

  /**
   * Scroll to a specific index
   */
  const scrollToIndex = useCallback(
    (index: number) => {
      virtualizer.scrollToIndex(index, { align: 'auto' });
    },
    [virtualizer]
  );

  /**
   * Scroll to a specific offset
   */
  const scrollToOffset = useCallback(
    (offset: number) => {
      parentRef.current?.scrollTo({
        top: offset,
        behavior: 'smooth',
      });
    },
    [parentRef]
  );

  /**
   * Get the total height of all rows
   */
  const getTotalSize = useCallback(() => {
    return virtualizer.getTotalSize();
  }, [virtualizer]);

  /**
   * Get the current scroll offset
   */
  const getScrollOffset = useCallback(() => {
    return parentRef.current?.scrollTop || 0;
  }, [parentRef]);

  /**
   * Check if a specific index is currently in view
   */
  const isIndexInView = useCallback(
    (index: number) => {
      const range = virtualizer.range;
      if (!range) return false;
      return index >= range.startIndex && index <= range.endIndex;
    },
    [virtualizer]
  );

  /**
   * Measure and update the size of a specific row
   */
  const measureRow = useCallback(
    (index: number) => {
      // This will be called when the element ref is available
      // The actual measurement is handled by the virtualizer
      console.log(`Measuring row at index ${index}`);
    },
    []
  );

  /**
   * Get statistics about the virtual rendering
   */
  const getStats = useCallback(() => {
    const range = virtualizer.range;
    return {
      totalRows: count,
      renderedRows: virtualRows.length,
      startIndex: range?.startIndex || 0,
      endIndex: range?.endIndex || 0,
      totalHeight: virtualizer.getTotalSize(),
      scrollTop: getScrollOffset(),
    };
  }, [count, virtualRows.length, virtualizer, getScrollOffset]);

  return {
    // Core virtualizer instance
    virtualizer,
    virtualRows,

    // Helper functions
    scrollToIndex,
    scrollToOffset,
    getTotalSize,
    getScrollOffset,
    isIndexInView,
    measureRow,
    getStats,

    // Performance metrics
    renderedCount: virtualRows.length,
    totalCount: count,
  };
}

/**
 * Extended virtual row renderer with additional features
 */
interface ExtendedVirtualRowRendererConfig extends VirtualRowRendererConfig {
  /** Enable dynamic row height measurement */
  enableDynamicSizing?: boolean;
  /** Minimum row height */
  minRowHeight?: number;
  /** Maximum row height */
  maxRowHeight?: number;
  /** Row resize observer callback */
  onRowResize?: (index: number, newHeight: number) => void;
}

export function useExtendedVirtualRowRenderer(
  config: ExtendedVirtualRowRendererConfig
) {
  const {
    enableDynamicSizing = true,
    minRowHeight = 100,
    maxRowHeight = 500,
    onRowResize,
    ...baseConfig
  } = config;

  const baseRenderer = useVirtualRowRenderer(baseConfig);
  const rowMeasurementsRef = useRef<Map<number, number>>(new Map());

  /**
   * Get the estimated size for a specific row
   */
  const getRowSize = useCallback(
    (index: number): number => {
      if (enableDynamicSizing) {
        const measuredSize = rowMeasurementsRef.current.get(index);
        if (measuredSize) {
          return Math.max(minRowHeight, Math.min(maxRowHeight, measuredSize));
        }
      }
      return baseConfig.estimateSize?.() || 200;
    },
    [enableDynamicSizing, minRowHeight, maxRowHeight, baseConfig.estimateSize]
  );

  /**
   * Update row measurement
   */
  const updateRowMeasurement = useCallback(
    (index: number, height: number) => {
      const clampedHeight = Math.max(minRowHeight, Math.min(maxRowHeight, height));
      const previousHeight = rowMeasurementsRef.current.get(index);

      if (previousHeight !== clampedHeight) {
        rowMeasurementsRef.current.set(index, clampedHeight);
        onRowResize?.(index, clampedHeight);
      }
    },
    [minRowHeight, maxRowHeight, onRowResize]
  );

  /**
   * Set up resize observer for a row element
   */
  const observeRowResize = useCallback(
    (index: number, element: HTMLElement | null) => {
      if (!element || !enableDynamicSizing) return;

      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const newHeight = entry.contentRect.height;
          updateRowMeasurement(index, newHeight);
        }
      });

      resizeObserver.observe(element);

      // Return cleanup function
      return () => {
        resizeObserver.disconnect();
      };
    },
    [enableDynamicSizing, updateRowMeasurement]
  );

  return {
    ...baseRenderer,

    // Extended features
    getRowSize,
    updateRowMeasurement,
    observeRowResize,

    // Measurement cache
    rowMeasurements: rowMeasurementsRef.current,
  };
}

export default useVirtualRowRenderer;
