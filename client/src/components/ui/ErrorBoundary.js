import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: "48px",
          textAlign: "center",
          backgroundColor: "var(--bg-slate)",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <div className="card" style={{ padding: "40px", maxWidth: "500px", width: "100%" }}>
            <h2 style={{ color: "var(--danger-red)", marginBottom: "16px" }}>🚨 Something went wrong!</h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
              {this.state.error?.message || "An unexpected error occurred"}
            </p>
            <button
              className="btn-primary"
              onClick={() => window.location.reload()}
            >
              🔄 Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
