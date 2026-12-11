import React, { useState, useCallback, useEffect } from 'react';
import { AnnotationEntry, HighlightConfig } from '../../types/annotation.types';
import WarningHighlight from '../WarningHighlight/WarningHighlight';
import HighlightedText from '../HighlightedText/HighlightedText';
import HighlightSettings from '../HighlightSettings/HighlightSettings';

/**
 * Single annotation editor component properties
 */
interface AnnotationEditorProps {
  /** Current annotation entry to edit */
  entry: AnnotationEntry;
  /** Callback when entry is updated */
  onUpdate: (updates: Partial<AnnotationEntry>) => void;
  /** Navigate to previous entry */
  onPrevious?: () => void;
  /** Navigate to next entry */
  onNext?: () => void;
  /** Current index (for display) */
  currentIndex?: number;
  /** Total count (for display) */
  totalCount?: number;
  /** Whether there's a previous entry */
  hasPrevious?: boolean;
  /** Whether there's a next entry */
  hasNext?: boolean;
  /** Highlight configuration */
  highlightConfig?: HighlightConfig;
  /** Whether to enable highlighting */
  enableHighlight?: boolean;
  /** Callback when highlight config changes */
  onHighlightConfigChange?: (config: HighlightConfig) => void;
  /** Callback when highlight enable/disable changes */
  onHighlightEnabledChange?: (enabled: boolean) => void;
}

/**
 * Collapsible section component
 */
interface CollapsibleSectionProps {
  title: string;
  icon: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  actionButton?: React.ReactNode;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  icon,
  children,
  defaultExpanded = false,
  actionButton,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Reset expanded state when entry changes
  useEffect(() => {
    setIsExpanded(defaultExpanded);
  }, [defaultExpanded]);

  const containerStyle: React.CSSProperties = {
    border: '1px solid #e5e7eb',
    borderRadius: '0.5rem',
    overflow: 'hidden',
    marginBottom: '1rem',
    backgroundColor: '#ffffff',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.75rem 1rem',
    backgroundColor: '#f9fafb',
    cursor: 'pointer',
    userSelect: 'none',
    borderBottom: isExpanded ? '1px solid #e5e7eb' : 'none',
    flexShrink: 0,
  };

  const titleStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#374151',
  };

  const contentStyle: React.CSSProperties = {
    padding: '1rem',
    flex: 1,
    overflow: 'auto',
    minHeight: 0, // 允许内容在flex容器中正确滚动
  };

  return (
    <div style={containerStyle}>
      <div
        style={headerStyle}
        onClick={() => setIsExpanded(!isExpanded)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsExpanded(!isExpanded);
          }
        }}
      >
        <div style={titleStyle}>
          <span style={{ fontSize: '1.25rem' }}>{icon}</span>
          <span>{title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {actionButton}
          <span style={{ fontSize: '1rem', color: '#6b7280' }}>
            {isExpanded ? '▼' : '▶'}
          </span>
        </div>
      </div>
      {isExpanded && <div style={contentStyle}>{children}</div>}
    </div>
  );
};

/**
 * Copy button component
 */
interface CopyButtonProps {
  text: string;
  label?: string;
}

const CopyButton: React.FC<CopyButtonProps> = ({ text, label = '复制' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }, [text]);

  const buttonStyle: React.CSSProperties = {
    padding: '0.375rem 0.75rem',
    backgroundColor: copied ? '#10b981' : '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    whiteSpace: 'nowrap',
  };

  return (
    <button
      style={buttonStyle}
      onClick={handleCopy}
      onMouseEnter={(e) => {
        if (!copied) e.currentTarget.style.backgroundColor = '#2563eb';
      }}
      onMouseLeave={(e) => {
        if (!copied) e.currentTarget.style.backgroundColor = '#3b82f6';
      }}
    >
      {copied ? `✓ ${label}成功` : label}
    </button>
  );
};

/**
 * AnnotationEditor Component - Three Column Layout
 * Single-entry editing interface with side-by-side columns
 *
 * @component
 */
