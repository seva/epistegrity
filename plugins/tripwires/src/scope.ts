// Scope of the idle verifier. This module has its own file path: the server caches plugin modules by path,
// and a changed file at a known path is not read again without a service restart (install test, 2026-12-16).

// Two paths name the same directory when they differ only in slash direction, letter case or a trailing slash.
export function sameDirectory(a: string | undefined, b: string | undefined): boolean {
  const norm = (p: string | undefined) => (p ?? "").replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase()
  return norm(a) !== "" && norm(a) === norm(b)
}

// The events that mark the end of a turn: `session.status` with status "idle", or `session.idle`.
export function isTurnEnd(type: string, data: unknown): boolean {
  const status = (data as { status?: unknown } | null | undefined)?.status
  return type === "session.idle" || (type === "session.status" && status === "idle")
}
