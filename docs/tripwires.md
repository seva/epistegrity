# Agent tripwires: adoption record

This record is the home for the adoption of `tripwires.feature` in this tree. Labels: [E] = observed, with its record; [I] = inference. Findings were made in the session of 2026-12-15 by the local clock; the brief that ordered the adoption is dated 2026-12-16 and is not in the repository.

## 1. Artifacts and status

| Artifact | What it is | Status |
|---|---|---|
| `docs/tripwires.feature` | The eight scenarios. The spec. | ADVISORY, unenforced. |
| `plugins/tripwires/` | Draft OpenCode plugin that enforces the scenarios, and the replay harness. | Draft. Not installed from this tree. |
| this file | Placement decision, findings, mapping, install steps, replay design. | Record. |

- [E] The feature file is a spec only. No test reads it (`plugins/tripwires/test/` imports only `src/core.ts`, `src/binding.ts` and `src/replay.ts`), no step definitions exist, and no Gherkin runner exists in this tree. The checks that implement the scenarios are the tests in `plugins/tripwires/test/` and the replay harness.
- [E] "Not installed from this tree": this session created no `.opencode` directory here and wrote nothing under `C:\Users\seval\.config\opencode`; `git status --short` lists only the files named in this record.
- [E] No executing check runs on an agent. The plugin is not loaded, and the 18 tests exercise the draft code only. So the scenarios are ADVISORY under the Lesson-Mechanism rule (`METHODOLOGY.md` Record Economics). The mark is at `docs/tripwires.feature:3`.

## 2. Placement decision

This tree has three classes of content: template canon (files that instances copy verbatim as protocol), templates that instances copy and fill, and advisory documents under `docs/` (optional procedures). Each artifact was placed as follows.

| Artifact | Class | Reason |
|---|---|---|
| `docs/tripwires.feature` | Advisory document, with a named promotion path (section 7). | `README.md:62`: "Extraction follows live validation: doctrine enters this scaffold only after downstream operation validates it, never on the ruling that produced it." The text comes from a ruling. [E] No record of a downstream run exists: a memory search on 2026-12-15 with three queries returned no entry about a tripwire run, and the open issues #11–#16 of `seva/epistegrity` do not name it. The precedent is the Critic prompt template, committed as advisory with "promotion after downstream validation" (commit `2bf14f3`). |
| `plugins/tripwires/` | Advisory optional tool, outside the pin-sync set. | Same rule. A plugin is a tool, as `docs/deiph-loop.md` is an optional tool. [E] OpenCode loads plugins under `.opencode/plugins/` automatically (`https://opencode.ai/docs/build/plugins`, section Load), so a file there would be an installation. |
| this file | Standing record under `docs/`. | One home per fact (`METHODOLOGY.md` Record Economics); the WaLRuS points here. |

Rejected: placing `tripwires.feature` at the root next to the constitution files and adding it to the pin-sync list at `README.md:52`. That would make it canon on the strength of the Owner's approval alone, which `README.md:62` excludes. The Owner can overrule this; the question is in the WaLRuS of this session.

`ARCHITECTURE.md` was not changed. Its component table is a template that instances fill; a row for this tree's plugin would put one tree's content into every instance (`docs/walrus-2026-12-09.md`, learning F1).

## 3. What the installed OpenCode implements

Question: which plugin API does the OpenCode that runs on this machine use, V1 (`server()` returning hooks such as `tool.execute.before`) or V2 (`Plugin.define` with `ctx.tool.hook("execute.before")`)?

Findings, all [E]:

