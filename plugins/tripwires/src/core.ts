// Pure tripwire logic: no imports, no I/O.
// Shared by the live plugin (../index.ts) and the replay harness (./replay.ts): the text checks and the call classification run in both.
// Hook event shapes mirror OpenCode 2.5.1; the record is docs/tripwires.md, section 3.

export type CallClass = "read" | "search" | "write" | "other"
export type SearchKind = "memory" | "docs" | "registry" | "source" | "shell"

export interface Call {
  tool: string
  action?: string
  input: unknown
}

export type ExpectAssert = { contains: string } | { matches: string } | { jsonEquals: unknown }

export interface Expectation {
  tool: string
  key: string
  expect: string
  reversibility: "reversible" | "irreversible" | "unknown"
  dryRun?: string
  assert?: ExpectAssert
}

export interface MasteryEntry {
  tool: string
  input: string
  result: string
  expect: string
  failureSignatures: string[]
}

export interface SessionState {
  seen: string[]
  briefed: string[]
  pending: Record<string, Call>
  expectations: Record<string, Expectation>
  errored: Record<string, string>
  silent?: { tool: string }
  mismatch?: { expected: string; got: string }
  mastery: MasteryEntry[]
}

export function emptyState(): SessionState {
  return { seen: [], briefed: [], pending: {}, expectations: {}, errored: {}, mastery: [] }
}

export interface Options {
  expectWrites: boolean
  firstContact: boolean
  transientErrors: RegExp[]
}

export const DEFAULT_OPTIONS: Options = {
  expectWrites: true,
  firstContact: true,
  transientErrors: [/ETIMEDOUT|ECONNRESET|ECONNREFUSED|ENOTFOUND|rate ?limit|\b429\b|\b50[234]\b|timed? ?out|temporarily unavailable|service unavailable/i],
}

export type Decision = { effect: "allow" } | { effect: "deny"; tripwire: string; message: string }

export type AfterAction =
  | { type: "rewrite"; text: string }
  | { type: "instruct"; key: string; text: string }
  | { type: "mastery"; entry: MasteryEntry }

export interface AfterEvent {
  tool: string
  action?: string
  input: unknown
  callID?: string
  status: "completed" | "error"
  result?: unknown
  error?: unknown
}

// ---------- keys and text helpers ----------

export function stableStringify(value: unknown): string {
  if (value === undefined) return "null"
  if (value === null || typeof value !== "object") return JSON.stringify(value)
  if (Array.isArray(value)) return "[" + value.map(stableStringify).join(",") + "]"
  const obj = value as Record<string, unknown>
  const keys = Object.keys(obj).sort().filter((k) => obj[k] !== undefined)
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + stableStringify(obj[k])).join(",") + "}"
}

export function hash(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, "0")
}

export function callKey(tool: string, input: unknown): string {
  return tool + ":" + hash(stableStringify(input === undefined ? null : input))
}

export function preview(text: string, max = 160): string {
  const t = String(text).replace(/\s+/g, " ").trim()
  return t.length > max ? t.slice(0, max) + "..." : t
}

export function errorText(error: unknown): string {
  if (error == null) return "unknown error"
  if (typeof error === "string") return error
  const e = error as { message?: string; error?: unknown }
  return e.message ?? (e.error !== undefined ? preview(stableStringify(e.error)) : "unknown error")
}

export function commandOf(input: unknown): string {
  const i = input as { command?: unknown } | undefined
  return i && typeof i.command === "string" ? i.command : ""
}

// ---------- call classification ----------

