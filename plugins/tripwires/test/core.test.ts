// Tests for the pure tripwire logic. Run: node --test plugins/tripwires/test/
import test from "node:test"
import assert from "node:assert/strict"
import {
  DEFAULT_OPTIONS,
  callKey,
  checkExpectation,
  classify,
  decide,
  emptyState,
  evaluationCall,
  fileExpectation,
  findNegativeSentences,
  isReadOnlyShell,
  isSilentResult,
  onAfter,
  onBefore,
  resultWithNotice,
  searchKind,
  splitSegments,
  verifyTurn,
  verifiedNegativeClaim,
  type TurnPart,
} from "../src/core.ts"

const write = { tool: "write", action: "edit", input: { path: "a.txt", content: "x" } }
const push = { tool: "shell", action: "shell", input: { command: "git push" } }

function text(role: string, message: string, ordinal: number, body: string): TurnPart {
  return { kind: "text", role, message, ordinal, text: body }
}
function tool(message: string, ordinal: number, name: string, action: string, input: unknown): TurnPart {
  return { kind: "tool", role: "assistant", message, ordinal, tool: name, action, input }
}

test("shell classification: quote-aware split; status queries are reads; writes, redirects and script blocks are not", () => {
  assert.deepEqual(splitSegments("a | b 'x|y' || c; d"), ["a ", " b 'x|y' ", " c", " d"])
  assert.equal(isReadOnlyShell("git status --short"), true)
  assert.equal(isReadOnlyShell("Get-ScheduledTask | Where-Object { $_.TaskName -match 'memory|mcp' } | Format-Table TaskName"), true)
  assert.equal(isReadOnlyShell("schtasks /Query /TN x"), true)
  for (const c of ["git commit -m x", "git push", "Get-Content a.txt > out.txt", "Get-ChildItem | ForEach-Object { Remove-Item $_ }", "Stop-ScheduledTask -TaskName x", "schtasks /Run /TN x", "echo hi >> log.txt", ""]) {
    assert.equal(isReadOnlyShell(c), false, c)
  }
})

test("call classification: edits, non-read shell and store calls are writes; reads and searches name their kind", () => {
  assert.equal(classify(write), "write")
  assert.equal(classify(push), "write")
  assert.equal(classify({ tool: "shell", action: "shell", input: { command: "git log --oneline" } }), "read")
  assert.equal(classify({ tool: "memory_store_memory", action: "memory_store_memory", input: { content: "x" } }), "write")
  assert.equal(classify({ tool: "memory_delete_memory", action: "memory_delete_memory", input: {} }), "write")
  assert.equal(classify({ tool: "memory_retrieve_memory", action: "memory_retrieve_memory", input: {} }), "search")
  assert.equal(searchKind({ tool: "memory_retrieve_memory", action: "memory_retrieve_memory", input: {} }), "memory")
  assert.equal(searchKind({ tool: "x", action: "opencode_list_mcp_resources", input: {} }), "registry")
  assert.equal(searchKind({ tool: "grep", action: "grep", input: {} }), "source")
  assert.equal(searchKind({ tool: "webfetch", action: "webfetch", input: {} }), "docs")
  assert.equal(searchKind(write), undefined)
})

test("silent result: empty, null, ok and a bare 200 are silent; content is not", () => {
  for (const r of [null, undefined, "", "  ", "ok", "OK", "200", "HTTP 200", "Success", { status: 200 }, { output: "", content: "" }, { output: {}, content: [{ type: "text", text: "" }] }]) {
    assert.equal(isSilentResult(r), true, JSON.stringify(r) ?? String(r))
  }
  for (const r of ["Found 3 matches", "nothing to commit, working tree clean", { output: { files: ["a"] }, content: [{ type: "text", text: "2 files" }] }, { output: "x" }, 200]) {
    assert.equal(isSilentResult(r), false, JSON.stringify(r))
  }
})

test("call keys ignore key order", () => {
  assert.equal(callKey("t", { a: 1, b: [2, 3] }), callKey("t", { b: [2, 3], a: 1 }))
  assert.notEqual(callKey("t", { a: 1 }), callKey("t", { a: 2 }))
})

