Use this skill whenever the user asks for a status update, progress report, or summary of what the AI agents have done in Slack. Triggers include "status report", "what have the agents done", "summarize agent-coder", "what's the progress", or any request to turn raw Slack agent activity (prompts sent, files written/edited, errors hit) into a readable report. Pulls fromStatus Report Skill
Overview
This skill summarizes raw AI-agent activity from Slack (prompts sent to the bot, files it wrote or edited, errors encountered) into a short, readable status report. It is meant to answer "what have the agents actually done so far?" without requiring anyone to scroll through the full channel history.
When to use this

The user asks for a "status report," "progress update," or "summary" of agent work.
The user wants to know what files have been created/changed by the bot so far.
The user wants a digest of #agent-coder (or #sprint-main / #agent-log) to paste into a log file, standup, or submission doc.

Inputs
Pull from Slack channel history (via the Slack API/export, or a pasted transcript) for:

#agent-coder — primary source: prompts sent to the bot and its responses
#sprint-main — bot connectivity / integration tests
#agent-log — any automated logging the bot posts itself

What the report should contain

Time range covered — first and last timestamp in the activity being summarized.
Prompts issued — a numbered list of distinct prompts sent to the bot, deduplicated (retries of the same prompt count once, but note the retry).
Files touched — every file the bot wrote or edited, with the action (write/edit) and target path, pulled directly from the bot's own "Write:" / "Edit:" log lines.
Errors/failures — any rate-limit, overload, or failure messages, since these are useful evidence of real (vs. fabricated) agent execution and explain gaps in completion.
Completion status — for each requested feature/file, mark as Done / Partial / Not started, based only on what the transcript actually shows (do not assume success without a written confirmation).
Open items — anything still pending based on the original task list.

Output format
Produce a Markdown report with this structure:
markdown# Status Report — [project name]
**Period covered:** [start time] – [end time]
**Source channel(s):** #agent-coder, #sprint-main

## Prompts Sent
1. [prompt summary] — [time] — [retried N times / first try]
...

## Files Changed
| File | Action | Time |
|------|--------|------|
| ... | write/edit | ... |

## Errors Encountered
- [time] — [error message]

## Completion Status
| Task | Status |
|------|--------|
| Backend scaffold | Done / Partial / Not started |
| Frontend integration | ... |

## Open Items
- [ ] ...
Rules

Never invent activity. If a prompt has no recorded response in the transcript, mark it as "no response captured," not as a success.
Preserve errors verbatim (e.g. "AI service is temporarily overloaded") rather than omitting them — they're evidence the agents are live, not pre-written.
Keep prompt summaries short (one line); link back to the full prompt only if needed for context.
If multiple retries of the same prompt appear, collapse them into one entry and note the retry count rather than listing each attempt as a separate task.