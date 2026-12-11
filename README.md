# LLM Annotation Platform

A high-performance web-based annotation platform for reviewing and editing LLM-generated responses with real-time collaboration features.

## Features

- **High Performance**: Handles 1000+ annotation entries with < 100ms response time
- **Virtual Scrolling**: Efficient rendering using @tanstack/react-virtual
- **Auto-Save**: Debounced localStorage persistence (300ms delay)
- **3-Column Interface**: Input data | Original response | Edited response
- **Visual Feedback**: Breathing red animation for critical items
- **Keyboard Navigation**: Full keyboard shortcuts support
- **Real-time Stats**: Live annotation progress tracking
- **Type Safety**: Full TypeScript coverage with strict mode
- **Responsive Design**: Mobile-friendly interface using Tailwind CSS

## Tech Stack

- **Build Tool**: Vite
- **Framework**: React 18+ with TypeScript
- **Styling**: Tailwind CSS
- **Virtual Scrolling**: @tanstack/react-virtual
- **State Management**: React Context + custom hooks

## Getting Started

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Project Structure

```
src/
├── components/           # React components
│   ├── AnnotationGrid/   # Main 3-column grid layout
│   ├── StatusBar/        # Status indicators
│   ├── VirtualGridList/  # Virtual scrolling implementation
│   └── WarningHighlight/ # Breathing animation component
├── hooks/                # Custom React hooks
│   ├── useDebounce.ts
│   ├── useLocalStorage.ts
│   ├── useAnnotationData.ts
│   └── useKeyboardNavigation.ts
├── services/             # Business logic
│   ├── annotationService.ts
│   ├── mockDataService.ts
│   └── storageService.ts
├── types/                # TypeScript definitions
│   └── annotation.types.ts
├── App.tsx               # Root component
├── main.tsx              # Entry point
└── index.css             # Global styles
```

## Usage

### Basic Usage

The platform automatically initializes with 1000+ mock annotation entries on first load. Each entry contains:

1. **Input Data**: The original prompt/input to the LLM
2. **Original Response**: The LLM's generated response
3. **Edited Response**: Editable textarea for annotations

### Keyboard Shortcuts

- `↑/↓` or `j/k`: Navigate between entries
- `Enter`: Focus on selected entry
- `Escape`: Clear focus/filters
- `Ctrl/Cmd + K`: Focus search input
- `Ctrl/Cmd + R`: Refresh data
- `Ctrl/Cmd + D`: Toggle debug info

### Features

#### Virtual Scrolling

The platform uses virtual scrolling to efficiently render only the visible items, ensuring smooth performance even with thousands of entries.

#### Auto-Save

All edits are automatically saved to localStorage after 300ms of inactivity. The save status is displayed in real-time.

#### Status Filtering

Click on status indicators in the StatusBar to filter entries:
- **Pending**: Items awaiting review
- **Completed**: Items that have been annotated
- **Deleted**: Items marked for deletion

#### Critical Items

Entries marked as critical display a breathing red animation to draw attention.

## Performance Optimization

### Virtual Scrolling

- **Estimated Row Height**: 200px (configurable)
- **Overscan**: 5 rows (renders 5 extra rows above/below viewport)
- **Memoization**: AnnotationRow component uses React.memo with custom comparison

### Debouncing

- **Auto-save Delay**: 300ms (configurable)
- **Filter Debounce**: 150ms (configurable)

### Animation Performance

- **GPU Acceleration**: CSS animations use `transform` and `opacity`
- **Will-change**: `transform, opacity` for breathing animation

## Data Persistence

### LocalStorage

All annotation data is automatically persisted to localStorage:

```typescript
// Data structure
interface StorageData {
  entries: AnnotationEntry[];
  version: string;
  lastSaved: number;
}
```

### Export/Import

```typescript
// Export data
const json = await storageService.exportData();

// Import data
await storageService.importData(json);
```

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Development

### Code Quality

- **TypeScript**: Strict mode enabled
- **ESLint**: Configured for React + TypeScript
- **Prettier**: Code formatting
- **Husky**: Pre-commit hooks

### Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

### Building

```bash
# Development build
npm run build:dev

# Production build
npm run build

# Analyze bundle size
npm run build:analyze
```

## Performance Benchmarks

### Entry Count Performance

| Entries | Initial Load | Switch Time | Scroll FPS |
|---------|--------------|-------------|------------|
| 100     | < 100ms      | < 50ms      | 60         |
| 1,000   | < 500ms      | < 100ms     | 60         |
| 10,000  | < 2s         | < 100ms     | 55-60      |

### Memory Usage

- **Base**: ~20MB
- **1000 entries**: ~25MB
- **10000 entries**: ~35MB

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

## Acknowledgments

Built with:
- [Vite](https://vitejs.dev/)
- [React](https://react.dev/)
- [TanStack Virtual](https://tanstack.com/virtual/latest)
- [Tailwind CSS](https://tailwindcss.com/)
