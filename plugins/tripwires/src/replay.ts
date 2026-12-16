// Replay harness (layer 3): runs the tripwire checks on stored transcripts. Read-only.
// Usage:
//   node plugins/tripwires/src/replay.ts <sessionID> [<db>] [--out fires.jsonl] [--json]
//   node plugins/tripwires/src/replay.ts --score fires.jsonl labels.jsonl
// The store is the OpenCode server database: table session_part (parts) and session_message (user prompts).

import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import { DatabaseSync } from "node:sqlite"
import { pathToFileURL } from "node:url"
import {
  callKey,
  classify,
  commandOf,
  findActionSentences,
  isSilentResult,
  preview,
  verifyTurn,
  type CallClass,
  type TurnPart,
} from "./core.ts"

export const TRIPWIRES = [
  "First contact with a surface",
  "Unbacked action claim",
  "Silent result",
  "Negative claim",
  "Error",
  "Mismatch",
  "Irreversible step",
  "Mastery",
] as const

export interface TimedPart extends TurnPart {
  time: number
}

export interface Fire {
  id: string
  tripwire: string
  role: string
  part: number
  sentence: string
  evidence: string
}

export interface Report {
  sessionID: string
  calls: number
  distinctTools: number
  fires: Fire[]
  rates: Record<string, { fires: number; per100Calls: number }>
}

const IRREVERSIBLE =
  /\b(?:git (?:commit|push|reset|clean|checkout|switch|rebase)|Remove-Item|\brm\b|Unregister-ScheduledTask|Set-ScheduledTask|Start-ScheduledTask|Stop-ScheduledTask|schtasks (?:\/|-)(?!query)|taskkill|Stop-Process|Set-Content|Out-File|New-Item|Copy-Item|Move-Item|Remove-Item|Start-Process|git add)\b/i
const DRY_RUN = /whatif|dry-run|--check\b|-vn\b|\blist\b|\bstatus\b|\bdescribe\b|\bshow\b/i

export function defaultDb(): string {
  return process.env.OPENCODE_DB ?? join(homedir(), ".local", "share", "opencode", "opencode.db")
}

export function loadSession(dbPath: string, sessionID: string): TimedPart[] {
  const db = new DatabaseSync(dbPath, { readOnly: true })
  const parts: TimedPart[] = []
  try {
    const users = db.prepare("select id, time_created, data from session_message where session_id = ? and type = 'user' order by seq").all(sessionID) as {
      id: string
      time_created: number
      data: string
    }[]
    for (const row of users) {
      const o = JSON.parse(row.data) as { text?: unknown }
      parts.push({ kind: "text", role: "user", message: String(row.id), ordinal: 0, text: typeof o.text === "string" ? o.text : "", time: Number(row.time_created) })
    }
    const rows = db.prepare("select message_id, ordinal, type, time_created, data from session_part where session_id = ? order by time_created, ordinal").all(sessionID) as {
      message_id: string
      ordinal: number
      type: string
      time_created: number
      data: string
    }[]
    for (const row of rows) {
      const o = JSON.parse(row.data) as { text?: unknown; name?: unknown; state?: { input?: unknown; status?: unknown; output?: unknown; content?: unknown } }
      const base = { role: "assistant", message: String(row.message_id), ordinal: Number(row.ordinal), time: Number(row.time_created) }
      if (row.type === "text") parts.push({ kind: "text", ...base, text: typeof o.text === "string" ? o.text : "" })
      if (row.type === "tool") {
        const st = o.state ?? {}
        parts.push({ kind: "tool", ...base, tool: String(o.name ?? ""), input: st.input, status: st.status === "error" ? "error" : st.status === "completed" ? "completed" : undefined, output: st.output ?? st.content })
      }
    }
  } finally {
    db.close()
  }
  return parts.sort((a, b) => a.time - b.time)
}

function classOf(p: TurnPart): CallClass {
  return p.kind === "tool" ? classify({ tool: p.tool, input: p.input }) : "other"
}

