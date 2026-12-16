# Agent tripwires: eight rules for agent calls, as executable examples.
# Source: brief of 2026-12-16 from Claude's cloud thread, which states that the Owner approved this text ("Good now.").
# The eight scenarios below are verbatim. Status: ADVISORY (unenforced); see docs/tripwires.md.
# No step definitions bind to this file and no Gherkin runner exists: it is the spec. The checks that implement the scenarios are in plugins/tripwires/.

Feature: Agent tripwires

Scenario: First contact with a surface
  Given the next call targets a surface not used in this context
  When the agent drafts the call
  Then it writes the expected effect first
  And it searches memory, docs, community, the tool list and the source, in that order

Scenario: Unbacked action claim
  Given the agent drafts "let me check", "I checked" or "done"
  When no tool call is adjacent
  Then it makes the call or deletes the sentence

Scenario: Silent result
  Given a call returns empty, null, "ok" or a bare 200
  When the agent is about to claim an effect
  Then it reads the state back by another route first

Scenario: Negative claim
  Given the agent drafts "can't", "not available" or "doesn't exist"
  When the claim covers a tool or a capability
  Then it searches the deferred tools, the registry and the docs with two more phrasings first

Scenario: Error
  Given a call returns an error
  When the agent plans the next call
  Then it reads the error text and the docs or source for that error
  And it never retries with the same input

Scenario: Mismatch
  Given a result differs from the written expectation
  When the next call is a write
  Then it states the gap and revises the model first

Scenario: Irreversible step
  Given the next call writes and its reversibility is unknown
  When the agent is about to send it
  Then it runs a dry run or a reversible equivalent first

Scenario: Mastery
  Given a call path passed verification
  When the task ends
  Then it records the call, the expected output and the failure signature as a skill
