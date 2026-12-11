import React, { useState, useEffect, useCallback } from 'react';
import { AnnotationFilter, AnnotationStatus, HighlightConfig } from './types/annotation.types';
import { useAnnotationData } from './hooks/useAnnotationData';
import { generateMockAnnotations } from './services/mockDataService';
import { annotationService } from './services/annotationService';
import { settingsService } from './services/settingsService';
import StatusBar from './components/StatusBar/StatusBar';
import AnnotationEditor from './components/AnnotationEditor/AnnotationEditor';
import { DEFAULT_HIGHLIGHT_CONFIG } from './utils/highlightUtils';

/**
 * Main Application Component - Single Entry Editor Mode
 * Displays one annotation entry at a time with navigation
 *
 * @component
 */
function App() {
  // Main data management
  const {
    entries,
    filteredEntries,
    stats,
    isLoading,
    error,
    updateEntry,
    updateEditedResponse,
    refresh,
    hasError,
    isEmpty,
  } = useAnnotationData();

  // UI State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentFilter, setCurrentFilter] = useState<AnnotationFilter>({});
  const [searchQuery, setSearchQuery] = useState('');

  // Highlight State - Initialize from localStorage or use defaults
  const [highlightConfig, setHighlightConfig] = useState<HighlightConfig>(() => {
    const saved = settingsService.loadHighlightSettings();
    return saved.config;
  });
  const [enableHighlight, setEnableHighlight] = useState(() => {
    const saved = settingsService.loadHighlightSettings();
    return saved.enabled;
  });

  // Get current entry
  const currentEntry = filteredEntries[currentIndex] || null;

  // Initialize data on mount
  useEffect(() => {
    const initializeData = async () => {
      await annotationService.initializeWithMockData(generateMockAnnotations);
    };

    initializeData();
  }, []);

  // Save highlight settings whenever they change
  useEffect(() => {
    settingsService.saveHighlightSettings(highlightConfig);
  }, [highlightConfig]);

  // Save highlight enabled state whenever it changes
  useEffect(() => {
    settingsService.saveHighlightEnabled(enableHighlight);
  }, [enableHighlight]);

  // Handle entry update
  const handleUpdateEntry = useCallback(async (updates: Partial<any>) => {
    if (!currentEntry) return;

    if (updates.edited_response !== undefined) {
      await updateEditedResponse(currentEntry.id, updates.edited_response);
    } else {
      await updateEntry(currentEntry.id, updates);
    }
  }, [currentEntry, updateEntry, updateEditedResponse]);

  // Navigation handlers
  const handlePrevious = useCallback(() => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(filteredEntries.length - 1, prev + 1));
  }, [filteredEntries.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in textarea
      if (e.target instanceof HTMLTextAreaElement) return;

      switch (e.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          handlePrevious();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          handleNext();
          break;
        case 'Home':
          e.preventDefault();
          setCurrentIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setCurrentIndex(filteredEntries.length - 1);
          break;
        case 'c':
        case 'C':
          if (e.ctrlKey || e.metaKey) {
            // Ctrl/Cmd + C - handled by browser copy
          }
          break;
        case 's':
        case 'S':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            // Manual save
            if (currentEntry) {
              handleUpdateEntry(currentEntry);
            }
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handlePrevious, handleNext, filteredEntries.length, currentEntry, handleUpdateEntry]);

  // Handle status filter click
  const handleStatusClick = useCallback((status: AnnotationStatus) => {
    setCurrentFilter((prev: AnnotationFilter) => {
      const newFilter = { ...prev, status: prev.status === status ? undefined : status };
      // Reset to first entry when filter changes
      setTimeout(() => setCurrentIndex(0), 0);
      return newFilter;
    });
  }, []);

  // Handle search
  const handleSearchChange = useCallback((e: { target: { value: string } }) => {
    setSearchQuery(e.target.value);
    // Reset to first entry when search changes
    setTimeout(() => setCurrentIndex(0), 0);
  }, []);

  // Apply filter whenever filter changes
  useEffect(() => {
    if (searchQuery.trim() !== '') {
      // Search is handled by useAnnotationData hook
      // Just update current index if needed
      if (currentIndex >= filteredEntries.length) {
        setCurrentIndex(Math.max(0, filteredEntries.length - 1));
      }
    } else if (currentFilter.status) {
      // Filter by status
      const filtered = entries.filter(entry => entry.status === currentFilter.status);
      if (filtered.length > 0 && currentIndex >= filtered.length) {
        setCurrentIndex(filtered.length - 1);
      }
    }
  }, [searchQuery, currentFilter, entries, currentIndex, filteredEntries.length]);

  // Main container style
  const appStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: '#f9fafb',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '1rem 1.5rem',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e5e7eb',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  };

  const controlsStyle: React.CSSProperties = {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
  };

  const searchInputStyle: React.CSSProperties = {
    padding: '0.5rem 0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    width: '250px',
  };

  const mainContentStyle: React.CSSProperties = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  };

  return (
    <div style={appStyle}>
      {/* Header */}
      <header style={headerStyle}>
        <div>
          <h1 style={titleStyle}>LLM 标注平台</h1>
          <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
            单条记录编辑模式 • 共 {filteredEntries.length} 条记录
          </p>
        </div>

        <div style={controlsStyle}>
          {/* Search Input */}
          <input
            type="text"
            placeholder="搜索记录... (Ctrl+K)"
            value={searchQuery}
            onChange={handleSearchChange}
            style={searchInputStyle}
          />

          {/* Refresh Button */}
          <button
            onClick={refresh}
            disabled={isLoading}
            style={{
              padding: '0.5rem 0.75rem',
              backgroundColor: '#f3f4f6',
              color: '#374151',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.5 : 1,
            }}
          >
            {isLoading ? '加载中...' : '刷新'}
          </button>
        </div>
      </header>

      {/* Status Bar */}
      <StatusBar
        stats={stats}
        isLoading={isLoading}
        error={error ? error.message : null}
        onStatusClick={handleStatusClick}
        animateCounters={true}
      />

      {/* Main Content */}
      <main style={mainContentStyle}>
        {hasError ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#dc2626',
              textAlign: 'center',
              padding: '2rem',
            }}
            role="alert"
          >
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.5rem' }}>
              数据加载错误
            </h2>
            <p style={{ fontSize: '1rem', marginBottom: '1rem' }}>
              {error?.message || '发生意外错误'}
            </p>
            <button
              onClick={refresh}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#dc2626',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                fontWeight: '500',
                cursor: 'pointer',
              }}
            >
              重试
            </button>
          </div>
        ) : isEmpty || filteredEntries.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#9ca3af',
              textAlign: 'center',
              padding: '2rem',
            }}
          >
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.5rem', color: '#6b7280' }}>
              没有找到标注记录
            </h2>
            <p style={{ fontSize: '1rem', marginBottom: '1rem' }}>
              {searchQuery ? '尝试调整搜索关键词' : '点击刷新按钮初始化示例数据'}
            </p>
            <button
              onClick={refresh}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                fontWeight: '500',
                cursor: 'pointer',
              }}
            >
              初始化数据
            </button>
          </div>
        ) : currentEntry ? (
          <AnnotationEditor
            entry={currentEntry}
            onUpdate={handleUpdateEntry}
            onPrevious={handlePrevious}
            onNext={handleNext}
            currentIndex={currentIndex}
            totalCount={filteredEntries.length}
            hasPrevious={currentIndex > 0}
            hasNext={currentIndex < filteredEntries.length - 1}
            highlightConfig={highlightConfig}
            enableHighlight={enableHighlight}
            onHighlightConfigChange={setHighlightConfig}
            onHighlightEnabledChange={setEnableHighlight}
          />
        ) : null}
      </main>

      {/* Keyboard Shortcuts Help */}
      <div
        style={{
          position: 'fixed',
          bottom: '1rem',
          right: '1rem',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          padding: '1rem',
          borderRadius: '0.5rem',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
          fontSize: '0.75rem',
          color: '#6b7280',
          maxWidth: '200px',
        }}
      >
        <div style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#374151' }}>
          ⌨️ 快捷键
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem' }}>
          <div>← ↑</div><div>上一条</div>
          <div>→ ↓</div><div>下一条</div>
          <div>Home</div><div>第一条</div>
          <div>End</div><div>最后一条</div>
          <div>Ctrl+S</div><div>保存</div>
        </div>
      </div>
    </div>
  );
}

export default App;
