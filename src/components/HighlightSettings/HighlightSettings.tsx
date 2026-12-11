import React, { useState, useEffect } from 'react';
import { HighlightConfig } from '../../types/annotation.types';
import {
  DEFAULT_HIGHLIGHT_CONFIG,
  DEFAULT_HIGHLIGHT_COLORS,
} from '../../utils/highlightUtils';

/**
 * Props for the HighlightSettings component
 */
interface HighlightSettingsProps {
  config: HighlightConfig;
  enabled: boolean;
  onConfigChange: (config: HighlightConfig) => void;
  onEnabledChange: (enabled: boolean) => void;
}

/**
 * HighlightSettings Component
 * Provides a user-friendly settings panel for configuring highlight behavior
 *
 * @component
 */
const HighlightSettings: React.FC<HighlightSettingsProps> = ({
  config,
  enabled,
  onConfigChange,
  onEnabledChange,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localConfig, setLocalConfig] = useState<HighlightConfig>(config);

  // Update local config when prop changes
  useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  const containerStyle: React.CSSProperties = {
    position: 'fixed',
    top: '5rem',
    right: '1.5rem',
    backgroundColor: 'white',
    borderRadius: '0.5rem',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    zIndex: 1000,
    minWidth: '280px',
    maxWidth: '350px',
  };

  const toggleButtonStyle: React.CSSProperties = {
    padding: '0.75rem 1rem',
    backgroundColor: enabled ? '#10b981' : '#6b7280',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'all 0.2s ease',
  };

  const contentStyle: React.CSSProperties = {
    padding: '1.25rem',
    borderTop: isExpanded ? '1px solid #e5e7eb' : 'none',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1rem',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  };

  const sectionStyle: React.CSSProperties = {
    marginBottom: '1rem',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#374151',
    marginBottom: '0.5rem',
  };

  const descriptionStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    color: '#6b7280',
    marginTop: '0.25rem',
    marginBottom: '0.75rem',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.5rem 0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    transition: 'border-color 0.2s ease',
  };

  const checkboxContainerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.75rem',
  };

  const checkboxLabelStyle: React.CSSProperties = {
    fontSize: '0.875rem',
    color: '#374151',
    cursor: 'pointer',
    userSelect: 'none',
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '1rem',
  };

  const buttonStyle: React.CSSProperties = {
    flex: 1,
    padding: '0.5rem 0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  };

  const primaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#3b82f6',
    color: 'white',
    borderColor: '#3b82f6',
  };

  const secondaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: '#f3f4f6',
    color: '#374151',
  };

  const previewStyle: React.CSSProperties = {
    marginTop: '1rem',
    padding: '0.75rem',
    backgroundColor: '#f9fafb',
    borderRadius: '0.375rem',
    border: '1px solid #e5e7eb',
  };

  const colorPreviewStyle: React.CSSProperties = {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
  };

  const colorSampleStyle: React.CSSProperties = (color: string) => ({
    flex: 1,
    padding: '0.5rem',
    backgroundColor: `${color}15`,
    borderLeft: `3px solid ${color}`,
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    color: '#374151',
  });

  const handleConfigChange = (key: keyof HighlightConfig, value: any) => {
    const newConfig = { ...localConfig, [key]: value };
    setLocalConfig(newConfig);
  };

  const handleApply = () => {
    onConfigChange(localConfig);
  };

  const handleReset = () => {
    setLocalConfig(DEFAULT_HIGHLIGHT_CONFIG);
    onConfigChange(DEFAULT_HIGHLIGHT_CONFIG);
  };

  return (
    <div style={containerStyle}>
      {/* Toggle Button */}
      <div style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch' }}>
          <button
            style={{
              ...toggleButtonStyle,
              flex: 1,
            }}
            onClick={() => {
              onEnabledChange(!enabled);
            }}
          >
            {enabled ? '✓ 高亮已启用' : '○ 高亮已禁用'}
          </button>
          <button
            style={{
              ...toggleButtonStyle,
              padding: '0.75rem',
              minWidth: '40px',
            }}
            onClick={() => {
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? '▼' : '▶'}
          </button>
        </div>
      </div>

      {/* Settings Content */}
      {isExpanded && (
        <div style={contentStyle}>
          <div style={headerStyle}>
            <h3 style={titleStyle}>高亮设置</h3>
          </div>

          {/* Ignore Prefix Toggle */}
          <div style={sectionStyle}>
            <div style={checkboxContainerStyle}>
              <input
                type="checkbox"
                id="ignorePrefix"
                checked={localConfig.ignorePrefix}
                onChange={(e) => handleConfigChange('ignorePrefix', e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
              <label
                htmlFor="ignorePrefix"
                style={checkboxLabelStyle}
              >
                忽略行前缀
              </label>
            </div>
            <div style={descriptionStyle}>
              自动移除 "1. "、"2. " 等前缀符号
            </div>
          </div>

          {/* Character Count Input */}
          <div style={sectionStyle}>
            <label style={labelStyle}>字符数限制</label>
            <input
              type="number"
              min="0"
              max="100"
              value={localConfig.charCount}
              onChange={(e) =>
                handleConfigChange(
                  'charCount',
                  Math.max(0, Math.min(100, parseInt(e.target.value) || 0))
                )
              }
              style={inputStyle}
              onFocus={(e) => {
                e.target.style.borderColor = '#3b82f6';
                e.target.style.outline = 'none';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#d1d5db';
              }}
            />
            <div style={descriptionStyle}>
              {localConfig.charCount === 0
                ? '显示完整文本行'
                : `每行最多显示 ${localConfig.charCount} 个字符`}
            </div>
          </div>

          {/* Case Sensitivity Toggle */}
          <div style={sectionStyle}>
            <div style={checkboxContainerStyle}>
              <input
                type="checkbox"
                id="caseSensitive"
                checked={localConfig.caseSensitive || false}
                onChange={(e) => handleConfigChange('caseSensitive', e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
              <label
                htmlFor="caseSensitive"
                style={checkboxLabelStyle}
              >
                区分大小写
              </label>
            </div>
            <div style={descriptionStyle}>
              匹配时是否考虑大小写差异
            </div>
          </div>

          {/* Color Preview */}
          <div style={sectionStyle}>
            <label style={labelStyle}>颜色预览</label>
            <div style={previewStyle}>
              <div style={colorPreviewStyle}>
                <div style={colorSampleStyle(DEFAULT_HIGHLIGHT_COLORS.matched)}>
                  ✓ 匹配
                </div>
                <div style={colorSampleStyle(DEFAULT_HIGHLIGHT_COLORS.unmatched)}>
                  ✗ 未匹配
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={buttonGroupStyle}>
            <button
              style={secondaryButtonStyle}
              onClick={handleReset}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#e5e7eb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#f3f4f6';
              }}
            >
              重置
            </button>
            <button
              style={primaryButtonStyle}
              onClick={handleApply}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#2563eb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#3b82f6';
              }}
            >
              应用
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HighlightSettings;
