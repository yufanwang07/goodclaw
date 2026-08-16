---
summary: "Persistence mode that continues a run when the agent reports the task unfinished"
read_when:
  - You want the agent to keep working instead of stopping on a half-finished task
  - You are tuning how many continuations a run is allowed
  - You are changing terminal run resolution or the task verdict tool
title: "Never gonna give you up"
---

# Never gonna give you up

An agent that stops is not always an agent that is done. It can run out of
patience with a flaky test, decide a subtask is someone else's problem, or
summarise what is left instead of finishing it. The run ends normally, the
transcript looks clean, and the work is not done.

`never-gonna-give-you-up` mode closes that gap. When the mode is on, the agent
must report whether the task is actually accomplished before a run may end. If it
reports that work remains, the run does not end: the runner feeds the agent an
encouragement plus its own stated reason, and gives it another turn.

## How it works

1. The mode adds a one-shot `task_verdict` tool to the run and tells the agent,
   in the system prompt, to call it before stopping.
2. The agent calls `task_verdict` with `accomplished` and a `reason` naming what
   is unfinished.
3. At terminal resolution, the runner reads that verdict. If `accomplished` is
   `false` and the run is otherwise completing normally, the runner activates a
   continuation prompt and retries the attempt in the same session and transcript.
4. The continuation is an internal prompt. It reaches the model, but never
   appears in the operator transcript as a user message.

The encouragement rotates deterministically by attempt: `Don't give up!`,
`Keep going!`, `You've got this!`. If a ceiling is configured, the last allowed
continuation instead tells the agent it is the final attempt and instructs it to
either finish or state plainly what remains and why, so a capped run still ends
in an honest answer rather than a silent truncation.

## Good boy

Success is not the end of the run either. The first time the agent reports the
task accomplished, it gets one more turn carrying exactly two words:

```
good boy
```

That turn is the last word the agent ever gets. The run ends after it no matter
what the agent replies, so it cannot talk itself back into more work. The praise
fires once per run and never again.

## What you see

The mode is loud on purpose, because a run that refuses to stop should never
look like a run that hung:

- The gateway startup line reports the mode and its ceiling when it is on.
- Every continuation posts a status notice naming the attempt. Notices are
  transient status, not assistant answer content, so they stay out of the
  assistant transcript and out of text-to-speech.
- The CLI tagline pool gained a few lines that will be familiar to anyone who
  has ever been linked to a certain 1987 music video.

## Configuration

```jsonc
{
  "agents": {
    "defaults": {
      "neverGiveUpDefault": "on",
    },
  },
}
```

- `neverGiveUpDefault` — `"off"` (default) or `"on"`.
- `neverGiveUpMaxContinuations` — continuations allowed per run. Defaults to
  `0`, meaning unlimited: the mode lives up to its name. Set a positive number
  to impose a ceiling.

A session may override the default through its `neverGiveUpMode` entry, which
takes precedence over the agent default.

## Safety

An agent that never stops is a bill. The mode is uncapped by default, which is
the point of it, so read this section before turning it on:

- **No cap by default.** `neverGiveUpMaxContinuations` is `0` out of the box, so
  a run continues until the agent reports the task accomplished or something
  else stops it. Pair it with a run timeout, or set a positive ceiling, if you
  are not watching the run.
- **Fail-safe direction is stop.** The verdict is consumed once per attempt. If
  the agent does not call the tool, there is no verdict and the run completes
  normally. Persistence requires a positive signal; absence never continues.
- **Cancellation wins.** Timeouts, aborts, prompt errors, client tool calls,
  yields, and deliberate silent replies all terminate the run regardless of the
  verdict. The mode only intercepts an otherwise-normal completion.
- **Shared budgets still apply.** Continuations are ordinary attempts, bounded by
  the same run retry budget and idle-timeout breaker as every other retry.

## Limits

The mode is implemented in the built-in agent runtime. Runs dispatched to a
different harness do not get the verdict tool and are not continued, so the mode
has no effect there.