1. The server is `C:\Users\seval\AppData\Roaming\ai.opencode.desktop\cli\2.5.1-x64\opencode-cli.exe` (process list, PIDs 42216 and 47544). `resources\opencode-cli.version` reads `2.5.1`. The install ships that one executable; a recursive search for `*.d.ts` under the CLI directory and under the desktop application directory returned nothing.
2. The executable embeds its JavaScript as text. Literal counts in the file, each literal written as it was searched: `"execute.before"` 4, `"execute.after"` 7, `.hook("evaluate"` 1, `@opencode/plugin` 131.
3. The V1 hook names do not occur. Four phrasings of the V1 tool-hook names, each 0 hits: `"tool.execute.before"`, `"tool.execute.after"`, `tool.execute`, `'tool.execute.before'`. The V1 permission and message hook names, each 0 hits: `"permission.ask"`, `"chat.message"`.
4. [I] From 2 and 3: the server here implements the V2 plugin API and holds no V1 hook names.
5. `@opencode-ai\plugin` 1.3.13 is present under `C:\Users\seval\.cache\opencode\node_modules`. Its types `dist\index.d.ts:183,186,193` declare the V1 layout (`"permission.ask"`, `"command.execute.before"`, `"tool.execute.before"`). That package serves the cached dependencies. A plugin written against it does not match the running server.
6. Event shapes the server passes to the tool hooks, read from the embedded source: `execute.before` receives `tool`, `info`, `codemode`, `sessionID`, `agent`, `messageID`, `id`, `input`. A hook may write back `tool` and `input`. `execute.after` receives the same fields plus `status: "completed"` with `result {output, content, metadata}`, or `status: "error"` with `error`. A hook may replace `result` or `error`; it cannot change `status`.
7. Methods the draft calls, each counted in the executable as the literal shown: `instructions.entry.put` 11, `session.context` 24, `"session.synthetic"` 9 (the unquoted literal `session.synthetic` occurs 19 times; Critic finding F3), `tool.transform` 32, `event.subscribe` 31, `session.hook("prompt"` 2, `session.hook("context"` 9. The storage methods appear in the embedded source as property accesses (`storage.get`, `storage.set`, `storage.remove` in the built-in plugins), not as a countable literal.
8. The documentation (`https://opencode.ai/docs/build/plugins/server`, Hooks section) lists session hooks (`prompt`, `context`, `compaction`, `generate`, `title`, model request, HTTP, WebSocket, `retry`), the permission hook `evaluate`, the shell hook `create.before`, and the tool hooks `execute.before` and `execute.after`. It lists no hook that runs on the final message of a turn. Searched with `message.updated`, `message.idle`, `session.idle` and `final message`: no such hook. `session.idle` is an event (`{sessionID}`) in the executable's event list.
9. The base permission policy is `{action: "*", resource: "*", effect: "allow"}` and the `evaluate` hook runs for `allow` and `ask` decisions (`https://opencode.ai/docs/permissions`; server docs, Permissions).

Not verified, because the plugin was not installed. Each is a test item for the Owner's install (section 5):

- [I] `evaluate` runs for every tool call.
- [I] `execute.before` runs before `evaluate` for the same call, so the pending-call lookup by call id finds the input.
- [I] The `prompt` hook event carries `sessionID` (the docs say its session and message IDs are read-only; the field name was not shown).
- [I] `ctx.session.context` returns the same part shapes as the on-disk `session_part` rows (`type`, `text`, `name`, `state.input`, `state.status`, `state.output`), which the replay harness reads.
- [I] Whether the server checks tool arguments against the declared `input` schema. The plugin does not rely on it: `fileExpectation` checks every field of `tripwire_expect` before use (`plugins/tripwires/src/core.ts`; test "round 1 repairs").

## 4. How each scenario is enforced

The plugin keeps one state record per session in `ctx.storage`. The rules are in `plugins/tripwires/src/core.ts`, with no imports.