test("decide: a write needs a filed expected effect; first contact denies once; then the call passes", () => {
  const s = emptyState()
  const d1 = decide(s, write)
  assert.equal(d1.effect, "deny")
  if (d1.effect === "deny") {
    assert.equal(d1.tripwire, "First contact with a surface")
    assert.match(d1.message, /expected effect/i)
  }
  assert.equal(fileExpectation(s, { tool: "write", input: write.input, expect: "file a.txt holds x after the call", reversibility: "reversible" }).ok, true)
  const d2 = decide(s, write)
  assert.equal(d2.effect, "deny")
  if (d2.effect === "deny") {
    assert.equal(d2.tripwire, "First contact with a surface")
    assert.match(d2.message, /memory, docs, community, the tool list, the source/)
  }
  assert.deepEqual(decide(s, write), { effect: "allow" })
  assert.equal(fileExpectation(s, { tool: "write", input: write.input, expect: "short" }).ok, false)
})

test("irreversible step: unknown reversibility without a dry run is denied; a filed dry run passes the gate", () => {
  const s = emptyState()
  fileExpectation(s, { tool: "shell", input: push.input, expect: "the remote main holds the commit", reversibility: "unknown" })
  assert.equal(decide(s, push).tripwire, "Irreversible step")
  fileExpectation(s, { tool: "shell", input: push.input, expect: "the remote main holds the commit", reversibility: "irreversible", dryRun: "git push --dry-run listed one new commit" })
  assert.equal(decide(s, push).effect, "deny")
  assert.equal(decide(s, push).effect, "allow")
})

test("error: the same call with the same input is denied; a changed input passes; a transient error is not recorded", () => {
  const s = emptyState()
  const call = { tool: "shell", action: "shell", input: { command: "node x.ts" } }
  const acts = onAfter(s, { ...call, status: "error", error: { message: "Cannot find module './y'" } })
  assert.equal(acts[0]?.type, "instruct")
  assert.equal(decide(s, call).tripwire, "Error")
  assert.notEqual(decide(s, { ...call, input: { command: "node z.ts" } }).tripwire, "Error")
  const t = emptyState()
  onAfter(t, { ...call, status: "error", error: { message: "ETIMEDOUT" } })
  assert.notEqual(decide(t, call).tripwire, "Error")
})

test("silent result gate: after a silent write result the next write waits for a read-back on another tool", () => {
  const s = emptyState()
  const w = { tool: "shell", action: "shell", input: { command: "schtasks /Run /TN x" } }
  fileExpectation(s, { tool: "shell", input: w.input, expect: "task x shows state Running after the call", reversibility: "reversible" })
  const acts = onAfter(s, { ...w, status: "completed", result: { output: "", content: [{ type: "text", text: "" }] } })
  assert.equal(acts[0]?.type, "rewrite")
  if (acts[0]?.type === "rewrite") assert.match(acts[0].text, /UNVERIFIED/)
  const next = { tool: "shell", action: "shell", input: { command: "schtasks /Run /TN y" } }
  assert.equal(decide(s, next).tripwire, "Silent result")
  onAfter(s, { tool: "read", action: "read", input: { path: "state.json" }, status: "completed", result: { output: { text: "running" } } })
  assert.notEqual(decide(s, next).tripwire, "Silent result")
})

test("mismatch and mastery: a filed assertion compares the result; a mismatch blocks the next write, a match is recorded", () => {
  const w = { tool: "shell", action: "shell", input: { command: "git commit -m x" } }
  const s = emptyState()
  fileExpectation(s, { tool: "shell", input: w.input, expect: "the log shows one new commit", reversibility: "reversible", assert: { contains: "1 file changed" } })
  const acts = onAfter(s, { ...w, status: "completed", result: { output: "nothing to commit", content: [] } })
  if (acts[0]?.type === "rewrite") assert.match(acts[0].text, /MISMATCH/)
  else assert.fail("expected a rewrite action: " + JSON.stringify(acts))
  assert.equal(decide(s, { tool: "write", action: "edit", input: { path: "b" } }).tripwire, "Mismatch")
  const ok = emptyState()
  fileExpectation(ok, { tool: "shell", input: w.input, expect: "the log shows one new commit", reversibility: "reversible", assert: { contains: "1 file changed" } })
  const acts2 = onAfter(ok, { ...w, status: "completed", result: { output: "1 file changed, 1 insertion", content: [] } })
  assert.equal(acts2[0]?.type, "mastery")
  assert.equal(ok.mastery.length, 1)
  assert.equal(checkExpectation({ tool: "t", key: "k", expect: "e", reversibility: "reversible" }, { output: 1 }).kind, "unchecked")
})

