import React from 'react';

/**
 * OriginalResponseColumn component properties
 */
interface OriginalResponseColumnProps {
  /** The original LLM response to display */
  response: string;
  /** Optional CSS class */
  className?: string;
  /** Maximum length before truncating */
  maxLength?: number;
  /** Whether to show word count */
  showWordCount?: boolean;
  /** Whether to highlight key phrases */
  highlightKeyPhrases?: boolean;
}

/**
 * OriginalResponseColumn Component
 * Displays the original LLM-generated response in a read-only format
 * Part 2 of the 3-column annotation interface
 *
 * @component
 * @example
 * ```tsx
 * <OriginalResponseColumn
 *   response="Machine learning is a subset of artificial intelligence..."
 *   maxLength={400}
 *   showWordCount={true}
 *   highlightKeyPhrases={true}
 * />
 * ```
 */
const OriginalResponseColumn: React.FC<OriginalResponseColumnProps> = ({
  response,
  className = '',
  maxLength = 400,
  showWordCount = false,
  highlightKeyPhrases = false,
}) => {
  // Truncate text if it exceeds maxLength
  const truncatedText = response.length > maxLength
    ? `${response.substring(0, maxLength)}...`
    : response;

  // Calculate word count
  const wordCount = response.trim().split(/\s+/).filter(word => word.length > 0).length;

  // Simple key phrase highlighting (optional enhancement)
  const getHighlightedText = (text: string): React.ReactNode => {
    if (!highlightKeyPhrases) return text;

    // Common technical/important terms to highlight
    const keyPhrases = [
      'machine learning',
      'artificial intelligence',
      'data science',
      'algorithm',
      'model',
      'training',
      'prediction',
      'analysis',
      'performance',
      'optimization',
    ];

    let highlightedText = text;
    keyPhrases.forEach(phrase => {
      const regex = new RegExp(`(${phrase})`, 'gi');
      highlightedText = highlightedText.replace(
        regex,
        '<mark style="background-color: #fef3c7; padding: 0.125rem 0.25rem; border-radius: 0.125rem;">$1</mark>'
      );
    });

    return <span dangerouslySetInnerHTML={{ __html: highlightedText }} />;
  };

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    padding: '1rem',
    height: '100%',
    overflow: 'auto',
    backgroundColor: '#ffffff',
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
    lineHeight: '1.6',
    color: '#374151',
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

  const badgeStyle: React.CSSProperties = {
    display: 'inline-block',
    padding: '0.125rem 0.375rem',
    backgroundColor: '#dbeafe',
    color: '#1e40af',
    fontSize: '0.625rem',
    fontWeight: '600',
    borderRadius: '0.25rem',
    textTransform: 'uppercase',
  };

  return (
    <div className={`original-response-column ${className}`.trim()} style={containerStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <span>Original Response</span>
        <span style={badgeStyle}>LLM Generated</span>
      </div>

      {/* Content */}
      <div style={contentStyle}>
        {truncatedText ? (
          highlightKeyPhrases ? (
            getHighlightedText(truncatedText)
          ) : (
            truncatedText
          )
        ) : (
          <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>
            No response available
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
          {response.length} {response.length === 1 ? 'character' : 'characters'}
        </span>
      </div>
    </div>
  );
};

export default OriginalResponseColumn;
