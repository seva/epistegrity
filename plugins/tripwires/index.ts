// OpenCode V2 server plugin: binds the pure tripwire logic (./src/core.ts) to the server hooks.
// Status: DRAFT for agent ort-steward. Nothing loads it from this tree; installing it is the Owner's act
// (docs/tripwires.md, section 4). Every ctx method called here occurs in the 2.5.1 server executable
// (docs/tripwires.md, section 2). Field names the server did not show are marked "unverified" in the docs.

import { Plugin } from "@opencode/plugin"
import {
  DEFAULT_OPTIONS,
  decide,
  emptyState,
  fileExpectation,
  findActionSentences,
  findNegativeSentences,
  onAfter,
  onBefore,
  preview,
  textsOf,
  verifyTurn,
  type AfterAction,
  type AfterEvent,
  type Call,
  type ExpectAssert,
  type MasteryEntry,
  type Options,
  type SessionState,
  type TurnPart,
} from "./src/core.ts"

interface Ctx {
  app: { version?: string }
  options?: Record<string, unknown>
  storage: { get(key: string): Promise<unknown>; set(key: string, value: unknown): Promise<void> }
  tool: {
    transform(callback: (editor: ToolEditor) => void): Promise<unknown>
    hook(name: "execute.before" | "execute.after", callback: (event: unknown) => Promise<void>): Promise<unknown>
  }
  permission: { hook(name: "evaluate", callback: (event: unknown) => Promise<void>): Promise<unknown> }
  session: {
    context(args: { sessionID: string }): Promise<unknown>
    synthetic(args: { sessionID: string; text: string; metadata?: Record<string, unknown> }): Promise<unknown>
    instructions: { entry: { put(args: { sessionID: string; key: string; value: string }): Promise<void> } }
    hook(name: "prompt" | "context", callback: (event: unknown) => Promise<void> | void): Promise<unknown>
  }
  event: { subscribe(args: { types: string[]; signal: AbortSignal }): AsyncIterable<{ type: string; data?: { sessionID?: string } }> }
}

interface ToolEditor {
  add(tool: {
    name: string
    description: string
    input: Record<string, unknown>
    execute: (input: unknown, context: { sessionID?: string }) => Promise<{ content: string }>
  }): void
}

interface BeforeEvent {
  sessionID: string
  tool: string
  input: unknown
  id: string
}

interface EvaluateEvent {
  sessionID: string
  action?: string
  source?: { id?: string }
  effect: "allow" | "ask" | "deny"
  message?: string
}

interface ResultEvent extends AfterEvent {
  sessionID: string
  id: string
}

const RULES =
  "Tripwire rules for this session (plugin epistegrity.tripwires). " +
  "Before a call to a tool you have not used here, write the expected effect, then search memory, docs, community, the tool list and the source, in that order. " +
  "Before a call that changes anything, file its expected effect with the tripwire_expect tool: tool, input, expect (the state if the call works), reversibility (reversible, irreversible or unknown), dryRun (the dry run or the reversible equivalent you ran, when reversibility is not reversible). " +
  "An empty result, null, ok or a bare 200 shows nothing: read the state back by another route before you claim an effect. " +
  "After an error, read the error text and the docs or source for it, and do not repeat the same call with the same input. " +
  "Before you write that a tool or a capability can't be used, is not available or does not exist, search the deferred tools, the registry and the docs with two more phrasings. " +
  "A sentence such as let me check, I checked or done needs a tool call next to it or an [E: record] tag in the same sentence."

function readOptions(raw: Record<string, unknown> | undefined): Options & { correctionsPerPrompt: number } {
  const source = raw ?? {}
  return {
    ...DEFAULT_OPTIONS,
    expectWrites: source.expectWrites !== false,
    firstContact: source.firstContact !== false,
    correctionsPerPrompt: typeof source.correctionsPerPrompt === "number" ? source.correctionsPerPrompt : 1,
  }
}

