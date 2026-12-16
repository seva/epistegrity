// Tests for the pure binding helpers. Run: node --test plugins/tripwires/test/
import test from "node:test"
import assert from "node:assert/strict"
import { partsFromContext, readOptions } from "../src/binding.ts"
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
