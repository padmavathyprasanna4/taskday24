import React, { useEffect, useMemo, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import ErrorFallback from "./ErrorFallback";

/**
 * This component demonstrates ALL requirements:
 * 1) Intro (shown as text)
 * 2) Basic ErrorBoundary setup (functional + react-error-boundary)
 * 3) Error simulation on button click
 * 4) Fallback UI
 * 5) Custom error message to fallback
 * 6) try/catch in event handler (sync)
 * 7) global error state (useState)
 * 8) wrap multiple children
 * 9) reset error state + rerender
 * 10) log errors to console
 * 11) async error handling in useEffect
 * 12) reusable boundary component
 * 13) multiple boundaries
 */

// 12) Reusable Boundary Component
function ReusableBoundary({ title, children, resetKeys = [], onReset }) {
  return (
    <div style={styles.section}>
      <h3 style={styles.sectionTitle}>{title}</h3>

      <ErrorBoundary
        FallbackComponent={ErrorFallback}
        resetKeys={resetKeys}
        onReset={onReset}
        onError={(error, info) => {
          // 10) Log errors
          console.error(`[ErrorBoundary] ${title}:`, error);
          console.error("[ComponentStack]:", info?.componentStack);
        }}
      >
        {children}
      </ErrorBoundary>
    </div>
  );
}

// 3) Component throws error when button is clicked (via state -> throw in render)
function CrashOnClick() {
  const [crash, setCrash] = useState(false);

  if (crash) {
    // 5) Custom error message
    throw new Error("Custom crash: Button-triggered error (CrashOnClick).");
  }

  return (
    <div style={styles.card}>
      <p style={styles.cardTitle}>3) Error Simulation</p>
      <button style={styles.button} onClick={() => setCrash(true)}>
        Click to Crash
      </button>
    </div>
  );
}

// 6) try/catch in event handler + 7) store in global error state
function TryCatchEventDemo({ setGlobalError }) {
  const handleSyncError = () => {
    try {
      throw new Error("Try-catch caught this sync error in click handler.");
    } catch (err) {
      console.warn("[TryCatchEventDemo] Caught:", err);
      setGlobalError(err); // 7) global error state
    }
  };

  return (
    <div style={styles.card}>
      <p style={styles.cardTitle}>6) Try-Catch (Sync)</p>
      <button style={styles.button} onClick={handleSyncError}>
        Trigger Sync Error (try/catch)
      </button>
      <p style={styles.smallText}>
        This error is handled by try/catch (not ErrorBoundary) and stored in global state.
      </p>
    </div>
  );
}

// 11) Async error handling: catch in effect -> store -> throw in render
function AsyncEffectDemo({ shouldFail }) {
  const [loading, setLoading] = useState(false);
  const [asyncError, setAsyncError] = useState(null);
  const [data, setData] = useState(null);

  const runAsync = async () => {
    try {
      setLoading(true);
      setAsyncError(null);
      setData(null);

      await new Promise((r) => setTimeout(r, 600));

      if (shouldFail) {
        throw new Error("Async failure: simulated API request failed in useEffect.");
      }

      setData({ message: "Async success: data loaded!" });
    } catch (err) {
      setAsyncError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAsync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldFail]);

  if (asyncError) {
    throw asyncError; // caught by ErrorBoundary
  }

  return (
    <div style={styles.card}>
      <p style={styles.cardTitle}>11) Async Error Handling</p>
      <button style={styles.button} onClick={runAsync} disabled={loading}>
        {loading ? "Loading..." : "Reload Async"}
      </button>
      <div style={{ marginTop: 10 }}>
        {data ? <span>✅ {data.message}</span> : <span>ℹ️ No data yet.</span>}
      </div>
    </div>
  );
}

function SafeWidget() {
  return (
    <div style={styles.card}>
      <p style={styles.cardTitle}>Safe Widget</p>
      <p style={styles.smallText}>This component does not crash.</p>
    </div>
  );
}

// 8) Wrap multiple children under one boundary
function MultipleChildrenArea({ setGlobalError }) {
  return (
    <div style={styles.grid}>
      <SafeWidget />
      <TryCatchEventDemo setGlobalError={setGlobalError} />
      <CrashOnClick />
    </div>
  );
}

