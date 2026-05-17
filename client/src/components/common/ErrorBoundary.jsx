import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card surface-elevated" style={{ margin: '2rem', textAlign: 'center', padding: '2rem' }}>
          <h2 className="text-headline-medium">Something went wrong</h2>
          <p className="text-body-medium">{this.state.error?.message}</p>
          <button className="btn" onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;