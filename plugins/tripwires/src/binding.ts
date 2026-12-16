// Pure helpers for the server binding. No import from the OpenCode SDK, so they run under node --test.
import { DEFAULT_OPTIONS, type Options, type TurnPart } from "./core.ts"

export type PluginOptions = Options & { correctionsPerPrompt: number }

export function readOptions(raw: Record<string, unknown> | undefined): PluginOptions {
  const source = raw ?? {}
  return {
    ...DEFAULT_OPTIONS,
    expectWrites: source.expectWrites !== false,
    firstContact: source.firstContact !== false,
    correctionsPerPrompt: typeof source.correctionsPerPrompt === "number" ? source.correctionsPerPrompt : 1,
  }
}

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

// Turns the transcript the server returns into the part list the text checks read.
// The server returns an object with one key, `data`, that holds the messages. An array is accepted as well.
// Accepts a message with its id and role at the top, or inside an `info` block; parts in `parts` or `content`.
export function partsFromContext(messages: unknown): TurnPart[] {
  const envelope = messages as { data?: unknown } | undefined
  const list: unknown[] = Array.isArray(messages) ? messages : Array.isArray(envelope?.data) ? envelope.data : []
  const parts: TurnPart[] = []
  for (const raw of list) {
    const m = (raw ?? {}) as { id?: string; role?: string; type?: string; text?: unknown; info?: { id?: string; role?: string }; parts?: unknown[]; content?: unknown[] }
    const role = m.role ?? m.info?.role ?? m.type ?? "assistant"
    // Only user and assistant text is read. System and idle messages are not claims by the agent.
    if (role !== "user" && role !== "assistant") continue
    const message = m.info?.id ?? m.id ?? String(parts.length)
    const items = Array.isArray(m.parts) ? m.parts : Array.isArray(m.content) ? m.content : []
    // A user message carries its text at the top level and no parts array.
    if (items.length === 0 && typeof m.text === "string") parts.push({ kind: "text", role, message, ordinal: 0, text: m.text })
    items.forEach((item, ordinal) => {
      const p = (item ?? {}) as {
        type?: string
        text?: unknown
        tool?: string
        name?: string
        input?: unknown
        state?: { input?: unknown; status?: string; output?: unknown; content?: unknown }
      }
      if (p.type === "text" && typeof p.text === "string") parts.push({ kind: "text", role, message, ordinal, text: p.text })
      if (p.type === "tool") {
        const st = p.state ?? {}
        parts.push({ kind: "tool", role, message, ordinal, tool: String(p.tool ?? p.name ?? ""), input: p.input ?? st.input, status: st.status, output: st.output ?? st.content })
      }
    })
  }
  return parts
}
