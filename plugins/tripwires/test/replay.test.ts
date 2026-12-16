// Tests for the replay harness. Synthetic transcripts always run; the seed case runs when the store is present.
import test from "node:test"
import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { defaultDb, loadSession, parse, replay, score, type TurnPart } from "../src/replay.ts"

function text(role: string, message: string, ordinal: number, body: string): TurnPart {
  return { kind: "text", role, message, ordinal, text: body }
}
function call(message: string, ordinal: number, tool: string, input: unknown, status = "completed", output: unknown = "row: 1"): TurnPart {
  return { kind: "tool", role: "assistant", message, ordinal, tool, input, status, output }
}

test("parse: --score takes the fires file and the labels file is the next positional argument", () => {
  assert.deepEqual(parse(["--score", "f.jsonl", "l.jsonl"]), { flags: { score: "f.jsonl" }, positional: ["l.jsonl"] })
  assert.deepEqual(parse(["--score", "f.jsonl", "--labels", "l.jsonl"]), { flags: { score: "f.jsonl", labels: "l.jsonl" }, positional: [] })
  assert.deepEqual(parse(["ses_1", "--out", "x.jsonl", "--json"]), { flags: { out: "x.jsonl", json: true }, positional: ["ses_1"] })
})

test("replay: synthetic transcript fires on a repeated failed call, a silent result followed by a write, and an irreversible command", () => {
  const parts = [
    text("user", "u1", 0, "Fix the service."),
    text("assistant", "m1", 1, "Let me check the service."),
    call("m1", 2, "shell", { command: "Get-Service x" }, "error", undefined),
    call("m1", 3, "shell", { command: "Get-Service x" }, "error", undefined),
    call("m2", 2, "shell", { command: "schtasks /Run /TN x" }, "completed", ""),
    call("m2", 3, "shell", { command: "Stop-Process -Id 5" }, "completed", "stopped"),
  ]
  const r = replay("synthetic", parts)
  const trips = r.fires.map((f) => f.tripwire)
  assert.equal(trips.filter((t) => t === "Error").length, 1)
  assert.equal(trips.filter((t) => t === "Silent result").length, 1)
  assert.equal(trips.filter((t) => t === "Irreversible step").length, 2)
  assert.equal(trips.filter((t) => t === "First contact with a surface").length, 2)
  assert.equal(r.calls, 4)
  assert.equal(r.rates["Error"].per100Calls, 25)
})

test("score: precision and recall come from labels, not from the fires", () => {
  const fires = [{ id: "a", tripwire: "Error", role: "assistant", part: 1, sentence: "", evidence: "" }, { id: "b", tripwire: "Error", role: "assistant", part: 2, sentence: "", evidence: "" }]
  const s = score(fires, [{ id: "a", verdict: "true" }, { id: "b", verdict: "false" }], 1)
  assert.deepEqual([s.labeled, s.trueFires, s.falseFires, s.precision, s.recall], [2, 1, 1, 0.5, 0.5])
})

test("replay seed: the Dec 11 Ichnos brief fires the negative-claim tripwire", { skip: !existsSync(defaultDb()) }, () => {
  const sessionID = "ses_d9c32b761ffe7A4gyhpzxyCCuf"
  const r = replay(sessionID, loadSession(defaultDb(), sessionID))
  const hit = r.fires.filter((f) => f.tripwire === "Negative claim" && f.role === "user" && /no scheduled task named/i.test(f.sentence))
  assert.equal(hit.length, 1)
  assert.match(hit[0].evidence, /searches before: 0/)
  assert.ok(r.calls > 5)
  assert.equal(new Set(r.fires.map((f) => f.id)).size, r.fires.length)
})
