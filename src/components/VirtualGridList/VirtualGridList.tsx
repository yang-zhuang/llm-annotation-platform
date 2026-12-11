import React, { useRef, useEffect, useCallback } from 'react';
import { useVirtualRowRenderer } from './useVirtualRowRenderer';

/**
 * VirtualGridList component properties
 */
interface VirtualGridListProps<T> {
  /** Array of items to render */
  items: T[];
  /** Unique key selector for items */
  getKey: (item: T, index: number) => string;
  /** Render function for each item */
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Estimated height of each row in pixels */
  estimateSize?: () => number;
  /** Number of extra rows to render above/below viewport */
  overscan?: number;
  /** Optional CSS class */
  className?: string;
  /** Optional container style */
  style?: React.CSSProperties;
  /** Callback when visible range changes */
  onRangeChange?: (startIndex: number, endIndex: number) => void;
  /** Callback when scroll position changes */
  onScroll?: (scrollTop: number) => void;
  /** Enable dynamic row sizing */
  enableDynamicSizing?: boolean;
  /** Minimum row height */
  minRowHeight?: number;
  /** Maximum row height */
  maxRowHeight?: number;
  /** Initial scroll index */
  initialScrollIndex?: number;
  /** Whether to show debug information */
  showDebugInfo?: boolean;
}

/**
 * VirtualGridList Component
 * High-performance virtual scrolling implementation
 * Only renders visible items for optimal performance with large datasets
 *
 * @component
 * @example
 * ```tsx
 * <VirtualGridList
 *   items={annotationEntries}
 *   getKey={(item) => item.id}
 *   renderItem={(entry, index) => (
 *     <AnnotationRow key={entry.id} entry={entry} index={index} />
 *   )}
 *   estimateSize={() => 200}
 *   overscan={5}
 *   onRangeChange={(start, end) => console.log(`Visible: ${start}-${end}`)}
 * />
 * ```
 */
function VirtualGridList<T>(props: VirtualGridListProps<T>) {
  const {
    items,
    getKey,
    renderItem,
    estimateSize = () => 200,
    overscan = 5,
    className = '',
    style,
    onRangeChange,
    onScroll,
    enableDynamicSizing = false,
    initialScrollIndex = 0,
    showDebugInfo = false,
  } = props;

  // Parent container ref
  const parentRef = useRef<HTMLDivElement>(null);

  // Set up virtual row renderer
  const {
    virtualRows,
    scrollToIndex,
    getTotalSize,
    getStats,
  } = useVirtualRowRenderer({
    count: items.length,
    estimateSize,
    overscan,
    parentRef: parentRef as React.RefObject<HTMLDivElement>,
    onRangeChange,
  });

  // Scroll to initial index on mount
  useEffect(() => {
    if (initialScrollIndex > 0) {
      scrollToIndex(initialScrollIndex);
    }
  }, [initialScrollIndex, scrollToIndex]);

  // Handle scroll events
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      if (onScroll) {
        onScroll(e.currentTarget.scrollTop);
      }
    },
    [onScroll]
  );

  // Container styles
  const containerStyle: React.CSSProperties = {
    height: '100%',
    overflow: 'auto',
    position: 'relative',
    ...style,
  };

  const innerStyle: React.CSSProperties = {
    height: `${getTotalSize()}px`,
    width: '100%',
    position: 'relative',
  };

  const debugInfoStyle: React.CSSProperties = {
    position: 'fixed',
    bottom: '1rem',
    right: '1rem',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    color: 'white',
    padding: '0.75rem',
    borderRadius: '0.375rem',
    fontSize: '0.75rem',
    fontFamily: 'monospace',
    zIndex: 1000,
    pointerEvents: 'none',
  };

  // Calculate stats
  const stats = getStats();

  return (
    <>
      <div
        ref={parentRef}
        className={`virtual-grid-list ${className}`.trim()}
        style={containerStyle}
        onScroll={handleScroll}
        data-virtual-list
      >
        <div style={innerStyle}>
          {virtualRows.map((virtualRow) => {
            const item = items[virtualRow.index];
            const key = getKey(item, virtualRow.index);

            return (
              <div
                key={key}
                data-index={virtualRow.index}
                ref={(el) => {
                  if (el && enableDynamicSizing) {
                    // Row measurement is handled by the virtualizer
                    // We just need to ensure the element is rendered
                    console.log(`Row ${virtualRow.index} rendered at height: ${el.offsetHeight}px`);
                  }
                }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                {renderItem(item, virtualRow.index)}
              </div>
            );
          })}
        </div>

        {items.length === 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4rem 2rem',
              color: '#9ca3af',
              textAlign: 'center',
              height: '100%',
            }}
          >
            <svg
              style={{ width: '3rem', height: '3rem', marginBottom: '1rem', opacity: 0.5 }}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
            <p style={{ fontSize: '1.125rem', fontWeight: '500', marginBottom: '0.5rem' }}>
              No items to display
            </p>
            <p style={{ fontSize: '0.875rem' }}>
              The list is empty. Try adjusting your filters or add some items.
            </p>
          </div>
        )}
      </div>

      {/* Debug Information */}
      {showDebugInfo && (
        <div style={debugInfoStyle}>
          <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>
            Virtual List Stats
          </div>
          <div>Total Items: {stats.totalRows}</div>
          <div>Rendered: {stats.renderedRows}</div>
          <div>Range: {stats.startIndex} - {stats.endIndex}</div>
          <div>Total Height: {Math.round(stats.totalHeight)}px</div>
          <div>Scroll: {Math.round(stats.scrollTop)}px</div>
        </div>
      )}
    </>
  );
}

/**
 * Memoized version for better performance
 */
export const MemoizedVirtualGridList = React.memo(VirtualGridList) as typeof VirtualGridList;

export default VirtualGridList;
