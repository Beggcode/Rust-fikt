import { useEffect, useState } from "react";
import { clearLogs, createLog, deleteLog, getLogs } from "./api";
import type { LogEntry, LogLevel } from "./api";
import "./App.css";

const LEVEL_COLORS: Record<LogLevel, string> = {
  info: "#4ade80",
  warn: "#facc15",
  error: "#f87171",
  debug: "#60a5fa",
};

const SERVICES = ["auth", "api", "database", "cache", "worker"];
const LEVELS: LogLevel[] = ["info", "warn", "error", "debug"];

function randomLog() {
  const messages: Record<LogLevel, string[]> = {
    info: ["Request completed", "User logged in", "Cache hit", "Job finished"],
    warn: ["Slow query detected", "Memory usage high", "Retry attempt 2/3", "Rate limit approaching"],
    error: ["Connection refused", "Auth token expired", "Null reference", "Timeout exceeded"],
    debug: ["Entering handler", "Cache miss", "Payload received", "Query executed"],
  };
  const level = LEVELS[Math.floor(Math.random() * LEVELS.length)];
  const msgs = messages[level];
  return {
    level,
    message: msgs[Math.floor(Math.random() * msgs.length)],
    service: SERVICES[Math.floor(Math.random() * SERVICES.length)],
  };
}

export default function App() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getLogs().then(setLogs);
  }, []);

  async function handleSend() {
    setLoading(true);
    const entry = await createLog(randomLog());
    setLogs((prev) => [entry, ...prev]);
    setLoading(false);
  }

  async function handleDelete(id: string) {
    await deleteLog(id);
    setLogs((prev) => prev.filter((l) => l.id !== id));
  }

  async function handleClear() {
    await clearLogs();
    setLogs([]);
  }

  return (
    <div style={{ fontFamily: "monospace", maxWidth: 800, margin: "0 auto", padding: 24 }}>
      <h1 style={{ marginBottom: 4 }}>Rust Log Dashboard</h1>
      <p style={{ color: "#888", marginTop: 0, marginBottom: 24 }}>
        Backed by an axum server at localhost:3001
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        <button onClick={handleSend} disabled={loading}>
          {loading ? "Sending..." : "Send random log"}
        </button>
        <button onClick={handleClear} disabled={logs.length === 0} style={{ color: "#f87171" }}>
          Clear all
        </button>
        <span style={{ marginLeft: "auto", color: "#888", alignSelf: "center" }}>
          {logs.length} entries
        </span>
      </div>

      {logs.length === 0 ? (
        <p style={{ color: "#555" }}>No logs yet. Send one!</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {logs.map((log) => (
            <div
              key={log.id}
              style={{
                display: "grid",
                gridTemplateColumns: "60px 80px 1fr auto",
                gap: 12,
                alignItems: "center",
                padding: "8px 12px",
                background: "#111",
                borderRadius: 6,
                borderLeft: `3px solid ${LEVEL_COLORS[log.level]}`,
              }}
            >
              <span style={{ color: LEVEL_COLORS[log.level], fontWeight: "bold" }}>
                {log.level.toUpperCase()}
              </span>
              <span style={{ color: "#888" }}>{log.service}</span>
              <span>{log.message}</span>
              <button
                onClick={() => handleDelete(log.id)}
                style={{ background: "none", border: "none", color: "#555", cursor: "pointer", padding: "0 4px" }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