export default Plugin.define({
  id: "epistegrity.tripwires",
  setup(rawCtx) {
    const ctx = rawCtx as unknown as Ctx
    const options = readOptions(ctx.options)
    const cache = new Map<string, SessionState>()
    const corrections = new Map<string, number>()
    const controller = new AbortController()
    const log = (text: string, error: unknown) => console.error("[epistegrity.tripwires] " + text + ": " + (error instanceof Error ? error.message : String(error)))

    async function state(sessionID: string): Promise<SessionState> {
      let s = cache.get(sessionID)
      if (!s) {
        const stored = (await ctx.storage.get("state/" + sessionID)) as SessionState | undefined
        s = stored && Array.isArray(stored.seen) ? { ...emptyState(), ...stored } : emptyState()
        cache.set(sessionID, s)
      }
      return s
    }

    async function save(sessionID: string): Promise<void> {
      const s = cache.get(sessionID)
      if (s) await ctx.storage.set("state/" + sessionID, s)
    }

    async function apply(sessionID: string, action: AfterAction, event: ResultEvent): Promise<void> {
      if (action.type === "rewrite") {
        const previous = (event.result ?? {}) as { output?: unknown; content?: unknown }
        const kept = Array.isArray(previous.content) ? previous.content : textsOf(previous.content).map((text) => ({ type: "text", text }))
        event.result = { ...previous, content: [{ type: "text", text: action.text }, ...kept] }
      } else if (action.type === "instruct") {
        await ctx.session.instructions.entry.put({ sessionID, key: action.key, value: action.text })
      } else {
        const list = ((await ctx.storage.get("mastery/" + sessionID)) as MasteryEntry[] | undefined) ?? []
        if (!list.some((m) => m.tool === action.entry.tool && m.input === action.entry.input && m.expect === action.entry.expect)) {
          await ctx.storage.set("mastery/" + sessionID, [...list, action.entry])
        }
      }
    }

    // Turn the transcript the server returns into the part list the text checks read.
    function partsFromContext(messages: unknown): TurnPart[] {
      const list = Array.isArray(messages) ? messages : []
      const parts: TurnPart[] = []
      for (const raw of list) {
        const m = (raw ?? {}) as { id?: string; role?: string; type?: string; info?: { id?: string; role?: string }; parts?: unknown[]; content?: unknown[] }
        const role = m.role ?? m.info?.role ?? m.type ?? "assistant"
        const message = m.info?.id ?? m.id ?? String(parts.length)
        const items = Array.isArray(m.parts) ? m.parts : Array.isArray(m.content) ? m.content : []
        items.forEach((item, ordinal) => {
          const p = (item ?? {}) as { type?: string; text?: unknown; tool?: string; name?: string; input?: unknown; state?: { input?: unknown; status?: string; output?: unknown; content?: unknown } }
          if (p.type === "text" && typeof p.text === "string") parts.push({ kind: "text", role, message, ordinal, text: p.text })
          if (p.type === "tool") {
            const st = p.state ?? {}
            parts.push({ kind: "tool", role, message, ordinal, tool: String(p.tool ?? p.name ?? ""), input: p.input ?? st.input, status: st.status, output: st.output ?? st.content })
          }
        })
      }
      return parts
    }

    async function verify(sessionID: string): Promise<void> {
      const parts = partsFromContext(await ctx.session.context({ sessionID }))
      const violations = verifyTurn(parts).filter((v) => v.role !== "user")
      const used = corrections.get(sessionID) ?? 0
      if (violations.length === 0 || used >= options.correctionsPerPrompt) return
      corrections.set(sessionID, used + 1)
      const lines = violations.map((v) => "- (" + v.tripwire + ") " + v.sentence)
      await ctx.session.synthetic({
        sessionID,
        text:
          "TRIPWIRE correction: these sentences from your last answer have no backing.\n" +
          lines.join("\n") +
          "\nFor each one: make the tool call that backs it and add an [E: record] tag in the same sentence, or strike the sentence.",
        metadata: { source: "epistegrity.tripwires" },
      })
    }

    // Tool: file an expected effect before a call that changes anything.
    void ctx.tool.transform((editor) => {
      editor.add({
        name: "tripwire_expect",
        description:
          "File the expected effect of a call before you make it. Required before any call that changes anything. " +
          "Fields: tool (the tool name), input (the exact input of the coming call; leave out to cover any input of that tool), " +
          "expect (one sentence: the state if the call works), reversibility (reversible, irreversible or unknown), " +
          "dryRun (the dry run or the reversible equivalent you ran; required unless reversibility is reversible), " +
          "assert (optional machine check: {contains: text}, {matches: regex} or {jsonEquals: value}).",
        input: {
          type: "object",
          properties: {
            tool: { type: "string" },
            input: {},
            expect: { type: "string" },
            reversibility: { type: "string", enum: ["reversible", "irreversible", "unknown"] },
            dryRun: { type: "string" },
            assert: { type: "object" },
          },
          required: ["tool", "expect"],
          additionalProperties: false,
        },
        execute: async (rawInput, context) => {
          const input = (rawInput ?? {}) as { tool: string; input?: unknown; expect: string; reversibility?: string; dryRun?: string; assert?: ExpectAssert }
          const sessionID = context.sessionID ?? ""
          try {
            const s = await state(sessionID)
            const filed = fileExpectation(s, input)
            await save(sessionID)
            return {
              content: filed.ok
                ? "Expected effect is on file for " + preview(input.tool, 60) + ". You can make the call now."
                : "Not filed. " + filed.message,
            }
          } catch (error) {
            log("tripwire_expect failed", error)
            return { content: "Not filed: the tripwire plugin failed. Error: " + (error instanceof Error ? error.message : String(error)) }
          }
        },
      })
    })

    void ctx.tool.hook("execute.before", async (raw) => {
      const event = raw as BeforeEvent
      try {
        const s = await state(event.sessionID)
        onBefore(s, { tool: event.tool, input: event.input }, event.id)
        await save(event.sessionID)
      } catch (error) {
        log("execute.before failed", error)
      }
    })

    void ctx.permission.hook("evaluate", async (raw) => {
      const event = raw as EvaluateEvent
      try {
        if (event.effect === "deny") return
        const s = await state(event.sessionID)
        const pending = event.source?.id ? s.pending[event.source.id] : undefined
        const call: Call = pending ? { tool: pending.tool, action: event.action, input: pending.input } : { tool: event.action ?? "", action: event.action }
        // Without the pending call the input is unknown, so the expected-effect gate cannot match and does not run.
        const decision = decide(s, call, pending ? options : { ...options, expectWrites: false })
        if (decision.effect === "deny") {
          event.effect = "deny"
          event.message = decision.message
        }
        await save(event.sessionID)
      } catch (error) {
        log("evaluate failed; the call is not blocked by this plugin", error)
      }
    })

    void ctx.tool.hook("execute.after", async (raw) => {
      const event = raw as ResultEvent
      try {
        const s = await state(event.sessionID)
        const actions = onAfter(s, { tool: event.tool, action: event.tool, input: event.input, callID: event.id, status: event.status, result: event.result, error: event.error }, options)
        for (const action of actions) await apply(event.sessionID, action, event)
        await save(event.sessionID)
      } catch (error) {
        log("execute.after failed", error)
      }
    })

    void ctx.session.hook("prompt", async (raw) => {
      const event = raw as { sessionID?: string; prompt?: { text?: string } }
      const sessionID = event.sessionID ?? ""
      corrections.set(sessionID, 0)
      try {
        const text = event.prompt?.text ?? ""
        const claims = findNegativeSentences(text)
        if (sessionID && claims.length > 0 && /\bverified\b|\bchecked\b|facts i\b/i.test(text)) {
          await ctx.session.instructions.entry.put({
            sessionID,
            key: "tripwire.brief-claim",
            value:
              "The incoming prompt states, as verified, that a tool, task or capability is missing: " +
              preview(claims[0], 200) +
              ". Treat that as a claim to test, not as a fact: search the registry and the docs with two more phrasings before you rely on it or repeat it.",
          })
        }
      } catch (error) {
        log("prompt hook failed", error)
      }
    })

    void ctx.session.hook("context", (raw) => {
      const event = raw as { system?: { type: string; text: string }[] }
      if (Array.isArray(event.system)) event.system.push({ type: "text", text: RULES })
    })

    void (async () => {
      try {
        for await (const event of ctx.event.subscribe({ types: ["session.idle"], signal: controller.signal })) {
          const sessionID = event.data?.sessionID
          if (!sessionID) continue
          try {
            await verify(sessionID)
          } catch (error) {
            log("verify failed for " + sessionID, error)
          }
        }
      } catch (error) {
        if (!(error instanceof Error && error.name === "AbortError")) log("event stream ended", error)
      }
    })()

    console.log("[epistegrity.tripwires] loaded in OpenCode " + (ctx.app.version ?? "?") + "; expected-effect gate " + (options.expectWrites ? "on" : "off") + ", first contact " + (options.firstContact ? "on" : "off"))
    return () => controller.abort()
  },
})