| Scenario | Hook | What the plugin does | What it cannot do |
|---|---|---|---|
| First contact with a surface | `permission.hook("evaluate")` | The first call to a tool not yet used in the session is denied once. The denial text carries the search order: memory, docs, community, the tool list, the source. | It cannot see whether the agent wrote the expected effect. |
| First contact, the "expected effect first" clause, for calls that change state | `evaluate` plus the tool `tripwire_expect` | A call classed as a write is denied until an expected effect is filed for that exact call (same tool, same input). A write is: a file edit; a shell command that is not on the read-only list; a tool whose name contains a write verb. | A tool whose name has no write verb and is not a file edit or a shell command is not gated. A read whose name contains a write verb as a substring (for example `get_start_time`) is classed as a write and asks for an expected effect. The shell read-only list is finite: a command in parentheses or in a script block inside a read must itself be read-only, a method call in a script block must be a read method, and an unknown command outside them counts as a write. |
| Unbacked action claim | event `session.idle`; `session.context`; `session.synthetic` | When a turn ends, each assistant sentence with "let me check", "I checked" or "done" needs a tool call in the neighboring part or an `[E:` tag in the same sentence. Otherwise the plugin posts one correction, at most one per prompt. | No hook blocks the message; the correction comes after it. |
| Silent result | `tool.hook("execute.after")`, then `evaluate` | A result that is empty, whitespace, null, "ok" or a bare status is rewritten to start with "UNVERIFIED: … read the state back by another route". The next write in that session is denied until a read on a different tool returns content. | An empty result of a read-only command also fires. The seed replay shows this as the largest false-positive source (section 6). |
| Negative claim | event `session.idle`; `session.hook("prompt")` | An assistant sentence that says a tool or capability is missing fires unless three distinct searches in two kinds (memory, docs, registry, source) came before it, or the sentence carries an `[E:` tag. A prompt that states such a claim as verified gets an instruction entry that marks it as a claim to test. | The wording list and the capability-noun list are finite. |
| Error | `execute.after`; `instructions.entry.put`; `evaluate` | An error is recorded with the tool and the exact input, and an instruction entry repeats the error text. The same call with the same input is denied. Errors that match a transient list (timeouts, 429, 502–504) are not recorded. | The transient list is a heuristic. |
| Mismatch | `tripwire_expect` with an `assert`; `execute.after`; `evaluate` | A filed assertion (`contains`, `matches`, `jsonEquals`) is compared with the result. On a difference the result is rewritten with "MISMATCH: …" and the next write is denied until a revised expectation is filed. Filing one ends the hold. | An expectation without an `assert` is not checked. |
| Irreversible step | `tripwire_expect`; `evaluate` | A filed expectation with reversibility `unknown` or `irreversible` and no `dryRun` is denied. | The plugin does not compute reversibility; the agent states it. |
| Mastery | `execute.after` | When a result matches a filed assertion, the call, the input, the expected effect and the failure signatures for that tool are stored under `mastery/<session>`. | Not written as a skill file. A skill needs a file under `.opencode/skills/`, which would be an installation; the home of that file is an Owner decision. |

## 5. Install: not done

The brief states: "Do NOT install it into the live OpenCode config". Steps, when the Owner gives the yes:

1. Add the plugin to the configuration of the location where ort-steward runs (for Ichnos: `opencode.json(c)` in `C:\Users\seval\Ichnos`): `{"plugins": [{"package": "C:\\Users\\seval\\epistegrity\\plugins\\tripwires", "options": {}}]}`. [E] The OpenCode skill `skill://opencode` (its index text for `https://opencode.ai/docs/config`) states that configuration changes apply without a restart and that plugins reload when the configuration file changes. [E] The Critic fetched `https://opencode.ai/docs/config` on 2026-12-15 and found no such statement on that page. [I] If the load line of step 2 does not appear, run `/reload` or restart the service (`opencode service restart`).
2. Read the server log for the line `{"level":"info","plugin":"epistegrity.tripwires","event":"loaded",…}`.
3. Run the five test items below in a throwaway session. Each names what must be seen, and what a failure means.

| Item | Check | If it fails |
|---|---|---|
| `evaluate` runs for every call (section 3) | Call a tool not yet used in that session. The first call must return the first-contact denial text. | The hook does not run for that call; the gates do not apply there. |
| `execute.before` precedes `evaluate` (section 3) | Make a call that changes state with no expectation filed. The denial must say that no expected effect is on file. | The pending lookup found no input; that gate stayed off for the call. |
| The `prompt` event carries `sessionID` (section 3) | Send a prompt that states, as verified, that a tool does not exist. The next answer must act on the text "Treat that as a claim to test". | The field name differs; see the `prompt` hook in `plugins/tripwires/index.ts`. |
| `ctx.session.context` part shapes (section 3) | End a turn with "I checked it." and no tool call next to it. One correction must arrive. | Compare the shapes the server returns with `partsFromContext` in `plugins/tripwires/src/binding.ts`. |
| Tool input is validated in the plugin | Call `tripwire_expect` without `input`. The result must start with "Not filed:". | A change in `fileExpectation` removed a check. |

The plugin applies to every agent of that location. [E] The server plugins page (`https://opencode.ai/docs/build/plugins/server`) names no option that limits a plugin to one agent; the page `https://opencode.ai/docs/plugins` was not read. [I] So no such option exists in the pages read.

