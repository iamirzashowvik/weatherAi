import { Component, ErrorInfo, ReactNode } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { styles } from '../../styles/common';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

/**
 * Error Boundary component that catches JavaScript errors in component tree.
 * Displays fallback UI instead of crashing the entire app.
 *
 * @param children - Child components to render
 * @param fallback - Optional custom fallback UI
 *
 * @example
 * <ErrorBoundary>
 *   <App />
 * </ErrorBoundary>
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    // In production, you would send this to an error reporting service
    // Example: Sentry.captureException(error, { extra: { errorInfo } });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <SafeAreaView style={errorStyles.safeArea}>
          <ScrollView contentContainerStyle={errorStyles.content}>
            <View style={errorStyles.container}>
              <View style={errorStyles.iconContainer}>
                <Text style={errorStyles.icon}>⚠️</Text>
              </View>
              <Text style={errorStyles.title}>Something went wrong</Text>
              <Text style={errorStyles.message}>
                The app encountered an unexpected error. Please restart the app or contact support if the problem persists.
              </Text>
              {this.state.error && __DEV__ ? (
                <View style={errorStyles.errorDetails}>
                  <Text style={errorStyles.errorTitle}>Error Details:</Text>
                  <Text style={errorStyles.errorText}>{this.state.error.toString()}</Text>
                </View>
              ) : null}
              <Text style={errorStyles.version}>Version: 1.0.0</Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const errorStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff1f2',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  container: {
    alignItems: 'center',
    gap: 16,
  },
  iconContainer: {
    backgroundColor: '#fecdd3',
    borderRadius: 40,
    height: 80,
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#9f1239',
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#be123c',
    textAlign: 'center',
    lineHeight: 24,
  },
  errorDetails: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    width: '100%',
    gap: 8,
    marginTop: 16,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#9f1239',
  },
  errorText: {
    fontSize: 12,
    color: '#be123c',
    fontFamily: 'monospace',
  },
  version: {
    fontSize: 12,
    color: '#be123c',
    marginTop: 16,
  },
});