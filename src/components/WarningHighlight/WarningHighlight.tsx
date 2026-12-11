import React from 'react';

/**
 * WarningHighlight component properties
 */
interface WarningHighlightProps {
  /** Whether to show the warning highlight */
  isActive: boolean;
  /** Child elements to highlight */
  children: React.ReactNode;
  /** Optional custom CSS class */
  className?: string;
  /** Optional custom style */
  style?: React.CSSProperties;
  /** Intensity of the animation (low, medium, high) */
  intensity?: 'low' | 'medium' | 'high';
  /** Whether to show a border glow effect */
  showGlow?: boolean;
}

/**
 * WarningHighlight Component
 * Provides a breathing red animation for critical items that need attention
 * Uses GPU-accelerated CSS animations for optimal performance
 *
 * @component
 * @example
 * ```tsx
 * <WarningHighlight isActive={entry.is_critical} intensity="high">
 *   <div className="critical-content">
 *     This item needs immediate attention
 *   </div>
 * </WarningHighlight>
 * ```
 */
const WarningHighlight: React.FC<WarningHighlightProps> = ({
  isActive,
  children,
  className = '',
  style,
  intensity = 'medium',
  showGlow = true,
}) => {
  // Animation intensity mapping
  const intensityStyles = {
    low: {
      animationDuration: '3s',
      opacity: 0.8,
    },
    medium: {
      animationDuration: '2s',
      opacity: 0.6,
    },
    high: {
      animationDuration: '1s',
      opacity: 0.4,
    },
  };

  const currentIntensity = intensityStyles[intensity];

  // Base styles
  const baseStyles: React.CSSProperties = {
    position: 'relative',
    transition: 'all 0.3s ease',
    borderRadius: '0.375rem',
  };

  // Active warning styles (without animation)
  const activeStyles: React.CSSProperties = isActive
    ? {
        backgroundColor: `rgba(239, 68, 68, ${currentIntensity.opacity})`,
        boxShadow: showGlow
          ? `0 0 10px rgba(239, 68, 68, 0.3)`
          : undefined,
        border: '2px solid rgba(239, 68, 68, 0.8)',
      }
    : {};

  const combinedStyles = {
    ...baseStyles,
    ...activeStyles,
    ...style,
  };

  const containerClassName = `warning-highlight ${isActive ? 'warning-highlight--active' : ''} ${className}`.trim();

  return (
    <div
      className={containerClassName}
      style={combinedStyles}
      aria-live="polite"
      aria-atomic="true"
    >
      {children}
      {isActive && (
        <span className="sr-only" role="alert">
          This item requires attention
        </span>
      )}
    </div>
  );
};

/**
 * Simplified version for inline warnings
 */
interface InlineWarningProps {
  isActive: boolean;
  message?: string;
  className?: string;
}

export const InlineWarning: React.FC<InlineWarningProps> = ({
  isActive,
  message = '⚠️ Requires attention',
  className = '',
}) => {
  if (!isActive) return null;

  return (
    <span className={`inline-warning ${className}`.trim()}>
      <style>{`
        .inline-warning {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.25rem 0.5rem;
          background-color: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 0.25rem;
          color: #dc2626;
          font-size: 0.875rem;
          font-weight: 500;
        }
      `}</style>
      {message}
    </span>
  );
};

/**
 * Pulse warning component for temporary indicators
 */
interface PulseWarningProps {
  isActive: boolean;
  children: React.ReactNode;
  pulseCount?: number;
  className?: string;
}

export const PulseWarning: React.FC<PulseWarningProps> = ({
  isActive,
  children,
  pulseCount = 3,
  className = '',
}) => {
  if (!isActive) {
    return <>{children}</>;
  }

  return (
    <>
      <style>{`
        @keyframes pulse-red {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
          }
          50% {
            box-shadow: 0 0 0 10px rgba(239, 68, 68, 0);
          }
        }

        .pulse-warning {
          animation: pulse-red 2s ${pulseCount};
        }
      `}</style>
      <div className={`pulse-warning ${className}`.trim()}>
        {children}
      </div>
    </>
  );
};

export default WarningHighlight;
