import React, { useEffect, useRef, useState } from 'react';
import { checkLineMatch } from '../utils/matchUtils';
import type { GlobalSettings } from '../types';

interface HighlightedResponseProps {
    response: string;
    inputLines: string[];
    settings: GlobalSettings;
    onChange: (value: string) => void;
}

/**
 * HighlightedResponse Component
 *
 * A smart editable component that:
 * - Highlights matching text from input data in amber/yellow
 * - Preserves line breaks using white-space: pre-wrap
 * - Allows editing via contenteditable
 * - Shows visual indicators for which input lines are covered
 */
export const HighlightedResponse: React.FC<HighlightedResponseProps> = ({
    response,
    inputLines,
    settings,
    onChange,
}) => {
    const contentRef = useRef<HTMLDivElement>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [textContent, setTextContent] = useState(response);

    // Sync text content with response prop
    useEffect(() => {
        setTextContent(response);
    }, [response]);

    /**
     * Escape special regex characters
     */
    const escapeRegex = (str: string): string => {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    };

    /**
     * Generate highlighted HTML from response text
     */
    const generateHighlightedHtml = (text: string): string => {
        if (!text) return '';

        let html = text;
        const processedRanges: Array<{ start: number; end: number }> = [];

        // Find all matches from input lines
        for (const line of inputLines) {
            const { isTarget, isMatched } = checkLineMatch(
                line,
                text,
                settings.threshold,
                settings.ignorePrefix
            );

            if (isTarget && isMatched) {
                // Clean the line (remove prefix if needed)
                let cleanedLine = line.trim();
                if (settings.ignorePrefix) {
                    const regex = /^(\d+[\.、]|\-\s?|[一二三四五六七八九十]+、)\s*/;
                    cleanedLine = cleanedLine.replace(regex, '');
                }

                // Find all occurrences of cleanedLine in the text
                const escapedLine = escapeRegex(cleanedLine);
                const regex = new RegExp(escapedLine, 'gi');
                let match;

                while ((match = regex.exec(text)) !== null) {
                    const start = match.index;
                    const end = start + match[0].length;

                    // Check if this range overlaps with already processed ranges
                    const overlaps = processedRanges.some(
                        range => start < range.end && end > range.start
                    );

                    if (!overlaps) {
                        processedRanges.push({ start, end });
                    }
                }
            }
        }

        // Sort ranges by start position
        processedRanges.sort((a, b) => a.start - b.start);

        // Build HTML with highlights
        if (processedRanges.length === 0) {
            return escapeHtml(text);
        }

        let result = '';
        let lastEnd = 0;

        for (const range of processedRanges) {
            // Add text before this highlight
            if (range.start > lastEnd) {
                result += escapeHtml(text.substring(lastEnd, range.start));
            }

            // Add highlighted text
            result += `<mark class="bg-amber-200 text-amber-900 rounded px-0.5">${escapeHtml(text.substring(range.start, range.end))}</mark>`;
            lastEnd = range.end;
        }

        // Add remaining text
        if (lastEnd < text.length) {
            result += escapeHtml(text.substring(lastEnd));
        }

        return result;
    };

    /**
     * Escape HTML special characters
     */
    const escapeHtml = (str: string): string => {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    };

    /**
     * Handle input events from contenteditable
     */
    const handleInput = () => {
        if (contentRef.current) {
            const newText = contentRef.current.innerText || '';
            setTextContent(newText);
            onChange(newText);
        }
    };

    /**
     * Handle focus and blur events
     */
    const handleFocus = () => setIsEditing(true);
    const handleBlur = () => {
        setIsEditing(false);
        // Re-render with highlights when done editing
        if (contentRef.current) {
            contentRef.current.innerHTML = generateHighlightedHtml(textContent);
        }
    };

    /**
     * Calculate match coverage
     */
    const calculateCoverage = (): { matched: number; total: number; percentage: number } => {
        let targetLines = 0;
        let matchedLines = 0;

        for (const line of inputLines) {
            const { isTarget, isMatched } = checkLineMatch(
                line,
                textContent,
                settings.threshold,
                settings.ignorePrefix
            );

            if (isTarget) {
                targetLines++;
                if (isMatched) {
                    matchedLines++;
                }
            }
        }

        const percentage = targetLines > 0 ? Math.round((matchedLines / targetLines) * 100) : 0;
        return { matched: matchedLines, total: targetLines, percentage };
    };

    const coverage = calculateCoverage();
    const highlightedHtml = generateHighlightedHtml(textContent);

    return (
        <div className="flex flex-col h-full">
            {/* Header with coverage indicator */}
            <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <span className="font-bold text-blue-800">模型响应</span>
                    <span className="text-xs font-normal bg-blue-200 text-blue-800 px-2 py-0.5 rounded">
                        {isEditing ? '编辑中...' : '查看模式'}
                    </span>
                </div>
                <div className="flex items-center space-x-3">
                    {/* Coverage indicator */}
                    <div className="flex items-center space-x-1 text-xs">
                        <span className="text-slate-500">覆盖率:</span>
                        <span className={`font-semibold px-2 py-0.5 rounded ${
                            coverage.percentage >= 80 ? 'bg-emerald-100 text-emerald-700' :
                            coverage.percentage >= 50 ? 'bg-amber-100 text-amber-700' :
                            'bg-red-100 text-red-700'
                        }`}>
                            {coverage.percentage}%
                        </span>
                        <span className="text-slate-500">
                            ({coverage.matched}/{coverage.total} 行)
                        </span>
                    </div>
                    {/* Color legend */}
                    <div className="flex items-center space-x-1 text-xs text-slate-500">
                        <span>图例:</span>
                        <span className="flex items-center space-x-0.5">
                            <span className="w-3 h-3 bg-amber-200 rounded"></span>
                            <span>已匹配</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* Content editable area */}
            <div
                ref={contentRef}
                contentEditable
                suppressContentEditableWarning
                className="flex-1 w-full p-4 overflow-y-auto focus:outline-none focus:ring-inset focus:ring-2 focus:ring-blue-400 text-slate-800 leading-relaxed transition-all"
                style={{
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    minHeight: '200px',
                }}
                dangerouslySetInnerHTML={{ __html: highlightedHtml }}
                onInput={handleInput}
                onFocus={handleFocus}
                onBlur={handleBlur}
                placeholder="在此修改模型响应..."
            />

            {/* Empty state placeholder */}
            {textContent.trim().length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <p className="text-slate-400 text-sm">在此修改模型响应...</p>
                </div>
            )}
        </div>
    );
};
