import React from 'react';
import { AnnotationStats } from '../../types/annotation.types';

/**
 * StatusBar component properties
 */
interface StatusBarProps {
  /** Statistics to display */
  stats: AnnotationStats;
  /** Optional loading state */
  isLoading?: boolean;
  /** Optional error message */
  error?: string | null;
  /** Optional custom CSS class */
  className?: string;
  /** Optional custom style */
  style?: React.CSSProperties;
  /** Optional callback when clicking on status items */
  onStatusClick?: (status: 'pending' | 'completed' | 'deleted') => void;
  /** Whether to show animated counters */
  animateCounters?: boolean;
}

/**
 * Individual status item component
 */
interface StatusItemProps {
  label: string;
  count: number;
  color: string;
  bgColor: string;
  onClick?: () => void;
  animate?: boolean;
}

const StatusItem: React.FC<StatusItemProps> = ({
  label,
  count,
  color,
  bgColor,
  onClick,
  animate = false,
}) => {
  const [displayCount, setDisplayCount] = React.useState(count);

  React.useEffect(() => {
    if (animate) {
      const duration = 500;
      const steps = 20;
      const increment = (count - displayCount) / steps;
      let current = displayCount;
      let step = 0;

      const timer = setInterval(() => {
        step++;
        current += increment;
        if (step >= steps) {
          setDisplayCount(count);
          clearInterval(timer);
        } else {
          setDisplayCount(Math.round(current));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    } else {
      setDisplayCount(count);
    }
  }, [count, animate, displayCount]);

  return (
    <div
      className={`status-item ${onClick ? 'status-item--clickable' : ''}`.trim()}
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.5rem 0.75rem',
        backgroundColor: bgColor,
        borderRadius: '0.375rem',
        color: color,
        fontSize: '0.875rem',
        fontWeight: '500',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
        userSelect: 'none',
      }}
      onMouseEnter={onClick ? (e) => {
        e.currentTarget.style.transform = 'scale(1.05)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
      } : undefined}
      onMouseLeave={onClick ? (e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = 'none';
      } : undefined}
    >
      <span className="status-item__label" style={{ opacity: 0.8 }}>
        {label}:
      </span>
      <span
        className="status-item__count"
        style={{
          fontSize: '1.125rem',
          fontWeight: '600',
          minWidth: '1.5rem',
          textAlign: 'center',
        }}
      >
        {displayCount}
      </span>
    </div>
  );
};

/**
 * StatusBar Component
 * Displays annotation statistics and status indicators with interactive filtering
 *
 * @component
 * @example
 * ```tsx
 * <StatusBar
 *   stats={{
 *     total: 1000,
 *     pending: 700,
 *     completed: 250,
 *     deleted: 50,
 *     critical: 100
 *   }}
 *   onStatusClick={(status) => console.log('Filter by:', status)}
 *   animateCounters={true}
 * />
 * ```
 */
const StatusBar: React.FC<StatusBarProps> = ({
  stats,
  isLoading = false,
  error = null,
  className = '',
  style,
  onStatusClick,
  animateCounters = false,
}) => {
  // Calculate completion percentage
  const completionPercentage = stats.total > 0
    ? Math.round((stats.completed / (stats.total - stats.deleted)) * 100)
    : 0;

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem 1.5rem',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e5e7eb',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    ...style,
  };

  const progressContainerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.5rem 0.75rem',
    backgroundColor: '#f9fafb',
    borderRadius: '0.375rem',
    border: '1px solid #e5e7eb',
  };

  const progressBarStyle: React.CSSProperties = {
    width: '150px',
    height: '8px',
    backgroundColor: '#e5e7eb',
    borderRadius: '9999px',
    overflow: 'hidden',
    position: 'relative',
  };

  const progressFillStyle: React.CSSProperties = {
    height: '100%',
    width: `${completionPercentage}%`,
    backgroundColor: completionPercentage >= 80
      ? '#10b981' // green
      : completionPercentage >= 50
      ? '#f59e0b' // amber
      : '#ef4444', // red
    transition: 'width 0.5s ease',
    borderRadius: '9999px',
  };

  return (
    <>
      <style>{`
        .status-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 1rem;
        }

        .status-item--clickable:hover {
          transform: scale(1.05);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        @media (max-width: 768px) {
          .status-bar {
            flex-direction: column;
            align-items: stretch;
          }

          .status-item {
            flex: 1;
            justify-content: center;
          }
        }
      `}</style>
      <div className={`status-bar ${className}`.trim()} style={containerStyle}>
        {/* Progress Section */}
        <div style={progressContainerStyle}>
          <span style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '500' }}>
            Progress
          </span>
          <div style={progressBarStyle}>
            <div style={progressFillStyle} />
          </div>
          <span style={{ fontSize: '0.875rem', color: '#374151', fontWeight: '600', minWidth: '3rem', textAlign: 'right' }}>
            {completionPercentage}%
          </span>
        </div>

        {/* Status Items */}
        <StatusItem
          label="Total"
          count={stats.total}
          color="#1f2937"
          bgColor="#f3f4f6"
        />

        <StatusItem
          label="Pending"
          count={stats.pending}
          color="#d97706"
          bgColor="#fef3c7"
          onClick={() => onStatusClick?.('pending')}
          animate={animateCounters}
        />

        <StatusItem
          label="Completed"
          count={stats.completed}
          color="#059669"
          bgColor="#d1fae5"
          onClick={() => onStatusClick?.('completed')}
          animate={animateCounters}
        />

        <StatusItem
          label="Deleted"
          count={stats.deleted}
          color="#dc2626"
          bgColor="#fee2e2"
          onClick={() => onStatusClick?.('deleted')}
          animate={animateCounters}
        />

        {stats.critical > 0 && (
          <StatusItem
            label="⚠️ Critical"
            count={stats.critical}
            color="#dc2626"
            bgColor="#fee2e2"
            animate={animateCounters}
          />
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 0.75rem',
              color: '#6b7280',
              fontSize: '0.875rem',
            }}
          >
            <svg
              style={{
                animation: 'spin 1s linear infinite',
                width: '1rem',
                height: '1rem',
              }}
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                style={{ opacity: 0.25 }}
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                style={{ opacity: 1 }}
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Loading...
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div
            style={{
              padding: '0.5rem 0.75rem',
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              borderRadius: '0.375rem',
              fontSize: '0.875rem',
              fontWeight: '500',
            }}
            role="alert"
          >
            Error: {error}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default StatusBar;