test("unbacked action claim: a claim with no adjacent tool call fires; an evidence tag or an adjacent call backs it", () => {
  assert.equal(verifyTurn([text("assistant", "m1", 1, "I checked the port. Done.")]).length, 2)
  assert.equal(verifyTurn([text("assistant", "m1", 1, "I checked the port: it answers [E: Get-NetTCPConnection, LocalPort 8000]. Done [E: same query].")]).length, 0)
  assert.equal(verifyTurn([text("assistant", "m1", 1, "Let me check the port."), tool("m1", 2, "shell", "shell", { command: "netstat -ano" })]).length, 0)
})

test("negative claim: the Dec 11 wording fires with fewer than three searches in two kinds, and passes with them", () => {
  const brief = "Facts I verified: nothing listens on 127.0.0.1:8000; no scheduled task named *memory*/*mcp*."
  assert.equal(findNegativeSentences(brief).length, 1)
  assert.equal(findNegativeSentences("The memory service did not restart.").length, 0)
  const claim = text("assistant", "m2", 1, "There is no scheduled task for the memory service.")
  const one = [tool("m1", 2, "shell", "shell", { command: "Get-ScheduledTask | Where-Object { $_.TaskName -match 'memory|mcp' }" }), claim]
  const v = verifyTurn(one)
  assert.equal(v.length, 1)
  assert.equal(v[0].tripwire, "Negative claim")
  assert.equal(v[0].searchesBefore, 1)
  assert.equal(v[0].kindsBefore, 1)
  const enough = [
    tool("m1", 2, "shell", "shell", { command: "Get-ScheduledTask | Where-Object { $_.TaskName -match 'memory|mcp' }" }),
    tool("m1", 3, "memory_retrieve_memory", "memory_retrieve_memory", { query: "memory service scheduled task" }),
    tool("m1", 4, "webfetch", "webfetch", { url: "https://example.invalid/docs/tasks" }),
    tool("m1", 5, "grep", "grep", { pattern: "mcp-memory", path: "C:\\x" }),
    claim,
  ]
  assert.equal(verifyTurn(enough).length, 0)
  assert.equal(verifyTurn([text("user", "u1", 0, brief)]).length, 1)
})

test("round 1 repairs: a revised expectation ends a mismatch hold; write verbs in tool names gate; ref-creating and file-writing forms are writes; bare statuses are silent; input is validated", () => {
  // A revised expectation is the agent's revised model, so the next write is no longer held.
  const s = emptyState()
  const w = { tool: "shell", action: "shell", input: { command: "git commit -m x" } }
  fileExpectation(s, { tool: "shell", input: w.input, expect: "the log shows one new commit", reversibility: "reversible", assert: { contains: "1 file changed" } })
  onAfter(s, { ...w, status: "completed", result: { output: "nothing to commit" } })
  assert.equal(decide(s, { tool: "write", action: "edit", input: { path: "b" } }).tripwire, "Mismatch")
  fileExpectation(s, { tool: "write", input: { path: "b" }, expect: "file b exists with the revised content", reversibility: "reversible" })
  assert.notEqual(decide(s, { tool: "write", action: "edit", input: { path: "b" } }).tripwire, "Mismatch")
  // A write verb anywhere in a tool name makes the call a write.
  assert.equal(classify({ tool: "mcp__db__update_row", action: "mcp__db__update_row", input: {} }), "write")
  assert.equal(classify({ tool: "mcp__db__save_note", action: "mcp__db__save_note", input: {} }), "write")
  assert.equal(classify({ tool: "mcp__db__get_row", action: "mcp__db__get_row", input: {} }), "search")
  assert.equal(classify({ tool: "session_set_model", action: "session_set_model", input: {} }), "write")
  // Forms that create a ref, write a file, prune refs, or hide a command in parentheses are not read-only.
  for (const c of ["git branch new-feature", "git diff --output=patch.txt", "git remote prune origin", "Get-ChildItem (robocopy C:\\a C:\\b /MIR)", "Get-Date; cd (python deploy.py)"]) {
    assert.equal(isReadOnlyShell(c), false, c)
  }
  assert.equal(isReadOnlyShell("git branch --show-current"), true)
  assert.equal(isReadOnlyShell("Get-ChildItem (Join-Path C:\\a b) | Where-Object { $_.Name -match '(x)' }"), true)
  // Whitespace-only output and a bare status inside the output are silent.
  for (const r of [{ output: "   " }, { output: { status: 200 } }, { output: { status: "ok" } }]) assert.equal(isSilentResult(r), true, JSON.stringify(r))
  // The exact input is required, and every field is checked before use.
  const t = emptyState()
  assert.equal(fileExpectation(t, { tool: "shell", expect: "the remote main holds the commit" }).ok, false)
  assert.equal(fileExpectation(t, { tool: "", input: { command: "git push --force" }, expect: "the remote main is rewritten" }).ok, false)
  assert.equal(fileExpectation(t, { tool: "shell", input: { command: "git push --force" }, expect: "the remote main is rewritten", assert: { contains: 1 } }).ok, false)
  assert.deepEqual(Object.keys(t.expectations), [])
  // The pending call is recorded under its call id.
  onBefore(t, { tool: "read", input: { path: "a" } }, "call-1")
  assert.deepEqual(t.pending["call-1"], { tool: "read", input: { path: "a" } })
})