const WRITE_WORDS =
  /\b(?:git (?:add|commit|checkout|switch|restore|reset|clean|push|pull|fetch|merge|rebase|stash|apply|rm|mv|tag (?:-d|-d)|init|clone|worktree|branch (?:-d|-D|-m|-M|--delete|--move)|remote (?:add|remove|rm|rename|set-url|prune|update|set-head))|npm (?:i|install|ci|publish|uninstall)|npx |pip3? install|bun (?:add|install|remove|publish)|Remove-Item|Rm-Item|Set-Content|Add-Content|Clear-Content|Out-File|New-Item|Copy-Item|Move-Item|Rename-Item|Invoke-WebRequest|Invoke-RestMethod|Start-Process|Stop-Process|taskkill|Stop-Service|Start-Service|Restart-Service|Set-ItemProperty|New-ScheduledTask|Register-ScheduledTask|Unregister-ScheduledTask|Set-ScheduledTask|Start-ScheduledTask|Stop-ScheduledTask|schtasks (?![/-]?query\b)|reg (?:add|delete|import)|sc (?:create|delete|stop|start)|\brm\b|\brmdir\b|\bdel\b|\bmv\b|\bcp\b|\btouch\b|chmod|chown|\bkill\b|\bcurl\b|\bwget\b|\btar\b|\bunzip\b|docker (?:rm|rmi|stop|kill|run|exec)|kubectl (?:apply|delete|create|scale)|terraform (?:apply|destroy)|gh (?:issue (?:create|close|edit|comment)|pr (?:create|merge|close|edit)|api)|Invoke-Expression|\biex\b)\b|--output(?:=|\s)/i
const REDIRECT = />>|[^&>]>[^&>]|<</
const SCRIPT_BLOCK =
  /foreach-object|\biex\b|invoke-expression|\{\s*\$_(?:\w+\s*)?=|\[scriptblock\]|\bcall\b|&\s*\(?(\$|\w+\.ps1|\w+\.cmd|\w+\.exe)/i
const READ_HEAD =
  /^(?:cd|ls|ll|dir|cat|type|head|tail|wc|grep|egrep|rg|findstr|select-string|get-content|gc|get-childitem|gci|get-item|gi|get-process|ps|get-service|get-ciminstance|get-scheduledtask|get-scheduledtaskinfo|schtasks (?:\/|-)query|get-date|get-command|get-nettcpconnection|netstat|tasklist|ipconfig|systeminfo|join-path|split-path|get-random|test-path|echo|write-output|whoami|pwd|hostname|sort-object|where-object|select-object|format-table|format-list|format-wide|out-string|out-null|measure-object|group-object|git status|git log|git diff|git show|git rev-parse|git describe|git branch|git tag|git remote|git ls-files|git blame|node --version|python --version|py --version|uname|printenv)\b/i

export function splitSegments(command: string): string[] {
  const out: string[] = []
  let cur = ""
  let quote: string | null = null
  for (let i = 0; i < command.length; i++) {
    const c = command[i]
    if (quote) {
      if (c === quote) quote = null
      cur += c
      continue
    }
    if (c === "'" || c === '"') {
      quote = c
      cur += c
      continue
    }
    if (c === "\n" || c === ";" || c === "&" || c === "|") {
      if ((c === "&" || c === "|") && command[i + 1] === c) i++
      out.push(cur)
      cur = ""
      continue
    }
    cur += c
  }
  out.push(cur)
  return out
}

// Contents of each parenthesis group that is not inside quotes.
function parenGroups(text: string): string[] {
  const out: string[] = []
  let depth = 0
  let start = 0
  let quote: string | null = null
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quote) {
      if (c === quote) quote = null
      continue
    }
    if (c === "'" || c === '"') quote = c
    else if (c === "(") {
      if (depth === 0) start = i + 1
      depth++
    } else if (c === ")" && depth > 0) {
      depth--
      if (depth === 0) out.push(text.slice(start, i))
    }
  }
  return out
}

// Contents of each brace group that is not inside quotes, nested groups included.
function braceGroups(text: string): string[] {
  const out: string[] = []
  let depth = 0
  let start = 0
  let quote: string | null = null
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quote) {
      if (c === quote) quote = null
      continue
    }
    if (c === "'" || c === '"') quote = c
    else if (c === "{") {
      if (depth === 0) start = i + 1
      depth++
    } else if (c === "}" && depth > 0) {
      depth--
      if (depth === 0) out.push(text.slice(start, i))
    }
  }
  return out
}

// Options that make "git branch" and "git tag" reads. Any other token after them is a name, so the call creates a ref.
const READ_REF_OPTIONS = new Set(["-a", "-r", "-v", "-vv", "-l", "-la", "-rr", "--list", "--all", "--remotes", "--verbose", "--show-current", "--contains", "--no-contains", "--merged", "--no-merged", "--points-at", "--column"])

// Methods that a script block may call on an object and stay read-only.
const READ_METHODS = /^(?:toString|trim|trimStart|trimEnd|startsWith|endsWith|contains|toLowerCase|toUpperCase|split|substring|indexOf|lastIndexOf|padStart|replace|join|keys|values|entries)$/i

