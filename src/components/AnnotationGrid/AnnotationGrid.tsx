import React from 'react';
import { AnnotationEntry } from '../../types/annotation.types';
import InputDataColumn from './InputDataColumn';
import OriginalResponseColumn from './OriginalResponseColumn';
import EditedResponseColumn from './EditedResponseColumn';
import WarningHighlight from '../WarningHighlight/WarningHighlight';

/**
 * AnnotationGrid component properties
 */
interface AnnotationGridProps {
  /** Array of annotation entries to display */
  entries: AnnotationEntry[];
  /** Callback when an entry is edited */
  onEditEntry: (entryId: string, updates: Partial<AnnotationEntry>) => void;
  /** Optional CSS class */
  className?: string;
  /** Whether to enable virtual scrolling (handled by parent) */
  virtualScrolling?: boolean;
  /** Whether to show word counts */
  showWordCounts?: boolean;
  /** Whether to show character counts */
  showCharacterCounts?: boolean;
  /** Whether to highlight key phrases */
  highlightKeyPhrases?: boolean;
  /** Focused entry ID for keyboard navigation */
  focusedEntryId?: string;
  /** Callback when an entry is focused */
  onFocusEntry?: (entryId: string) => void;
}

/**
 * Individual row component for a single annotation entry
 * Memoized for performance optimization
 */
const AnnotationRow: React.FC<{
  entry: AnnotationEntry;
  onEditEntry: (entryId: string, updates: Partial<AnnotationEntry>) => void;
  isFocused?: boolean;
  onFocus?: (entryId: string) => void;
  showWordCounts?: boolean;
  showCharacterCounts?: boolean;
  highlightKeyPhrases?: boolean;
}> = React.memo(
  ({
    entry,
    onEditEntry,
    isFocused = false,
    onFocus,
    showWordCounts = false,
    showCharacterCounts = false,
    highlightKeyPhrases = false,
  }) => {
    const handleEditResponse = (newResponse: string) => {
      onEditEntry(entry.id, { edited_response: newResponse });
    };

    const rowStyle: React.CSSProperties = {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      gap: '1rem',
      padding: '1rem',
      borderBottom: '1px solid #e5e7eb',
      transition: 'all 0.2s ease',
      backgroundColor: isFocused ? '#f0f9ff' : 'transparent',
    };

    const rowContainerStyle: React.CSSProperties = {
      position: 'relative',
    };

    return (
      <div
        className={`annotation-row ${isFocused ? 'annotation-row--focused' : ''}`}
        style={rowContainerStyle}
        onClick={() => onFocus?.(entry.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onFocus?.(entry.id);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Annotation entry ${entry.id}`}
      >
        <WarningHighlight isActive={entry.is_critical || false} intensity="medium">
          <div style={rowStyle}>
            {/* Column 1: Input Data */}
            <InputDataColumn
              inputData={entry.input_data}
              showWordCount={showWordCounts}
            />

            {/* Column 2: Original Response */}
            <OriginalResponseColumn
              response={entry.response}
              showWordCount={showWordCounts}
              highlightKeyPhrases={highlightKeyPhrases}
            />

            {/* Column 3: Edited Response */}
            <EditedResponseColumn
              editedResponse={entry.edited_response}
              originalResponse={entry.response}
              onEdit={handleEditResponse}
              showCharacterCount={showCharacterCounts}
              showWordCount={showWordCounts}
              showComparison={true}
              entryId={entry.id}
            />
          </div>
        </WarningHighlight>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison function for React.memo
    // Only re-render if these specific properties change
    return (
      prevProps.entry.id === nextProps.entry.id &&
      prevProps.entry.last_modified === nextProps.entry.last_modified &&
      prevProps.entry.edited_response === nextProps.entry.edited_response &&
      prevProps.entry.is_critical === nextProps.entry.is_critical &&
      prevProps.isFocused === nextProps.isFocused
    );
  }
);

AnnotationRow.displayName = 'AnnotationRow';

/**
 * AnnotationGrid Component
 * Main 3-column grid layout for displaying annotation entries
 * Part of the core performance optimization strategy
 *
 * @component
 * @example
 * ```tsx
 * <AnnotationGrid
 *   entries={annotationEntries}
 *   onEditEntry={(id, updates) => updateAnnotation(id, updates)}
 *   showWordCounts={true}
 *   showCharacterCounts={true}
 *   focusedEntryId={focusedId}
 *   onFocusEntry={setFocusedId}
 * />
 * ```
 */
const AnnotationGrid: React.FC<AnnotationGridProps> = ({
  entries,
  onEditEntry,
  className = '',
  showWordCounts = false,
  showCharacterCounts = false,
  highlightKeyPhrases = false,
  focusedEntryId,
  onFocusEntry,
}) => {
  const gridStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: '0.5rem',
    overflow: 'hidden',
  };

  const headerStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '1rem',
    padding: '1rem',
    backgroundColor: '#f9fafb',
    borderBottom: '2px solid #e5e7eb',
    fontWeight: '600',
    fontSize: '0.875rem',
    color: '#374151',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  };

  const headerColumnStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  };

  const emptyStateStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 2rem',
    color: '#9ca3af',
    textAlign: 'center',
  };

  // Handle empty state
  if (entries.length === 0) {
    return (
      <div className={`annotation-grid ${className}`.trim()} style={gridStyle}>
        <div style={emptyStateStyle}>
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
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p style={{ fontSize: '1.125rem', fontWeight: '500', marginBottom: '0.5rem' }}>
            No annotation entries found
          </p>
          <p style={{ fontSize: '0.875rem' }}>
            Try adjusting your filters or add some entries to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`annotation-grid ${className}`.trim()} style={gridStyle}>
      {/* Grid Header */}
      <div style={headerStyle}>
        <div style={headerColumnStyle}>
          <span>📝</span>
          <span>Input Data</span>
        </div>
        <div style={headerColumnStyle}>
          <span>🤖</span>
          <span>Original Response</span>
        </div>
        <div style={headerColumnStyle}>
          <span>✏️</span>
          <span>Edited Response</span>
        </div>
      </div>

      {/* Grid Body with Entries */}
      <div className="annotation-grid__body">
        {entries.map((entry) => (
          <AnnotationRow
            key={entry.id}
            entry={entry}
            onEditEntry={onEditEntry}
            isFocused={entry.id === focusedEntryId}
            onFocus={onFocusEntry}
            showWordCounts={showWordCounts}
            showCharacterCounts={showCharacterCounts}
            highlightKeyPhrases={highlightKeyPhrases}
          />
        ))}
      </div>

      {/* Grid Footer */}
      <div
        style={{
          padding: '1rem',
          borderTop: '1px solid #e5e7eb',
          backgroundColor: '#f9fafb',
          textAlign: 'center',
          color: '#6b7280',
          fontSize: '0.875rem',
        }}
      >
        Showing {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
      </div>
    </div>
  );
};

export default AnnotationGrid;
export { AnnotationRow };
