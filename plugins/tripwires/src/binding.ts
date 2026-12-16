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

// Turns the transcript the server returns into the part list the text checks read.
// Accepts a message with its id and role at the top, or inside an `info` block; parts in `parts` or `content`.
export function partsFromContext(messages: unknown): TurnPart[] {
  const list = Array.isArray(messages) ? messages : []
  const parts: TurnPart[] = []
  for (const raw of list) {
    const m = (raw ?? {}) as { id?: string; role?: string; type?: string; info?: { id?: string; role?: string }; parts?: unknown[]; content?: unknown[] }
    const role = m.role ?? m.info?.role ?? m.type ?? "assistant"
    const message = m.info?.id ?? m.id ?? String(parts.length)
    const items = Array.isArray(m.parts) ? m.parts : Array.isArray(m.content) ? m.content : []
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
