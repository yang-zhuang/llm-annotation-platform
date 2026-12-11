import React, { useMemo } from 'react';
import { HighlightConfig, HighlightResult } from '../../types/annotation.types';
import {
  generateHighlightResults,
  highlightCache,
  DEFAULT_HIGHLIGHT_COLORS,
  countHighlightResults,
} from '../../utils/highlightUtils';

/**
 * Props for the HighlightedText component
 */
interface HighlightedTextProps {
  inputData: string;
  responseText: string;
  highlightConfig: HighlightConfig;
  highlightColors?: { matched?: string; unmatched?: string };
  className?: string;
  style?: React.CSSProperties;
}

/**
 * HighlightedText Component
 * Displays input data with color-coded highlights indicating match status
 *
 * @component
 */
const HighlightedText: React.FC<HighlightedTextProps> = ({
  inputData,
  responseText,
  highlightConfig,
  highlightColors = DEFAULT_HIGHLIGHT_COLORS,
  className = '',
  style = {},
}) => {
  // Generate highlight results with caching for performance
  const results = useMemo(() => {
    const cacheKey = highlightCache.generateKey(inputData, responseText, highlightConfig);
    const cached = highlightCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const generated = generateHighlightResults(inputData, responseText, highlightConfig);
    highlightCache.set(cacheKey, generated);
    return generated;
  }, [inputData, responseText, highlightConfig]);

  // Calculate statistics
  const stats = useMemo(() => countHighlightResults(results), [results]);

  const containerStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.9375rem',
    lineHeight: '1.6',
    color: '#374151',
    backgroundColor: '#ffffff',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    overflow: 'auto',
    maxHeight: '600px',
    ...style,
  };

  const itemStyle: React.CSSProperties = {
    padding: '0.375rem 0.5rem',
    margin: '0.25rem 0',
    borderRadius: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'all 0.2s ease',
    cursor: 'default',
  };

  const matchedStyle: React.CSSProperties = {
    ...itemStyle,
    backgroundColor: `${highlightColors.matched}15`,
    borderLeft: `3px solid ${highlightColors.matched}`,
  };

  const unmatchedStyle: React.CSSProperties = {
    ...itemStyle,
    backgroundColor: `${highlightColors.unmatched}15`,
    borderLeft: `3px solid ${highlightColors.unmatched}`,
  };

  const iconStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    fontWeight: 'bold',
    minWidth: '16px',
    textAlign: 'center',
  };

  const textStyle: React.CSSProperties = {
    flex: 1,
    wordBreak: 'break-word',
  };

  const statsStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-around',
    padding: '0.5rem',
    marginBottom: '0.75rem',
    backgroundColor: '#f9fafb',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
  };

  const statItemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  };

  return (
    <div className={className} style={containerStyle}>
      {/* Statistics */}
      <div style={statsStyle}>
        <div style={statItemStyle}>
          <span style={{ color: highlightColors.matched }}>✓</span>
          <span style={{ color: highlightColors.matched, fontWeight: '600' }}>
            匹配: {stats.matched}
          </span>
        </div>
        <div style={statItemStyle}>
          <span style={{ color: highlightColors.unmatched }}>✗</span>
          <span style={{ color: highlightColors.unmatched, fontWeight: '600' }}>
            未匹配: {stats.unmatched}
          </span>
        </div>
        <div style={statItemStyle}>
          <span style={{ color: '#6b7280' }}>
            总计: {stats.total}
          </span>
        </div>
      </div>

      {/* Highlighted Items */}
      {results.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
          没有可显示的文本元素
        </div>
      ) : (
        results.map((result, index) => (
          <div
            key={index}
            style={result.isMatched ? matchedStyle : unmatchedStyle}
            title={
              result.isMatched
                ? `✓ 在响应中找到: "${result.extractedText}"`
                : `✗ 未在响应中找到: "${result.extractedText}"`
            }
          >
            <span style={iconStyle}>
              {result.isMatched ? '✓' : '✗'}
            </span>
            <span style={textStyle}>{result.extractedText}</span>
            <span
              style={{
                fontSize: '0.75rem',
                color: '#9ca3af',
                minWidth: '40px',
                textAlign: 'right',
              }}
            >
              L{result.lineNumber}
            </span>
          </div>
        ))
      )}
    </div>
  );
};

export default HighlightedText;
