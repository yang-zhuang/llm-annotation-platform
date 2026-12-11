import React from 'react';

/**
 * InputDataColumn component properties
 */
interface InputDataColumnProps {
  /** The input data to display */
  inputData: string;
  /** Optional CSS class */
  className?: string;
  /** Maximum length before truncating */
  maxLength?: number;
  /** Whether to show word count */
  showWordCount?: boolean;
}

/**
 * InputDataColumn Component
 * Displays the input data/prompt in a read-only format
 * Part 1 of the 3-column annotation interface
 *
 * @component
 * @example
 * ```tsx
 * <InputDataColumn
 *   inputData="Explain the concept of machine learning in simple terms"
 *   maxLength={200}
 *   showWordCount={true}
 * />
 * ```
 */
const InputDataColumn: React.FC<InputDataColumnProps> = ({
  inputData,
  className = '',
  maxLength = 300,
  showWordCount = false,
}) => {
  // Truncate text if it exceeds maxLength
  const truncatedText = inputData.length > maxLength
    ? `${inputData.substring(0, maxLength)}...`
    : inputData;

  // Calculate word count
  const wordCount = inputData.trim().split(/\s+/).filter(word => word.length > 0).length;

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    padding: '1rem',
    height: '100%',
    overflow: 'auto',
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '0.375rem',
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

  const contentStyle: React.CSSProperties = {
    flex: 1,
    fontSize: '0.875rem',
    lineHeight: '1.5',
    color: '#1f2937',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    overflowY: 'auto',
  };

  const footerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    color: '#9ca3af',
    paddingTop: '0.5rem',
    borderTop: '1px solid #e5e7eb',
  };

  return (
    <div className={`input-data-column ${className}`.trim()} style={containerStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <span>Input Data</span>
        {inputData.length > maxLength && (
          <span style={{ fontSize: '0.625rem', color: '#9ca3af' }}>
            Truncated
          </span>
        )}
      </div>

      {/* Content */}
      <div style={contentStyle}>
        {truncatedText || (
          <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>
            No input data available
          </span>
        )}
      </div>

      {/* Footer */}
      <div style={footerStyle}>
        {showWordCount && (
          <span>
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
        )}
        <span>
          {inputData.length} {inputData.length === 1 ? 'character' : 'characters'}
        </span>
      </div>
    </div>
  );
};

export default InputDataColumn;
