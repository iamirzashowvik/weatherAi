import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Navigator } from './src/app/navigation/Navigator';
import { ErrorBoundary } from './src/app/providers/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
    },
  },
});

/**
 * Main Weather-AI Companion application entry point.
 * Wrapped with ErrorBoundary for production resilience.
 */
export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Navigator />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