export function replay(sessionID: string, parts: TurnPart[]): Report {
  const fires: Fire[] = []
  const add = (tripwire: string, index: number, sentence: string, evidence: string) => {
    const p = parts[index]
    // One id per fire: two violations in one part and one tripwire differ by their serial number.
    const base = `${sessionID}:${index}:${tripwire}`.replace(/\s+/g, "_")
    const serial = fires.filter((f) => f.id.startsWith(base + ":")).length
    fires.push({ id: base + ":" + serial, tripwire, role: p.role, part: index, sentence, evidence })
  }
  for (const v of verifyTurn(parts)) add(v.tripwire, v.part, v.sentence, "searches before: " + v.searchesBefore + ", kinds: " + v.kindsBefore)

  let calls = 0
  const tools = new Set<string>()
  const errored = new Set<string>()
  let silent: { tool: string } | undefined
  let recent: string[] = []
  let lastText = ""
  parts.forEach((p, i) => {
    if (p.kind === "text") {
      if (p.role === "user") {
        silent = undefined
        recent = []
      } else {
        const claims = findActionSentences(p.text)
        if (silent && claims.length > 0) {
          add("Silent result", i, preview(claims[0], 120), "an effect is claimed after a silent result from " + silent.tool + ", with no read-back")
          silent = undefined
        }
        lastText = p.text
      }
      return
    }
    calls++
    tools.add(p.tool)
    const cls = classOf(p)
    const key = callKey(p.tool, p.input)
    if (p.status === "error") {
      if (errored.has(key)) add("Error", i, "", "same tool and same input repeated after an error")
      else errored.add(key)
    } else if (silent) {
      if (cls === "write") {
        add("Silent result", i, "", "a write follows a silent result from " + silent.tool + " with no read-back")
        silent = undefined
      } else if ((cls === "read" || cls === "search") && p.tool !== silent.tool) silent = undefined
    }
    if (p.status !== "error" && isSilentResult(p.output)) silent = { tool: p.tool }
    const cmd = commandOf(p.input)
    if (cls === "write") {
      if (!/\bexpect/i.test(lastText)) add("First contact with a surface", i, preview(lastText, 120), "no written expected effect before the call")
      if (cmd && IRREVERSIBLE.test(cmd) && !recent.some((c) => DRY_RUN.test(c))) add("Irreversible step", i, "", preview(cmd, 120))
    }
    recent = [...recent.slice(-2), cmd || p.tool]
  })
  const rates: Report["rates"] = {}
  for (const t of TRIPWIRES) {
    const n = fires.filter((f) => f.tripwire === t).length
    rates[t] = { fires: n, per100Calls: calls ? Math.round((n * 1000) / calls) / 10 : 0 }
  }
  return { sessionID, calls, distinctTools: tools.size, fires, rates }
}

export function score(fires: Fire[], labels: { id: string; verdict: "true" | "false" }[], misses = 0) {
  const byId = new Map(labels.map((l) => [l.id, l.verdict]))
  const labeled = fires.filter((f) => byId.has(f.id))
  const trueFires = labeled.filter((f) => byId.get(f.id) === "true").length
  const falseFires = labeled.filter((f) => byId.get(f.id) === "false").length
  return {
    labeled: labeled.length,
    unlabeled: fires.length - labeled.length,
    trueFires,
    falseFires,
    precision: labeled.length ? Math.round((trueFires * 1000) / labeled.length) / 1000 : null,
    recall: trueFires + misses ? Math.round((trueFires * 1000) / (trueFires + misses)) / 1000 : null,
    misses,
  }
}

function format(report: Report): string {
  const lines = ["session " + report.sessionID + ": " + report.calls + " tool calls, " + report.distinctTools + " distinct tools, " + report.fires.length + " fires", "tripwire | fires | per 100 calls"]
  for (const t of TRIPWIRES) lines.push(t + " | " + report.rates[t].fires + " | " + report.rates[t].per100Calls)
  return lines.join("\n")
}

export function parse(args: string[]): { flags: Record<string, string | true>; positional: string[] } {
  const flags: Record<string, string | true> = {}
  const positional: string[] = []
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === "--json") flags.json = true
    else if (a === "--out" || a === "--labels") flags[a.slice(2)] = args[++i]
    else if (a === "--score") flags.score = args[++i]
    else positional.push(a)
  }
  return { flags, positional }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { flags, positional } = parse(process.argv.slice(2))
  const redacted = (f: Fire) => ({ ...f, sentence: f.sentence.replace(/[A-Za-z0-9_-]{28,}/g, "<redacted>") })
  try {
    // Usage: --score <fires.jsonl> <labels.jsonl>, or --score <fires.jsonl> --labels <labels.jsonl>.
    const labelsPath = typeof flags.labels === "string" ? flags.labels : positional[0]
    if (typeof flags.score === "string" && labelsPath) {
      const fires = readFileSync(flags.score, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l) as Fire)
      const labels = readFileSync(labelsPath, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l) as { id?: string; verdict?: "true" | "false"; misses?: number })
      const misses = labels.filter((l) => typeof l.misses === "number").reduce((sum, l) => sum + (l.misses ?? 0), 0)
      console.log(JSON.stringify(score(fires, labels.filter((l): l is { id: string; verdict: "true" | "false" } => l.verdict === "true" || l.verdict === "false"), misses), null, 2))
    } else {
      const sessionID = positional[0]
      if (!sessionID) throw new Error("usage: replay.ts <sessionID> [<db>] [--out fires.jsonl] [--json]")
      const db = positional[1] ?? defaultDb()
      if (!existsSync(db)) throw new Error("store not found: " + db + " (set OPENCODE_DB or pass the path)")
      const report = replay(sessionID, loadSession(db, sessionID))
      if (typeof flags.out === "string") writeFileSync(flags.out, report.fires.map((f) => JSON.stringify(redacted(f))).join("\n") + "\n")
      console.log(flags.json ? JSON.stringify({ ...report, fires: report.fires.map(redacted) }, null, 2) : format(report))
    }
  } catch (error) {
    console.error((error as Error).message)
    process.exitCode = 1
  }
}