const AnnotationEditor: React.FC<AnnotationEditorProps> = ({
  entry,
  onUpdate,
  onPrevious,
  onNext,
  currentIndex = 0,
  totalCount = 0,
  hasPrevious = false,
  hasNext = false,
  highlightConfig,
  enableHighlight = false,
  onHighlightConfigChange,
  onHighlightEnabledChange,
}) => {
  const [editedResponse, setEditedResponse] = useState(entry.edited_response || entry.response);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [isDirty, setIsDirty] = useState(false);

  // Handle response changes with debounced save
  const handleResponseChange = useCallback((newResponse: string) => {
    setEditedResponse(newResponse);
    setIsDirty(true);
    setSaveStatus('saving');

    // Debounced save
    setTimeout(() => {
      onUpdate({ edited_response: newResponse });
      setSaveStatus('saved');
      setIsDirty(false);
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 500);
  }, [onUpdate]);

  const containerStyle: React.CSSProperties = {
    maxWidth: '1800px',
    margin: '0 auto',
    padding: '1.5rem',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  };

  const navigationStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1rem',
    padding: '1rem 1.5rem',
    backgroundColor: '#ffffff',
    borderRadius: '0.5rem',
    border: '1px solid #e5e7eb',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    flexShrink: 0,
  };

  const navButtonStyle: React.CSSProperties = {
    padding: '0.625rem 1.25rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  };

  const navButtonDisabledStyle: React.CSSProperties = {
    ...navButtonStyle,
    backgroundColor: '#d1d5db',
    cursor: 'not-allowed',
  };

  const threeColumnLayout: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem',
    flex: 1,
    minHeight: 0, // 允许在flex容器中正确滚动
    marginBottom: '1rem',
  };

  const textareaStyle: React.CSSProperties = {
    width: '100%',
    minHeight: '300px',
    height: '100%',
    padding: '0.75rem',
    fontSize: '0.9375rem',
    lineHeight: '1.6',
    color: '#374151',
    backgroundColor: '#ffffff',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    resize: 'none',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s ease',
  };

  const readOnlyStyle: React.CSSProperties = {
    ...textareaStyle,
    backgroundColor: '#f9fafb',
    color: '#6b7280',
    overflow: 'auto',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  };

  const actionsStyle: React.CSSProperties = {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    padding: '1rem',
    backgroundColor: '#ffffff',
    borderRadius: '0.5rem',
    border: '1px solid #e5e7eb',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    flexShrink: 0,
  };

  const actionButtonStyle: React.CSSProperties = {
    padding: '0.75rem 1.5rem',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    fontSize: '0.9375rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  };

  return (
    <WarningHighlight isActive={entry.is_critical || false} intensity="medium">
      <div style={containerStyle}>
        {/* Navigation Bar */}
        <div style={navigationStyle}>
          <button
            style={hasPrevious ? navButtonStyle : navButtonDisabledStyle}
            onClick={onPrevious}
            disabled={!hasPrevious}
            onMouseEnter={(e) => {
              if (hasPrevious) e.currentTarget.style.backgroundColor = '#2563eb';
            }}
            onMouseLeave={(e) => {
              if (hasPrevious) e.currentTarget.style.backgroundColor = '#3b82f6';
            }}
          >
            ⬅️ 上一条
          </button>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              编辑进度: {currentIndex + 1} / {totalCount}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
              {entry.status === 'pending' && '⏳ 待编辑'}
              {entry.status === 'completed' && '✅ 已完成'}
              {entry.status === 'deleted' && '🗑️ 已删除'}
              {entry.is_critical && '⚠️ 重要'}
            </div>
          </div>

          <button
            style={hasNext ? navButtonStyle : navButtonDisabledStyle}
            onClick={onNext}
            disabled={!hasNext}
            onMouseEnter={(e) => {
              if (hasNext) e.currentTarget.style.backgroundColor = '#2563eb';
            }}
            onMouseLeave={(e) => {
              if (hasNext) e.currentTarget.style.backgroundColor = '#3b82f6';
            }}
          >
            下一条 ➡️
          </button>
        </div>

        {/* Three Column Layout */}
        <div style={threeColumnLayout}>
          {/* Column 1: Complete Prompt */}
          <CollapsibleSection
            title="📜 完整 Prompt"
            icon="📝"
            defaultExpanded={false}
            actionButton={<CopyButton text={entry.input_data} label="复制" />}
          >
            <div style={readOnlyStyle}>
              {entry.input_data}
            </div>
            <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
              {entry.input_data.length} 字符
            </div>
          </CollapsibleSection>

          {/* Column 2: Input Data */}
          <CollapsibleSection
            title="📥 输入数据"
            icon="📊"
            defaultExpanded={true}
            actionButton={<CopyButton text={entry.input_data} label="复制" />}
          >
            {enableHighlight && highlightConfig ? (
              <HighlightedText
                inputData={entry.input_data}
                responseText={editedResponse}
                highlightConfig={highlightConfig}
              />
            ) : (
              <>
                <div style={readOnlyStyle}>
                  {entry.input_data}
                </div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                  {entry.input_data.length} 字符 • {entry.input_data.split(/\s+/).filter(w => w.length > 0).length} 词
                </div>
              </>
            )}
          </CollapsibleSection>

          {/* Column 3: Model Response (Editable) */}
          <CollapsibleSection
            title="🤖 模型响应 (可编辑)"
            icon="✏️"
            defaultExpanded={true}
            actionButton={
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: saveStatus === 'saved' ? '#10b981' : '#6b7280' }}>
                  {saveStatus === 'saving' && '⏳ 保存中...'}
                  {saveStatus === 'saved' && '✓ 已保存'}
                  {saveStatus === 'error' && '✗ 保存失败'}
                  {isDirty && saveStatus === 'idle' && '● 未保存'}
                </span>
                <CopyButton text={editedResponse} label="复制" />
              </div>
            }
          >
            <textarea
              value={editedResponse}
              onChange={(e) => handleResponseChange(e.target.value)}
              placeholder="在此处编辑模型响应..."
              style={textareaStyle}
              onFocus={(e) => {
                e.target.style.borderColor = '#3b82f6';
                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#d1d5db';
                e.target.style.boxShadow = 'none';
              }}
            />
            <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
              {editedResponse.length} 字符 • {editedResponse.split(/\s+/).filter(w => w.length > 0).length} 词
              {editedResponse !== entry.response && ' • 已修改原始响应'}
            </div>

            {/* Original Response Comparison */}
            {editedResponse !== entry.response && (
              <details style={{ marginTop: '1rem' }}>
                <summary style={{ cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500', color: '#3b82f6' }}>
                  查看原始响应
                </summary>
                <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#f3f4f6', borderRadius: '0.375rem', fontSize: '0.875rem', color: '#6b7280', maxHeight: '150px', overflow: 'auto' }}>
                  {entry.response}
                </div>
              </details>
            )}
          </CollapsibleSection>
        </div>

        {/* Action Buttons - Always Visible */}
        <div style={actionsStyle}>
          <button
            style={{ ...actionButtonStyle, backgroundColor: '#10b981' }}
            onClick={() => onUpdate({ status: 'completed' })}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#059669'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#10b981'}
          >
            ✅ 标记为完成
          </button>

          <button
            style={{ ...actionButtonStyle, backgroundColor: '#f59e0b' }}
            onClick={() => onUpdate({ is_critical: !entry.is_critical })}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#d97706'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f59e0b'}
          >
            {entry.is_critical ? '🔵 取消重要标记' : '🔴 标记为重要'}
          </button>

          <button
            style={{ ...actionButtonStyle, backgroundColor: '#ef4444' }}
            onClick={() => onUpdate({ status: 'deleted' })}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ef4444'}
          >
            🗑️ 标记为删除
          </button>
        </div>

        {/* Highlight Settings Panel */}
        {onHighlightConfigChange && onHighlightEnabledChange && highlightConfig && (
          <HighlightSettings
            config={highlightConfig}
            enabled={enableHighlight || false}
            onConfigChange={onHighlightConfigChange}
            onEnabledChange={onHighlightEnabledChange}
          />
        )}
      </div>
    </WarningHighlight>
  );
};

export default AnnotationEditor;
