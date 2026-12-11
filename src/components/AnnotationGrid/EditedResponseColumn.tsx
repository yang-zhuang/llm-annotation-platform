import React, { useState, useCallback, useRef, useEffect } from 'react';

/**
 * EditedResponseColumn component properties
 */
interface EditedResponseColumnProps {
  /** The current edited response */
  editedResponse: string;
  /** The original response for reference */
  originalResponse: string;
  /** Callback when the edited response changes */
  onEdit: (newResponse: string) => void;
  /** Optional CSS class */
  className?: string;
  /** Whether the field is disabled */
  disabled?: boolean;
  /** Placeholder text when empty */
  placeholder?: string;
  /** Minimum height for the textarea */
  minHeight?: string;
  /** Whether to show character count */
  showCharacterCount?: boolean;
  /** Whether to show word count */
  showWordCount?: boolean;
  /** Whether to show comparison with original */
  showComparison?: boolean;
  /** Debounce delay for auto-save (ms) */
  debounceDelay?: number;
  /** Entry ID for tracking */
  entryId?: string;
}

/**
 * EditedResponseColumn Component
 * Provides an editable textarea for annotating LLM responses
 * Part 3 of the 3-column annotation interface
 *
 * @component
 * @example
 * ```tsx
 * <EditedResponseColumn
 *   editedResponse={entry.edited_response}
 *   originalResponse={entry.response}
 *   onEdit={(newResponse) => updateEntry(entry.id, { edited_response: newResponse })}
 *   showCharacterCount={true}
 *   showComparison={true}
 *   debounceDelay={300}
 * />
 * ```
 */
