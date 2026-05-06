const BASE = "http://localhost:3001";

export type LogLevel = "info" | "warn" | "error" | "debug";

export interface LogEntry {
  id: string;
  level: LogLevel;
  message: string;
  timestamp: string;
  service: string;
}

export interface CreateLogRequest {
  level: LogLevel;
  message: string;
  service: string;
}

export async function getLogs(): Promise<LogEntry[]> {
  const res = await fetch(`${BASE}/logs`);
  return res.json();
}

export async function createLog(body: CreateLogRequest): Promise<LogEntry> {
  const res = await fetch(`${BASE}/logs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

export async function deleteLog(id: string): Promise<void> {
  await fetch(`${BASE}/logs/${id}`, { method: "DELETE" });
}

export async function clearLogs(): Promise<void> {
  await fetch(`${BASE}/logs/clear`, { method: "DELETE" });
}
