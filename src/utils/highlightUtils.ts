import { HighlightConfig, HighlightResult } from '../types/annotation.types';

/**
 * Default highlight configuration
 */
export const DEFAULT_HIGHLIGHT_CONFIG: HighlightConfig = {
  ignorePrefix: true,
  charCount: 20,
  caseSensitive: false,
};

/**
 * Default highlight colors (green for matched, orange for unmatched)
 */
export const DEFAULT_HIGHLIGHT_COLORS = {
  matched: '#10b981',
  unmatched: '#f97316',
};

/**
 * Extract elements from input data based on configuration
 * This function extracts structured elements (like titles, list items) from text
 */
export function extractElements(inputData: string, config: HighlightConfig): HighlightResult[] {
  const lines = inputData.split('\n').filter(line => line.trim().length > 0);
  const results: HighlightResult[] = [];

  lines.forEach((line, index) => {
    let extractedText = line.trim();

    // Remove prefix if configured
    if (config.ignorePrefix) {
      // Remove numbered prefixes like "1. ", "2. ", etc.
      extractedText = extractedText.replace(/^\d+\.\s*/, '');
      // Remove bullet points
      extractedText = extractedText.replace(/^[-•*]\s*/, '');
      // Remove other common prefixes
      extractedText = extractedText.replace(/^[第\d+]+[章节条款]\s*/, '');
    }

    // Truncate to character count if configured (and not 0)
    if (config.charCount > 0 && extractedText.length > config.charCount) {
      extractedText = extractedText.substring(0, config.charCount);
    }

    results.push({
      originalText: line,
      extractedText: extractedText,
      isMatched: false, // Will be determined later
      lineNumber: index + 1,
    });
  });

  return results;
}

/**
 * Check if elements appear in the response text
 */
function matchElementsInResponse(
  elements: HighlightResult[],
  responseText: string,
  config: HighlightConfig
): HighlightResult[] {
  const searchContent = config.caseSensitive
    ? responseText
    : responseText.toLowerCase();

  return elements.map(element => {
    const searchText = config.caseSensitive
      ? element.extractedText
      : element.extractedText.toLowerCase();

    return {
      ...element,
      isMatched: searchContent.includes(searchText),
    };
  });
}

/**
 * Generate highlight results by combining extraction and matching
 */
export function generateHighlightResults(
  inputData: string,
  responseText: string,
  config: HighlightConfig = DEFAULT_HIGHLIGHT_CONFIG
): HighlightResult[] {
  // Extract elements from input data
  const elements = extractElements(inputData, config);

  // Match elements against response
  return matchElementsInResponse(elements, responseText, config);
}

/**
 * Count matched and unmatched elements
 */
export function countHighlightResults(results: HighlightResult[]): {
  matched: number;
  unmatched: number;
  total: number;
} {
  return {
    matched: results.filter(r => r.isMatched).length,
    unmatched: results.filter(r => !r.isMatched).length,
    total: results.length,
  };
}

/**
 * Cache for highlight results to improve performance
 */
class HighlightCache {
  private cache = new Map<string, HighlightResult[]>();
  private maxSize = 100;

  generateKey(inputData: string, responseText: string, config: HighlightConfig): string {
    return JSON.stringify({ inputData, responseText, config });
  }

  get(key: string): HighlightResult[] | undefined {
    return this.cache.get(key);
  }

  set(key: string, results: HighlightResult[]): void {
    if (this.cache.size >= this.maxSize) {
      // Remove oldest entry (first entry in map)
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }
    this.cache.set(key, results);
  }

  clear(): void {
    this.cache.clear();
  }
}

export const highlightCache = new HighlightCache();
