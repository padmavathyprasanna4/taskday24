import React from "react";

export default function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div style={styles.box}>
      <h2 style={{ margin: 0 }}>⚠️ Something went wrong!</h2>
      <p style={{ marginTop: 10 }}>
        <strong>Error:</strong> {error?.message || "Unknown error"}
      </p>

      <button style={styles.btn} onClick={resetErrorBoundary}>
        Reset / Try Again
      </button>
    </div>
  );
}

const styles = {
  box: {
    padding: 16,
    borderRadius: 12,
    border: "2px solid crimson",
    background: "#fff5f5",
    textAlign: "center",
  },
  btn: {
    padding: "8px 12px",
    borderRadius: 10,
    border: "1px solid #ccc",
    background: "white",
    cursor: "pointer",
    marginTop: 10,
  },
};