test("logic that the server binding uses: a verified claim in a prompt, the notice on a result, and the call behind a permission evaluation", () => {
  assert.equal(verifiedNegativeClaim("Facts I verified: no scheduled task named *memory* exists."), "Facts I verified: no scheduled task named *memory* exists.")
  assert.equal(verifiedNegativeClaim("There is no such tool."), undefined)
  assert.equal(verifiedNegativeClaim("I checked the port."), undefined)
  const r = resultWithNotice({ output: { a: 1 }, content: [{ type: "text", text: "old" }] }, "UNVERIFIED: x") as { output: unknown; content: { text: string }[] }
  assert.deepEqual(r.content.map((c) => c.text), ["UNVERIFIED: x", "old"])
  assert.deepEqual(r.output, { a: 1 })
  assert.deepEqual((resultWithNotice(undefined, "n") as { content: unknown[] }).content, [{ type: "text", text: "n" }])
  const s = emptyState()
  onBefore(s, { tool: "shell", input: { command: "git push" } }, "c1")
  const known = evaluationCall(s, "c1", "shell", DEFAULT_OPTIONS)
  assert.deepEqual(known.call, { tool: "shell", action: "shell", input: { command: "git push" } })
  assert.equal(known.rules.expectWrites, true)
  const unknown = evaluationCall(s, "c9", "shell", DEFAULT_OPTIONS)
  assert.deepEqual(unknown.call, { tool: "shell", action: "shell" })
  assert.equal(unknown.rules.expectWrites, false)
})

test("Critic round 2: ref options that create or move a ref and commands inside script blocks are writes; a bare word as the output string is silent", () => {
  for (const c of ["git branch -c feature2", "git branch -f feature", "git tag -l v1*", "Get-ChildItem | Where-Object { robocopy $_.FullName C:\\dst }", "Get-ChildItem *.tmp | Where-Object { $_.Delete() }"]) {
    assert.equal(isReadOnlyShell(c), false, c)
  }
  assert.equal(isReadOnlyShell("Get-ChildItem | Where-Object { $_.Name.Trim() -ne '' }"), true)
  assert.equal(isReadOnlyShell("git branch -a"), true)
  assert.equal(isReadOnlyShell("git tag -l"), true)
  assert.equal(isReadOnlyShell("Get-ChildItem | Where-Object { $_.Name -match 'x' } | Sort-Object Length | Select-Object Name,Length"), true)
  assert.equal(isReadOnlyShell("Get-ChildItem | Where-Object { (Get-Item $_.FullName).Length -gt 5 }"), true)
  for (const r of [{ output: "ok", content: [{ type: "text", text: "ok" }] }, { output: "OK" }, { output: "200" }, { output: "Success" }]) assert.equal(isSilentResult(r), true, JSON.stringify(r))
  assert.equal(isSilentResult({ output: 0 }), false)
})

test("a denial from this plugin is a gate, not a failed call: nothing is recorded, no error entry is written, and the same call passes next", () => {
  const s = emptyState()
  const call = { tool: "glob", action: "glob", input: { pattern: "*.md" } }
  const first = decide(s, call)
  if (first.effect !== "deny") assert.fail("expected the first call to be denied")
  assert.match(first.message, /not a failed call/)
  assert.match(first.message, /TRIPWIRE \(first contact\)/)
  const actions = onAfter(s, { ...call, status: "error", error: { message: first.message } })
  assert.deepEqual(actions, [])
  assert.deepEqual(s.errored, {})
  assert.deepEqual(decide(s, call), { effect: "allow" })
  // A real error is still recorded, and the Error denial carries no gate note.
  const other = { tool: "glob", action: "glob", input: { pattern: "*.txt" } }
  const recorded = onAfter(s, { ...other, status: "error", error: { message: "Path is outside the project" } })
  assert.equal(recorded[0]?.type, "instruct")
  const again = decide(s, other)
  if (again.effect === "deny") assert.equal(again.message.includes("not a failed call"), false)
})
