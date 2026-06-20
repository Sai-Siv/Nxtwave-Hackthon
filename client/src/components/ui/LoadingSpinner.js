import React from 'react';

const LoadingSpinner = ({ message = "Loading..." }) => (
  <div style={{
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px",
    color: "var(--text-secondary)",
    height: "100%"
  }}>
    <div style={{
      width: "40px",
      height: "40px",
      border: "3px solid var(--border-light)",
      borderTop: "3px solid var(--primary-indigo)",
      borderRadius: "50%",
      animation: "spin 1s linear infinite",
      marginBottom: "16px"
    }} />
    <p style={{ fontWeight: "500" }}>{message}</p>
    <style jsx>{`
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `}</style>
  </div>
);

export default LoadingSpinner;