function segmentReadOnly(segment: string): boolean {
  const s = segment.trim().replace(/^\(+\s*/, "").replace(/^\s*\$env:\w+\s*=\s*\S+\s*/, "")
  if (s === "") return true
  if (!READ_HEAD.test(s) || WRITE_WORDS.test(s) || REDIRECT.test(s) || SCRIPT_BLOCK.test(s)) return false
  // A command inside parentheses in a read-only segment must itself be read-only.
  for (const inner of parenGroups(s)) if (inner.trim() !== "" && !segmentReadOnly(inner)) return false
  // A command word inside a script block must be a read command. A word that starts an expression is not a command.
  for (const block of braceGroups(s)) {
    for (const piece of splitSegments(block)) {
      // A method call on an object in a script block must be a read method: $_.Delete() changes state.
      const method = /\.\s*([A-Za-z_]\w*)\s*\(/.exec(piece)?.[1]
      if (method && !READ_METHODS.test(method)) return false
      const word = /^\s*[^\s|;]+/.exec(piece)?.[0].trim()
      if (!word || /^[$(\-'"@{]/.test(word)) continue
      if (!READ_HEAD.test(word + " ")) return false
    }
  }
  const ref = /^(?:git branch|git tag)\b(.*)$/.exec(s)
  if (ref) {
    const tokens = ref[1].trim().split(/\s+/).filter(Boolean)
    if (!tokens.every((t) => READ_REF_OPTIONS.has(t))) return false
  }
  return true
}

export function isReadOnlyShell(command: string): boolean {
  if (typeof command !== "string" || command.trim() === "") return false
  if (WRITE_WORDS.test(command) || REDIRECT.test(command) || SCRIPT_BLOCK.test(command)) return false
  return splitSegments(command).every(segmentReadOnly)
}

// A write verb in a tool name makes the call a write, whatever else the name says. Unknown names are not writes here; the shell rule is the conservative one.
const STRONG_WRITE =
  /(creat|delet|remov|destroy|writ|store|send|insert|updat|upsert|modif|sav(?:e|ing)|\bput\b|patch|execut|\brun\b|\bstart\b|\bstop\b|restart|kill|publish|submit|register|deploy|merge|push|reset|upload|set_|\bset\b|move|renam|copy|archiv|toggle|enabl|disabl|assign|invit|attach|clear|truncat|replac|fire|trigger|dispatch|deliver|complete|clos(?:e|ing))/i
const READ_VERB = /(search|retriev|list|\bget\b|read|fetch|find|query|recall|check|health|status|view|show|describ|lookup|count|scan)/i
const READ_ACTIONS = new Set(["read", "glob", "grep", "webfetch", "websearch", "question", "skill", "opencode_list_mcp_resources", "opencode_read_mcp_resource", "opencode_models"])

export function classify(call: Call): CallClass {
  const action = call.action ?? call.tool
  if (action === "edit") return "write"
  if (action === "shell" || call.tool === "bash" || call.tool === "shell") return isReadOnlyShell(commandOf(call.input)) ? "read" : "write"
  if (action === "execute") return "other"
  if (READ_ACTIONS.has(action)) return "read"
  // An underscore is a word character in a regular expression, so it becomes a space before the name is tested.
  const name = (call.tool + " " + action).replace(/_/g, " ")
  if (STRONG_WRITE.test(name)) return "write"
  return READ_VERB.test(name) ? "search" : "other"
}

export function searchKind(call: Call): SearchKind | undefined {
  const cls = classify(call)
  if (cls !== "read" && cls !== "search") return undefined
  const action = (call.action ?? call.tool).toLowerCase()
  const tool = call.tool.toLowerCase()
  if (action === "shell") return "shell"
  if (action.startsWith("memory_") || tool.startsWith("memory_")) return "memory"
  if (/(list_mcp_(resources|events)|^search$|^search\b|list_tools|tool_list|opencode_list_mcp|opencode_models|_models$)/.test(action + " " + tool)) return "registry"
  if (action === "webfetch" || action === "websearch" || /docs|context7|manual|documentation/.test(tool)) return "docs"
  return "source"
}

// ---------- silent results ----------

const BARE =
  /^(?:ok|okay|success|succeeded|done|complete[d]?|true|yes|null|undefined|none|\{\}|\[\]|(?:status(?:_code)?|code|http)?\s*:?\s*(?:200|204)|no (?:output|content|results?|matches)|empty)$/i

export function textsOf(content: unknown): string[] {
  if (typeof content === "string") return [content]
  if (Array.isArray(content)) {
    return content.flatMap((c) =>
      typeof c === "string" ? [c] : c && typeof c === "object" && "text" in c && typeof c.text === "string" ? [c.text] : [],
    )
  }
  return []
}

export function isEmptyValue(v: unknown): boolean {
  if (v == null) return true
  if (typeof v === "string") return v.trim() === ""
  if (Array.isArray(v)) return v.every(isEmptyValue)
  if (typeof v === "object") return Object.values(v as object).every(isEmptyValue)
  return false
}

export function isBareStatus(text: string): boolean {
  const t = text.trim()
  if (t === "" || BARE.test(t)) return true
  if (/^[\[{]/.test(t)) {
    try {
      const j = JSON.parse(t)
      if (j && typeof j === "object" && !Array.isArray(j)) {
        const keys = Object.keys(j)
        return keys.length <= 2 && keys.every((k) => /^(status|code|statusCode|ok|success)$/i.test(k))
      }
    } catch {
      // not JSON: it is content
    }
  }
  return false
}

export function isSilentResult(result: unknown): boolean {
  if (result == null) return true
  if (typeof result === "string") return isBareStatus(result)
  if (typeof result !== "object") return result === true
  const r = result as { output?: unknown; content?: unknown }
  return (isEmptyValue(r.output) || isBareStatus(typeof r.output === "string" ? r.output : stableStringify(r.output))) && textsOf(r.content).every(isBareStatus)
}

// ---------- expectations ----------

export type Check =
  | { kind: "match" }
  | { kind: "mismatch"; expected: string; got: string }
  | { kind: "unchecked" }

export function resultText(result: unknown): string {
  const r = (result ?? {}) as { output?: unknown; content?: unknown }
  return textsOf(r.content).join("\n") + "\n" + stableStringify(r.output ?? null)
}

// The same result with a notice text placed before its content.
export function resultWithNotice(previous: unknown, text: string): { output?: unknown; content: unknown[] } {
  const r = (previous ?? {}) as { output?: unknown; content?: unknown }
  const kept: unknown[] = Array.isArray(r.content) ? r.content : textsOf(r.content).map((t) => ({ type: "text", text: t }))
  return { ...r, content: [{ type: "text", text }, ...kept] }
}

export function checkExpectation(exp: Expectation, result: unknown): Check {
  const a = exp.assert
  if (!a) return { kind: "unchecked" }
  const text = resultText(result)
  const out = (result as { output?: unknown } | null)?.output
  if ("contains" in a) {
    return text.includes(a.contains) ? { kind: "match" } : { kind: "mismatch", expected: "result contains " + JSON.stringify(a.contains), got: preview(text) }
  }
  if ("matches" in a) {
    try {
      return new RegExp(a.matches, "i").test(text) ? { kind: "match" } : { kind: "mismatch", expected: "result matches " + JSON.stringify(a.matches), got: preview(text) }
    } catch {
      return { kind: "unchecked" }
    }
  }
  return stableStringify(out ?? null) === stableStringify(a.jsonEquals)
    ? { kind: "match" }
    : { kind: "mismatch", expected: "output equals " + preview(stableStringify(a.jsonEquals)), got: preview(stableStringify(out ?? null)) }
}

// Files an expected effect. Every field is checked here: the plugin does not rely on the server to validate tool input.
export function fileExpectation(
  state: SessionState,
  input: { tool?: unknown; input?: unknown; expect?: unknown; reversibility?: unknown; dryRun?: unknown; assert?: unknown } | undefined,
): { ok: true; key: string } | { ok: false; message: string } {
  if (!input || typeof input.tool !== "string" || input.tool.trim() === "") {
    return { ok: false, message: "Not filed: tripwire_expect.tool is required, the name of the tool you will call." }
  }
  if (input.input === undefined) {
    return { ok: false, message: "Not filed: tripwire_expect.input is required, the exact input of the coming call." }
  }
  if (typeof input.expect !== "string" || input.expect.trim().length < 12) {
    return { ok: false, message: "Not filed: tripwire_expect.expect must state the expected effect in one sentence (12 characters or more)." }
  }
  const reversibility = input.reversibility ?? "unknown"
  if (reversibility !== "reversible" && reversibility !== "irreversible" && reversibility !== "unknown") {
    return { ok: false, message: "Not filed: tripwire_expect.reversibility must be reversible, irreversible or unknown." }
  }
  const a = input.assert
  if (a !== undefined) {
    const obj = a !== null && typeof a === "object" ? (a as Record<string, unknown>) : undefined
    const oneKey = obj && Object.keys(obj).length === 1
    const shaped =
      oneKey &&
      (("contains" in obj && typeof obj.contains === "string") || ("matches" in obj && typeof obj.matches === "string") || "jsonEquals" in obj)
    if (!shaped) return { ok: false, message: "Not filed: tripwire_expect.assert must have exactly one of contains (string), matches (string) or jsonEquals." }
  }
  const key = callKey(input.tool, input.input)
  state.expectations[key] = {
    tool: input.tool,
    key,
    expect: input.expect.trim(),
    reversibility: reversibility as Expectation["reversibility"],
    dryRun: typeof input.dryRun === "string" ? input.dryRun : undefined,
    assert: a as ExpectAssert | undefined,
  }
  // A filed expectation is the agent's revised model: it ends a mismatch hold.
  state.mismatch = undefined
  if (!state.seen.includes("tripwire_expect")) state.seen.push("tripwire_expect")
  return { ok: true, key }
}

// ---------- state machine used by the live hooks ----------

// Records the call under its call id, so the permission hook can find the input of that call.
export function onBefore(state: SessionState, call: Call, callID?: string): void {
  if (callID) state.pending[callID] = call
}

// The call a permission evaluation refers to, and the rules that apply to it.
export function evaluationCall(state: SessionState, callID: string | undefined, action: string | undefined, options: Options): { call: Call; rules: Options } {
  const pending = callID ? state.pending[callID] : undefined
  if (pending) return { call: { tool: pending.tool, action, input: pending.input }, rules: options }
  // Without the pending call the input is unknown, so the expected-effect gate cannot match and does not run.
  return { call: { tool: action ?? "", action }, rules: { ...options, expectWrites: false } }
}

// An expectation matches one exact call: same tool, same input.
function lookupExpectation(state: SessionState, tool: string, input: unknown): Expectation | undefined {
  return state.expectations[callKey(tool, input)]
}

function isFirstContact(state: SessionState, tool: string): boolean {
  return !state.briefed.includes(tool) && !state.seen.includes(tool)
}

// Every gate text starts with this marker. The server shows a denial to the model as a failed call.
export const GATE_PREFIX = "TRIPWIRE ("
const GATE_NOTE =
  " This denial is a gate, not a failed call: nothing ran. The rule against repeating a call applies to calls that returned an error, not to this one."

function withGateNote(decision: Decision): Decision {
  return decision.effect === "deny" && decision.tripwire !== "Error" ? { ...decision, message: decision.message + GATE_NOTE } : decision
}

function decideWithGates(state: SessionState, call: Call, options: Options): Decision {
  if (call.tool.startsWith("tripwire_")) return { effect: "allow" }
  const key = callKey(call.tool, call.input)
  const failed = state.errored[key]
  if (failed) {
    return {
      effect: "deny",
      tripwire: "Error",
      message:
        "TRIPWIRE (Error): this exact call, same tool and same input, already returned an error in this session: " +
        preview(failed, 200) +
        ". Read the error text and the docs or source for that error, then change the input. The same call is not repeated.",
    }
  }
  const cls = classify(call)
  if (options.expectWrites && cls === "write") {
    if (state.mismatch) {
      return {
        effect: "deny",
        tripwire: "Mismatch",
        message:
          "TRIPWIRE (Mismatch): the last write differed from its written expectation (expected " +
          state.mismatch.expected +
          "; got " +
          state.mismatch.got +
          "). State the gap and file a revised expectation with tripwire_expect before the next write.",
      }
    }
    if (state.silent) {
      return {
        effect: "deny",
        tripwire: "Silent result",
        message:
          "TRIPWIRE (Silent result): the last result from " +
          state.silent.tool +
          " was empty or a bare status. Read the state back by another route (a read or a search on a different tool) before the next write.",
      }
    }
    const exp = lookupExpectation(state, call.tool, call.input)
    if (!exp) {
      return {
        effect: "deny",
        tripwire: "First contact with a surface",
        message:
          "TRIPWIRE (expected effect first): no expected effect is on file for this write. " +
          "Call tripwire_expect with tool, input, expect (the state if the call works) and reversibility, then call again.",
      }
    }
    if (exp.reversibility !== "reversible" && !exp.dryRun) {
      return {
        effect: "deny",
        tripwire: "Irreversible step",
        message:
          "TRIPWIRE (Irreversible step): reversibility of this call is " +
          exp.reversibility +
          ". Run a dry run or a reversible equivalent first, then file it in tripwire_expect.dryRun.",
      }
    }
  }
  if (options.firstContact && isFirstContact(state, call.tool)) {
    state.briefed.push(call.tool)
    return {
      effect: "deny",
      tripwire: "First contact with a surface",
      message:
        "TRIPWIRE (first contact): this is the first call to " +
        call.tool +
        " in this session. Before the call: write the expected effect, then search in this order: memory, docs, community, the tool list, the source. Then call again.",
    }
  }
  return { effect: "allow" }
}

export function decide(state: SessionState, call: Call, options: Options = DEFAULT_OPTIONS): Decision {
  return withGateNote(decideWithGates(state, call, options))
}

export function onAfter(state: SessionState, ev: AfterEvent, options: Options = DEFAULT_OPTIONS): AfterAction[] {
  const actions: AfterAction[] = []
  if (ev.callID) delete state.pending[ev.callID]
  if (!state.seen.includes(ev.tool)) state.seen.push(ev.tool)
  const key = callKey(ev.tool, ev.input)
  if (ev.status === "error") {
    const text = errorText(ev.error)
    // A denial from this plugin comes back as a failed call. It is a gate: nothing ran, so nothing is an error here.
    if (text.startsWith(GATE_PREFIX)) return actions
    delete state.expectations[key]
    if (options.transientErrors.some((r) => r.test(text))) return actions
    state.errored[key] = text
    actions.push({
      type: "instruct",
      key: "tripwire.error",
      text:
        "The last call to " + ev.tool + " returned an error: " + preview(text, 300) +
        ". Read the error text and the docs or source for that error. Do not repeat the same call with the same input.",
    })
    return actions
  }
  const cls = classify(ev)
  const silent = isSilentResult(ev.result)
  if (state.silent && silent === false && (cls === "read" || cls === "search") && ev.tool !== state.silent.tool) state.silent = undefined
  if (silent) {
    state.silent = { tool: ev.tool }
    actions.push({
      type: "rewrite",
      text: "UNVERIFIED: this result is empty or a bare status. It does not show that anything happened. Read the state back by another route before you claim an effect.",
    })
  }
  const exp = lookupExpectation(state, ev.tool, ev.input)
  if (exp) {
    delete state.expectations[exp.key]
    const check = checkExpectation(exp, ev.result)
    if (check.kind === "mismatch") {
      state.mismatch = { expected: check.expected, got: check.got }
      actions.push({
        type: "rewrite",
        text: "MISMATCH: expected " + check.expected + "; got " + check.got + ". State the gap and revise the model before the next write.",
      })
    } else if (check.kind === "match") {
      state.mismatch = undefined
      const signatures = [...new Set(Object.entries(state.errored).filter(([k]) => k.startsWith(ev.tool + ":")).map(([, v]) => preview(v, 80)))]
      const entry: MasteryEntry = { tool: ev.tool, input: preview(stableStringify(ev.input), 200), result: preview(resultText(ev.result), 200), expect: exp.expect, failureSignatures: signatures }
      if (!state.mastery.some((m) => m.tool === entry.tool && m.input === entry.input && m.expect === entry.expect)) state.mastery.push(entry)
      actions.push({ type: "mastery", entry })
    }
  }
  return actions
}

// ---------- text checks (unbacked action claim, negative claim) ----------

export const ACTION_CLAIM =
  /\b(?:let me (?:check|verify|confirm|look|inspect|test|run|read|search|see)\b|i (?:have |'ve )?(?:checked|verified|confirmed|tested|inspected|ran|read|looked)\b|\bdone\b|\b(?:is|was|it's|its|are|were|they're) (?:now )?(?:done|complete[d]?|fixed|updated|installed|committed|deleted|created|posted|sent)\b|\b(?:i|we) (?:fixed|updated|installed|committed|deleted|created|posted|sent|added|removed|checked|verified)\b)/i

export const NEGATIVE_CLAIM =
  /\b(?:can(?:not|'t| not)|isn't|doesn't exist|does not exist|don't exist|do not exist|not available|unavailable|no such|no (?:\w+[ -]){0,3}(?:named|called)\b|no (?:\w+ )?(?:scheduled )?task\b|there (?:is|'s) no|there are no|has no|have no|not supported|unsupported|cannot find|can't find|not found)\b/i

export const CAPABILITY =
  /\b(?:tool|tools|hook|hooks|api|function|functions|method|methods|command|commands|cmd|option|options|flag|flags|argument|parameter|schema|config|configuration|setting|settings|plugin|plugins|mcp|endpoint|task|tasks|job|jobs|skill|skills|agent|agents|permission|permissions|field|fields|key|keys|service|services|server|servers|script|wrapper)\b/i

const EVIDENCE = /\[E\b|\bE:\s/

export function splitSentences(text: string): string[] {
  return text
    .split(/\r?\n|(?<=[.!?])\s+(?=[A-Z0-9"'(\[*`_])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

export function findActionSentences(text: string): string[] {
  return splitSentences(text).filter((s) => ACTION_CLAIM.test(s))
}

export function findNegativeSentences(text: string): string[] {
  return splitSentences(text).filter((s) => NEGATIVE_CLAIM.test(s) && CAPABILITY.test(s))
}

// Words that present a statement as checked.
const VERIFIED_MARK = /\bverified\b|\bchecked\b|facts i\b/i

// The first sentence of a prompt that states a missing tool or capability as verified, if there is one.
export function verifiedNegativeClaim(text: string): string | undefined {
  const claims = findNegativeSentences(text)
  return claims.length > 0 && VERIFIED_MARK.test(text) ? focus(claims[0]) : undefined
}

export type TurnPart =
  | { kind: "text"; role: string; message: string; ordinal: number; text: string }
  | { kind: "tool"; role: string; message: string; ordinal: number; tool: string; action?: string; input: unknown; status?: string; output?: unknown }

export interface Violation {
  tripwire: "Unbacked action claim" | "Negative claim"
  role: string
  part: number
  sentence: string
  searchesBefore?: number
  kindsBefore?: number
}

function focus(sentence: string): string {
  const m = NEGATIVE_CLAIM.exec(sentence) ?? ACTION_CLAIM.exec(sentence)
  const i = m?.index ?? 0
  return preview(sentence.slice(Math.max(0, i - 100), i + 220), 320)
}

export function verifyTurn(parts: TurnPart[], options: { searchesForNegative: number; kindsForNegative: number } = { searchesForNegative: 3, kindsForNegative: 2 }): Violation[] {
  const violations: Violation[] = []
  const toolOrdinals = new Map<string, number[]>()
  for (const p of parts) {
    if (p.kind === "tool") toolOrdinals.set(p.message, [...(toolOrdinals.get(p.message) ?? []), p.ordinal])
  }
  let searches: { kind: SearchKind; key: string }[] = []
  parts.forEach((p, index) => {
    if (p.kind === "tool") {
      const kind = searchKind(p)
      if (kind) searches.push({ kind, key: callKey(p.tool, p.input) })
      return
    }
    if (p.role === "user") searches = []
    const adjacent = (toolOrdinals.get(p.message) ?? []).some((o) => Math.abs(o - p.ordinal) === 1)
    for (const sentence of splitSentences(p.text)) {
      const negative = findNegativeSentences(sentence).length > 0
      const action = findActionSentences(sentence).length > 0
      if (!negative && !action) continue
      if (EVIDENCE.test(sentence)) continue
      if (negative) {
        const distinct = new Set(searches.map((s) => s.key)).size
        const kinds = new Set(searches.map((s) => s.kind)).size
        if (distinct < options.searchesForNegative || kinds < options.kindsForNegative) {
          violations.push({ tripwire: "Negative claim", role: p.role, part: index, sentence: focus(sentence), searchesBefore: distinct, kindsBefore: kinds })
        }
      } else if (!adjacent) {
        violations.push({ tripwire: "Unbacked action claim", role: p.role, part: index, sentence: focus(sentence) })
      }
    }
  })
  return violations
}
