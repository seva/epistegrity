// OpenCode V2 server plugin: binds the tripwire logic (./src/core.ts) to the server hooks.
// Status: DRAFT for agent ort-steward. Nothing loads it from this tree; installing it is the Owner's act
// (docs/tripwires.md, section 5). Every ctx method called here occurs in the 2.5.1 server executable
// (docs/tripwires.md, section 3). Field names the server did not show are listed as unverified there.

import { Plugin } from "@opencode/plugin"
import { partsFromContext, readOptions, type PluginOptions } from "./src/binding.ts"
import { isTurnEnd, sameDirectory } from "./src/scope.ts"
import {
  decide,
  emptyState,
  evaluationCall,
  fileExpectation,
  findActionSentences,
  onAfter,
  onBefore,
  preview,
  resultWithNotice,
  verifyTurn,
  verifiedNegativeClaim,
  type AfterAction,
  type AfterEvent,
  type MasteryEntry,
  type SessionState,
} from "./src/core.ts"

interface Ctx {
  app: { version?: string }
  location?: { directory?: string }
  options?: Record<string, unknown>
  storage: { get(key: string): Promise<unknown>; set(key: string, value: unknown): Promise<void> }
  tool: {
    transform(callback: (editor: ToolEditor) => void): Promise<unknown>
    hook(name: "execute.before" | "execute.after", callback: (event: unknown) => Promise<void>): Promise<unknown>
  }
  permission: { hook(name: "evaluate", callback: (event: unknown) => Promise<void>): Promise<unknown> }
  session: {
    get(args: { sessionID: string }): Promise<unknown>
    context(args: { sessionID: string }): Promise<unknown>
    synthetic(args: { sessionID: string; text: string; metadata?: Record<string, unknown> }): Promise<unknown>
    instructions: { entry: { put(args: { sessionID: string; key: string; value: string }): Promise<void> } }
    hook(name: "prompt" | "context", callback: (event: unknown) => Promise<void> | void): Promise<unknown>
  }
  event: { subscribe(args: { types?: string[]; signal: AbortSignal }): AsyncIterable<{ type: string; data?: { sessionID?: string } }> }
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
  "Before a call that changes anything, file its expected effect with the tripwire_expect tool: tool, input (the exact input of the coming call), expect (the state if the call works), reversibility (reversible, irreversible or unknown), dryRun (the dry run or the reversible equivalent you ran, when reversibility is not reversible). " +
  "An empty result, null, ok or a bare 200 shows nothing: read the state back by another route before you claim an effect. " +
  "After an error, read the error text and the docs or source for it, and do not repeat the same call with the same input. " +
  "Before you write that a tool or a capability can't be used, is not available or does not exist, search the deferred tools, the registry and the docs with two more phrasings. " +
  "A sentence such as let me check, I checked or done needs a tool call next to it or an [E: record] tag in the same sentence."

export default Plugin.define({
  id: "epistegrity.tripwires",
  setup(rawCtx) {
    const ctx = rawCtx as unknown as Ctx
    const options: PluginOptions = readOptions(ctx.options)
    const cache = new Map<string, SessionState>()
    const corrections = new Map<string, number>()
    const controller = new AbortController()

    // One JSON line per event, with the session id, so a reader can follow one session in the log.
    const log = (level: "error" | "info", event: string, sessionID: string | undefined, detail: Record<string, unknown> = {}) => {
      console[level](JSON.stringify({ level, plugin: "epistegrity.tripwires", event, sessionID, ...detail }))
    }
    const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))
    // The directory of the location that loaded this plugin. Sessions elsewhere are not touched.
    const home = ctx.location?.directory

    // True when a session runs in the location of this plugin. The event stream carries every session of the server.
    async function inLocation(sessionID: string): Promise<boolean> {
      try {
        // The read returns an object with one key, `data`, as the context read does.
        const info = (await ctx.session.get({ sessionID })) as { directory?: string; data?: { directory?: string } } | undefined
        return sameDirectory(info?.directory ?? info?.data?.directory, home)
      } catch (error) {
        log("error", "session.get.failed", sessionID, { message: messageOf(error) })
        return false
      }
    }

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
        event.result = resultWithNotice(event.result, action.text)
      } else if (action.type === "instruct") {
        await ctx.session.instructions.entry.put({ sessionID, key: action.key, value: action.text })
      } else {
        const list = ((await ctx.storage.get("mastery/" + sessionID)) as MasteryEntry[] | undefined) ?? []
        if (!list.some((m) => m.tool === action.entry.tool && m.input === action.entry.input && m.expect === action.entry.expect)) {
          await ctx.storage.set("mastery/" + sessionID, [...list, action.entry])
        }
      }
    }

    // Runs when a turn ends. A correction is posted at most correctionsPerPrompt times per prompt.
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

    // Tool: file the expected effect of a call before the call. Every field is checked in fileExpectation.
    void ctx.tool.transform((editor) => {
      editor.add({
        name: "tripwire_expect",
        description:
          "File the expected effect of a call before you make it. Required before any call that changes anything. " +
          "Fields: tool (the tool name), input (the exact input of the coming call; required), " +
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
          required: ["tool", "input", "expect"],
          additionalProperties: false,
        },
        execute: async (rawInput, context) => {
          const sessionID = context.sessionID ?? ""
          try {
            const s = await state(sessionID)
            const filed = fileExpectation(s, rawInput as { tool?: unknown; input?: unknown; expect?: unknown; reversibility?: unknown; dryRun?: unknown; assert?: unknown } | undefined)
            await save(sessionID)
            return {
              content: filed.ok
                ? "Expected effect is on file for " + preview(String(rawInput && typeof rawInput === "object" ? (rawInput as { tool?: unknown }).tool : ""), 60) + ". You can make the call now."
                : filed.message,
            }
          } catch (error) {
            log("error", "tripwire_expect.failed", sessionID, { message: messageOf(error) })
            return { content: "Not filed: the tripwire plugin failed. Error: " + messageOf(error) }
          }
        },
      })
    })

    // Records the call under its call id before it runs.
    void ctx.tool.hook("execute.before", async (raw) => {
      const event = raw as BeforeEvent
      try {
        const s = await state(event.sessionID)
        onBefore(s, { tool: event.tool, input: event.input }, event.id)
        await save(event.sessionID)
      } catch (error) {
        log("error", "execute.before.failed", event.sessionID, { message: messageOf(error) })
      }
    })

    // Denies a call that breaks a before-the-call rule. The denial text reaches the model.
    void ctx.permission.hook("evaluate", async (raw) => {
      const event = raw as EvaluateEvent
      try {
        if (event.effect === "deny") return
        const s = await state(event.sessionID)
        const { call, rules } = evaluationCall(s, event.source?.id, event.action, options)
        const decision = decide(s, call, rules)
        if (decision.effect === "deny") {
          event.effect = "deny"
          event.message = decision.message
        }
        await save(event.sessionID)
      } catch (error) {
        log("error", "evaluate.failed", event.sessionID, { message: messageOf(error), note: "the call is not blocked by this plugin" })
      }
    })

    // Applies the after-the-call rules: error, silent result, mismatch, mastery.
    void ctx.tool.hook("execute.after", async (raw) => {
      const event = raw as ResultEvent
      try {
        const s = await state(event.sessionID)
        const actions = onAfter(s, { tool: event.tool, action: event.tool, input: event.input, callID: event.id, status: event.status, result: event.result, error: event.error }, options)
        for (const action of actions) await apply(event.sessionID, action, event)
        await save(event.sessionID)
      } catch (error) {
        log("error", "execute.after.failed", event.sessionID, { message: messageOf(error) })
      }
    })

    // A prompt that states a missing tool or capability as verified gets an entry that marks it as a claim to test.
    void ctx.session.hook("prompt", async (raw) => {
      const event = raw as { sessionID?: string; prompt?: { text?: string } }
      const sessionID = event.sessionID ?? ""
      corrections.set(sessionID, 0)
      try {
        const claim = verifiedNegativeClaim(event.prompt?.text ?? "")
        if (sessionID && claim) {
          await ctx.session.instructions.entry.put({
            sessionID,
            key: "tripwire.brief-claim",
            value:
              "The incoming prompt states, as verified, that a tool, task or capability is missing: " +
              claim +
              ". Treat that as a claim to test, not as a fact: search the registry and the docs with two more phrasings before you rely on it or repeat it.",
          })
        }
      } catch (error) {
        log("error", "prompt.failed", sessionID, { message: messageOf(error) })
      }
    })

    // The rules travel with every model request of the session.
    void ctx.session.hook("context", (raw) => {
      const event = raw as { system?: { type: string; text: string }[] }
      if (Array.isArray(event.system)) event.system.push({ type: "text", text: RULES })
    })

    // The text checks run when a turn ends: unbacked action claim, negative claim.
    void (async () => {
      try {
        // No type filter in the subscription: with one, the server delivered no event in the install test of 2026-12-16. The selection is made here.
        const stream = ctx.event.subscribe({ signal: controller.signal })
        for await (const event of stream) {
          if (!isTurnEnd(event.type, event.data)) continue
          const sessionID = event.data?.sessionID
          if (!sessionID || !(await inLocation(sessionID))) continue
          try {
            await verify(sessionID)
          } catch (error) {
            log("error", "verify.failed", sessionID, { message: messageOf(error) })
          }
        }
      } catch (error) {
        if (!(error instanceof Error && error.name === "AbortError")) log("error", "event_stream.ended", undefined, { message: messageOf(error) })
      }
    })()

    log("info", "loaded", undefined, { version: ctx.app.version ?? null, expectWrites: options.expectWrites, firstContact: options.firstContact })
    return () => controller.abort()
  },
})
