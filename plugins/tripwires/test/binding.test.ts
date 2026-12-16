// Tests for the pure binding helpers. Run: node --test plugins/tripwires/test/
import test from "node:test"
import assert from "node:assert/strict"
import { isTurnEnd, partsFromContext, readOptions, sameDirectory } from "../src/binding.ts"
import { verifyTurn } from "../src/core.ts"

test("readOptions: defaults, explicit values, and a wrong type that falls back to the default", () => {
  assert.equal(readOptions(undefined).expectWrites, true)
  assert.equal(readOptions({}).firstContact, true)
  const o = readOptions({ expectWrites: false, correctionsPerPrompt: 3 })
  assert.equal(o.expectWrites, false)
  assert.equal(o.correctionsPerPrompt, 3)
  assert.equal(readOptions({ correctionsPerPrompt: "2" }).correctionsPerPrompt, 1)
})

test("partsFromContext: maps parts from an info block and from a top-level role, and keeps the tool state", () => {
  const parts = partsFromContext([
    {
      info: { id: "m1", role: "assistant" },
      parts: [
        { type: "text", text: "I checked the port: it answers." },
        { type: "tool", tool: "shell", state: { status: "completed", input: { command: "netstat" }, output: "ok" } },
      ],
    },
    { role: "user", id: "m2", parts: [{ type: "text", text: "There is no such tool for that." }] },
    "not a message",
  ])
  assert.deepEqual(
    parts.map((p) => [p.kind, p.role, p.message, p.ordinal]),
    [
      ["text", "assistant", "m1", 0],
      ["tool", "assistant", "m1", 1],
      ["text", "user", "m2", 0],
    ],
  )
  const toolPart = parts[1]
  assert.equal(toolPart.kind === "tool" ? [toolPart.tool, toolPart.status, toolPart.input, toolPart.output].join("|") : "", "shell|completed|[object Object]|ok")
  assert.equal(verifyTurn(parts).length, 1)
})

test("sameDirectory and isTurnEnd: the helpers that scope the idle verifier", () => {
  assert.equal(sameDirectory("C:\\Users\\seval\\Ichnos", "c:/users/seval/ichnos/"), true)
  assert.equal(sameDirectory("C:\\Users\\seval\\Ichnos", "C:\\Users\\seval\\epistegrity"), false)
  assert.equal(sameDirectory(undefined, undefined), false)
  assert.equal(isTurnEnd("session.idle", { sessionID: "s" }), true)
  assert.equal(isTurnEnd("session.status", { sessionID: "s", status: "idle" }), true)
  assert.equal(isTurnEnd("session.status", { sessionID: "s", status: "busy" }), false)
  assert.equal(isTurnEnd("session.created", { sessionID: "s" }), false)
})

test("partsFromContext: reads the data envelope the server returns, with assistant parts in content and the tool name in name", () => {
  const parts = partsFromContext({
    data: [
      { id: "u1", type: "user", text: "List the files.", time: { created: 1 }, files: [] },
      { id: "a1", type: "assistant", content: [{ type: "reasoning", text: "think", native: {}, time: {} }, { type: "tool", id: "c1", name: "glob", executed: true, time: {}, state: { status: "error", input: { pattern: "*.md" }, error: { message: "denied" } } }], agent: "build", model: {}, cost: 0, finish: "stop", rawFinish: "stop", snapshot: "", time: {}, tokens: {} },
      { id: "a2", type: "assistant", content: [{ type: "text", text: "The second call returned 3 paths. I checked it.", time: {} }], agent: "build", model: {}, cost: 0, finish: "stop", rawFinish: "stop", snapshot: "", time: {}, tokens: {} },
      { id: "s1", type: "system", text: "note", time: {}, metadata: {}, description: "" },
      { id: "i1", type: "idle", time: {}, outcome: "succeeded" },
    ],
  })
  assert.deepEqual(
    parts.map((p) => [p.kind, p.role, p.message, p.ordinal]),
    [
      ["text", "user", "u1", 0],
      ["tool", "assistant", "a1", 1],
      ["text", "assistant", "a2", 0],
    ],
  )
  const toolPart = parts[1]
  assert.equal(toolPart.kind === "tool" ? [toolPart.tool, toolPart.status, toolPart.input].join("|") : "", "glob|error|[object Object]")
  const violations = verifyTurn(parts)
  assert.equal(violations.length, 1)
  assert.equal(violations[0].sentence, "I checked it.")
  assert.deepEqual(partsFromContext({ data: "not a list" }), [])
})