export default function Task() {
  // 7) Global error state
  const [globalError, setGlobalError] = useState(null);

  // 9) Reset error state + rerender counter
  const [resetCounter, setResetCounter] = useState(0);

  // toggle async failing
  const [asyncShouldFail, setAsyncShouldFail] = useState(true);

  const resetAll = () => {
    setGlobalError(null);
    setResetCounter((c) => c + 1);
  };

  const resetKeys = useMemo(() => [resetCounter], [resetCounter]);

  return (
    <div style={styles.page}>
      {/* 1) Introduction */}
      <div style={styles.intro}>
        <h2 style={{ marginTop: 0 }}>1) Introduction to Error Boundaries</h2>
        <p style={{ margin: 0 }}>
          Error Boundaries catch errors in child components during render/lifecycle, preventing the whole app from
          crashing. Instead, they show a fallback UI. In functional components, we commonly use{" "}
          <code>react-error-boundary</code>.
        </p>
      </div>

      {/* 7) global error state display + 9) reset */}
      <div style={styles.globalBar}>
        <div>
          <strong>7) Global Error State:</strong>{" "}
          {globalError ? (
            <span style={{ color: "crimson" }}>{globalError.message}</span>
          ) : (
            <span style={{ color: "green" }}>No global errors</span>
          )}
        </div>

        <button style={styles.button} onClick={resetAll}>
          9) Reset Global State
        </button>
      </div>

      {/* 13) Multiple Error Boundaries */}
      <ReusableBoundary
        title="Boundary A: Wrap Multiple Children (Task 8) + Crash + Try/Catch"
        resetKeys={resetKeys}
        onReset={resetAll}
      >
        <MultipleChildrenArea setGlobalError={setGlobalError} />
      </ReusableBoundary>

      <ReusableBoundary
        title="Boundary B: Async Error Handling (Task 11)"
        resetKeys={[resetCounter, asyncShouldFail]}
        onReset={() => setResetCounter((c) => c + 1)}
      >
        <div style={styles.card}>
          <p style={styles.cardTitle}>Toggle Async Failure</p>
          <label style={styles.toggleRow}>
            <input
              type="checkbox"
              checked={asyncShouldFail}
              onChange={(e) => setAsyncShouldFail(e.target.checked)}
            />
            <span>{asyncShouldFail ? "Failing (shows fallback)" : "Success (shows data)"}</span>
          </label>
          <p style={styles.smallText}>
            Switch this to test fallback UI for async errors vs successful operation.
          </p>
        </div>

        <AsyncEffectDemo shouldFail={asyncShouldFail} />
      </ReusableBoundary>

      <ReusableBoundary
        title="Boundary C: Separate Boundary for One Widget (Task 13)"
        resetKeys={resetKeys}
        onReset={resetAll}
      >
        <SafeWidget />
      </ReusableBoundary>

      <div style={styles.note}>
        <p style={styles.smallText}>
          ✅ Tasks covered here: 2-13 (and intro #1). Fallback UI shows error.message (custom messages). Sync errors in
          event handlers are caught via try/catch. Async errors are handled in useEffect by storing error in state then
          throwing during render.
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
    padding: 20,
    maxWidth: 980,
    margin: "0 auto",
  },
  intro: {
    padding: 14,
    border: "1px solid #ddd",
    borderRadius: 12,
    marginBottom: 16,
    background: "#fafafa",
  },
  globalBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: 12,
    border: "1px solid #ddd",
    borderRadius: 10,
    marginBottom: 18,
  },
  section: {
    border: "1px solid #ddd",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  sectionTitle: {
    margin: "0 0 12px 0",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 12,
  },
  card: {
    border: "1px solid #eee",
    borderRadius: 12,
    padding: 14,
    background: "#fff",
  },
  cardTitle: {
    margin: 0,
    fontWeight: 700,
  },
  smallText: {
    marginTop: 10,
    fontSize: 13,
    opacity: 0.85,
  },
  button: {
    padding: "8px 12px",
    borderRadius: 10,
    border: "1px solid #ccc",
    background: "white",
    cursor: "pointer",
    marginTop: 10,
  },
  toggleRow: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  note: {
    marginTop: 10,
    borderTop: "1px solid #eee",
    paddingTop: 10,
  },
};