const EditedResponseColumn: React.FC<EditedResponseColumnProps> = ({
  editedResponse,
  originalResponse,
  onEdit,
  className = '',
  disabled = false,
  placeholder = 'Edit the response here...',
  minHeight = '150px',
  showCharacterCount = false,
  showWordCount = false,
  showComparison = false,
  debounceDelay = 300,
  entryId,
}) => {
  const [localValue, setLocalValue] = useState(editedResponse);
  const [isFocused, setIsFocused] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Update local value when prop changes
  useEffect(() => {
    setLocalValue(editedResponse);
    setIsDirty(false);
  }, [editedResponse, entryId]);

  // Auto-resize textarea based on content
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = minHeight;
      textarea.style.height = `${Math.max(textarea.scrollHeight, parseInt(minHeight))}px`;
    }
  }, [localValue, minHeight]);

  // Debounced save function
  const debouncedSave = useCallback(
    (value: string) => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      setSaveStatus('saving');

      saveTimeoutRef.current = setTimeout(() => {
        try {
          onEdit(value);
          setSaveStatus('saved');
          setIsDirty(false);

          // Reset saved status after 2 seconds
          setTimeout(() => setSaveStatus('idle'), 2000);
        } catch (error) {
          console.error('Error saving edited response:', error);
          setSaveStatus('error');
        }
      }, debounceDelay);
    },
    [onEdit, debounceDelay]
  );

  // Handle input change
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      setLocalValue(newValue);
      setIsDirty(true);
      debouncedSave(newValue);
    },
    [debouncedSave]
  );

  // Handle focus
  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  // Handle blur
  const handleBlur = useCallback(() => {
    setIsFocused(false);
    // Immediate save on blur if dirty
    if (isDirty) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      onEdit(localValue);
      setSaveStatus('saved');
      setIsDirty(false);
      setTimeout(() => setSaveStatus('idle'), 2000);
    }
  }, [isDirty, localValue, onEdit]);

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      // Escape to cancel edits
      if (e.key === 'Escape') {
        setLocalValue(editedResponse);
        setIsDirty(false);
        setSaveStatus('idle');
        textareaRef.current?.blur();
      }

      // Ctrl/Cmd + Enter to save immediately
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }
        onEdit(localValue);
        setSaveStatus('saved');
        setIsDirty(false);
        setTimeout(() => setSaveStatus('idle'), 2000);
      }
    },
    [editedResponse, localValue, onEdit]
  );

  // Calculate statistics
  const wordCount = localValue.trim().split(/\s+/).filter(word => word.length > 0).length;
  const charCount = localValue.length;
  const originalWordCount = originalResponse.trim().split(/\s+/).filter(word => word.length > 0).length;

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    padding: '1rem',
    height: '100%',
    overflow: 'auto',
    backgroundColor: isFocused ? '#f0f9ff' : '#ffffff',
    border: isFocused ? '2px solid #3b82f6' : '1px solid #e5e7eb',
    borderRadius: '0.375rem',
    transition: 'all 0.2s ease',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    color: '#6b7280',
    letterSpacing: '0.05em',
    paddingBottom: '0.5rem',
    borderBottom: '1px solid #e5e7eb',
  };

  const textareaStyle: React.CSSProperties = {
    flex: 1,
    width: '100%',
    minHeight,
    padding: '0.75rem',
    fontSize: '0.875rem',
    lineHeight: '1.6',
    color: '#374151',
    backgroundColor: '#ffffff',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    resize: 'vertical',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  };

  const textareaFocusStyle = {
    outline: 'none',
    borderColor: '#3b82f6',
    boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
  };

  const footerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    gap: '0.5rem',
    flexWrap: 'wrap',
  };

  const saveStatusStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontWeight: '500',
  };

  const getSaveStatusColor = () => {
    switch (saveStatus) {
      case 'saving':
        return '#3b82f6'; // blue
      case 'saved':
        return '#10b981'; // green
      case 'error':
        return '#ef4444'; // red
      default:
        return '#9ca3af'; // gray
    }
  };

  const getSaveStatusText = () => {
    switch (saveStatus) {
      case 'saving':
        return '⏳ Saving...';
      case 'saved':
        return '✓ Saved';
      case 'error':
        return '✗ Error';
      default:
        return isDirty ? '● Unsaved' : 'Ready';
    }
  };

  return (
    <div className={`edited-response-column ${className}`.trim()} style={containerStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <span>Edited Response</span>
        {isDirty && (
          <span style={{ fontSize: '0.625rem', color: '#f59e0b', fontWeight: '600' }}>
            MODIFIED
          </span>
        )}
      </div>

      {/* Editable Textarea */}
      <textarea
        ref={textareaRef}
        value={localValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        style={{
          ...textareaStyle,
          ...(isFocused ? textareaFocusStyle : {}),
        }}
        aria-label="Edited response"
        aria-describedby={entryId ? `edited-response-${entryId}` : undefined}
      />

      {/* Footer with stats and status */}
      <div style={footerStyle}>
        {/* Save Status */}
        <div style={{ ...saveStatusStyle, color: getSaveStatusColor() }}>
          {getSaveStatusText()}
        </div>

        {/* Statistics */}
        <div style={{ display: 'flex', gap: '0.75rem', color: '#9ca3af' }}>
          {showWordCount && (
            <span>
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
              {showComparison && originalWordCount > 0 && (
                <span style={{ color: '#6b7280' }}>
                  {' '}({originalWordCount} original)
                </span>
              )}
            </span>
          )}
          {showCharacterCount && (
            <span>
              {charCount} {charCount === 1 ? 'character' : 'characters'}
            </span>
          )}
        </div>

        {/* Keyboard shortcuts hint */}
        <div style={{ fontSize: '0.625rem', color: '#9ca3af', marginLeft: 'auto' }}>
          <span style={{ color: '#6b7280' }}>Ctrl+Enter</span> to save
          <span style={{ margin: '0 0.25rem' }}>•</span>
          <span style={{ color: '#6b7280' }}>Esc</span> to cancel
        </div>
      </div>
    </div>
  );
};

export default EditedResponseColumn;
