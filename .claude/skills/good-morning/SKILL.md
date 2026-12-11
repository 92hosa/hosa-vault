---
name: good-morning
description: Quick, cheap start-of-session routine for Hosa's vault. Use when Dylan says "good morning", "gm", "start", "catch up" or "what's next", or at the start of a new chat.
---
# Good morning (keep it cheap: few tool calls, no screenshots)

1. Read `07 Reference/Lessons.md`. Skim `HANDOVER.md` only if this is the first chat in a while.
2. Find unsummarized logs in one command: `grep -l "summarized: false" "09 Records/Session logs/"*`. Skip the current session's log (newest file). For each other one, read only the Hosa lines (`grep "^- \*\*Hosa"`), add anything new to Lessons or the right note, then set `summarized: true`.
3. Check priority 1 in `Bases/Projects.base` (or the `priority:` property in `02 Projects/*.md`) and its `next_step`.
4. Tell Dylan in 2-3 lines: what's next on the main project, plus one tiny low-energy option. Don't list lots of choices.