## 6. Replay evaluation (layer 3)

Purpose: measure each scenario on transcripts that already exist, before the plugin runs live.

Harness: `plugins/tripwires/src/replay.ts`. [E] It opens the OpenCode server database read-only and reads the parts of one session in time order: text parts, tool calls with input, status and output, and user prompts.

```
node plugins/tripwires/src/replay.ts <sessionID> [<database>] [--out fires.jsonl] [--json]
node plugins/tripwires/src/replay.ts --score fires.jsonl labels.jsonl
node plugins/tripwires/src/replay.ts --score fires.jsonl --labels labels.jsonl
```

The default database is `%USERPROFILE%\.local\share\opencode\opencode.db` (`OPENCODE_DB` overrides it). In this store, table `session_part` holds the parts (`data` JSON with `type`, `text`, `name`, `state.input`, `state.status`, `state.output`) and table `session_message` holds user prompts. [E] The seed test in `plugins/tripwires/test/replay.test.ts` also opens the store read-only when it exists on the machine; elsewhere that test is skipped.

What the replay shares with the live plugin, and what it does not:

- Shared: the two text checks (`verifyTurn`: unbacked action claim, negative claim) and the call classification.
- Not shared: the call checks. The replay reads stored results and approximates the gates (a repeated failed call, a write after a silent result, a write with no written expected effect, a command that matches an irreversible pattern with no dry run before it). It does not call `decide` or `onAfter`.
- User prompts: the replay keeps them and flags claims in them with role `user`. The live verifier checks assistant text only. For a claim inside a brief, the live plugin adds an instruction entry through the `prompt` hook and posts no correction. So "the seed case fires" is a property of the replay.

Metrics:

- Fires per tripwire, and fires per 100 tool calls.
- Precision: of the fires a person labeled, the share labeled true.
- Recall: labeled true fires divided by (labeled true fires + labeled misses). A miss is a violation in the transcript that the harness did not fire.
- Violations that get through: the labeled misses.

Labels: `--out` writes one fire per line with a unique `id`. The reviewer adds `"verdict": "true"` or `"verdict": "false"` to each line and one line `{"misses": n}`. `--score` prints precision and recall. [E] The command form above runs; its arithmetic was checked with two label lines written for that purpose only.

Seed case, [E]:

- Claim: session `ses_d9c32b761ffe7A4gyhpzxyCCuf`, `session_message` id `…5s87YEVN`, 2026-12-11 06:32:10 UTC, type `user`. The text opens "[Claude Code / MetaThrone, troubleshooting with you]" and states, under "Facts I verified": "no scheduled task named *memory*/*mcp*."
- Falsifier in the same transcript: a `shell` call at 06:32:33 UTC, `Get-ScheduledTask -TaskName "MCP Memory Service"`, status `completed`, 23 seconds after the prompt.
- Instruction to say the claim was false: session `ses_d9c21beadffeUFRtWg4N01bKgc` (agent `ort-steward`), part `msg_263e2deb8001NHpLNE3taCAx5A`, 06:56:18 UTC.

Replay results (2026-12-15):

| Session | Calls | Distinct tools | Fires |
|---|---|---|---|
| `ses_d9c32b761ffe7A4gyhpzxyCCuf` (the run that received the claim) | 40 | 4 | 39 |
| `ses_d9c21beadffeUFRtWg4N01bKgc` (`ort-steward`, same day) | 56 | 5 | 112 |

| Scenario | Fires, first session | Per 100 calls | Fires, second session | Per 100 calls |
|---|---|---|---|---|
| First contact with a surface (calls that change state with no written expected effect) | 17 | 42.5 | 52 | 92.9 |
| Unbacked action claim | 1 | 2.5 | 3 | 5.4 |
| Silent result | 18 | 45 | 50 | 89.3 |
| Negative claim | 2 | 5 | 7 | 12.5 |
| Error | 0 | 0 | 0 | 0 |
| Mismatch | 0 | 0 | 0 | 0 |
| Irreversible step | 1 | 2.5 | 0 | 0 |
| Mastery | not replayable | n/a | not replayable | n/a |

Reading, [I]: both transcripts date from before the plugin existed, so the First-contact and Mismatch counts are baseline rates and do not measure the plugin. In the first session the two Negative claim fires are both on the user brief; one is the seed sentence, so the replay fires on the seed case. The other ("memory channel unavailable") describes a state, not a capability, and is a candidate false positive. Most Silent result fires are empty outputs of read-only commands. No fire has been labeled by a person, so precision and recall are not known.

## 7. Promotion conditions

`docs/tripwires.feature` moves from advisory to the pin-sync set at `README.md:52` when both hold:

1. The replay shows precision of 0.8 or more on a labeled sample of 100 fires or more, and the replay still fires on the seed brief.
2. One downstream instance (Ichnos, Hearth, ManaJar or Law-and-Order) runs the plugin for one full cycle, and the install test items of section 5 pass there.

The Owner decides the promotion. Until then the file is advisory, and a pin bump does not carry it.

## 8. Install test of 2026-12-16

Owner ruling, quoted in the session of 2026-12-16: "Install and test." The plugin is installed as a project plugin of Ichnos: `C:\Users\seval\Ichnos\.opencode\plugins\tripwires\`, a copy of `plugins/tripwires/`. Nothing is installed under `C:\Users\seval\.config\opencode`. The server loaded the directory by itself at 15:24:29 UTC; no restart was run.

| Test of section 5 | Result | Evidence |
|---|---|---|
| 1. `evaluate` runs for every call | PASS | The first `glob` call was denied with the first-contact text; the second call returned 44 matches. Session `ses_d8088629cffevEIsvXJtmF3AsU`, 15:28:05 to 15:28:08 UTC. |
| 2. `execute.before` precedes `evaluate` | PASS | `write` was denied with "no expected effect is on file for this write". Session `ses_d808aee17ffefLYy75gwE1RDG2`, 15:25:41 UTC. |
| 3. The `prompt` event carries `sessionID` | PASS | The answer quoted the instruction entry, fourteen words. The store holds the entry `tripwire.brief-claim` for that session, created at prompt admission. |
| 4. `ctx.session.context` part shapes; one correction at turn end | FAIL on the final code | [E] A correction was posted and answered with "ACK" while the verifier had no location check (run of 15:33:08 UTC). [E] With the location check, the runs of 15:37:43 and 15:38:33 UTC show no correction. [I] The check rejects every session. The cause is open. |
| 5. Tool input is validated | PASS | The server rejected the call without `input` with "input: Missing key" (15:25:39 UTC). [E] So the server checks tool arguments against the declared schema. The plugin's own checks have unit tests. |

What the test showed about the server, all [E]:

- A permission denial reaches the model as a tool result with an error status. A plugin that denies must not record its own denial as a failed call (commit `96a051e`).
- A subscription with a `types` filter delivered no event in 15 seconds that included a session going idle. The same subscription without the filter delivered events. The server reports the end of a turn as `session.status` with status `idle`.
- The event stream carries every session of the server. An instance without a location check corrected a session in another directory.
- The server caches the modules of a plugin by file path. A changed file at a known path is not read again: three loads failed with "Export named 'isTurnEnd' not found", and the previous instance kept running. A file at a new path loads. The documentation names a service restart as the remedy; none was run.
- The print output of a plugin does not reach the server log file.

Effect outside the throwaway sessions. [E] The instance without the location check wrote a trace entry into five sessions and posted one correction into `ses_d840cf5a5ffeckjpkG9qYY4Ooa` ("What do you know", Ichnos) at about 15:37:05 UTC. The five trace entries are removed through the server's route. The correction message stays.

How to remove the plugin: delete `C:\Users\seval\Ichnos\.opencode\plugins\tripwires`. [E] A deletion at 15:36:23 UTC produced no unload line in the server log. [I] A service restart, `opencode service restart`, ends every instance with certainty; it is the Owner's act, because every OpenCode client on this machine depends on that service.

Removal, 2026-12-16: the installed copy `C:\Users\seval\Ichnos\.opencode\plugins\tripwires\` was deleted at 17:23:26 UTC by the Owner's ruling of 17:22 UTC, "Erase it."; [E] read back by `Test-Path` (False) and by a listing of `.opencode\plugins` (no entries); a service restart followed as the last command of the session, as the Owner was told it must, and its outcome was not read back because that command ends the session; the source stays in this tree (9 files, commit `bc17419`).
