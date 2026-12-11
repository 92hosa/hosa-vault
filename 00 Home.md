# 🏠 Hosa HQ

> [!quote] Today
> Press `Ctrl+P` and type **daily** → "Daily notes: Open today's daily note".

## ⚡ Lock-in board
New idea? Make a note in **06 Ideas** (it fills in automatically), score it 1–5, and it lands in the right column.
**Impact × Urgency × Energy fit ÷ Effort = Lock-in score** · 15+ 🔥 do it now · 6+ 📅 schedule it · under 6 🅿️ park it

### 🔥 Do it now
![[Ideas.base#Do it now]]

### 📅 Schedule it
![[Ideas.base#Schedule it]]

## 🚀 Projects by priority
![[Projects.base#Priority list]]

## 🕒 Recently changed
```dataview
TABLE WITHOUT ID file.link AS "Note", file.folder AS "Folder", file.mtime AS "Changed"
FROM -"Templates" AND -"Bases" AND -"Daily"
WHERE file.name != this.file.name
SORT file.mtime DESC
LIMIT 8
```

## 🗺️ Map
| Folder | What goes there |
|---|---|
| **01 Inbox** | Quick capture. Dump it here, sort it later |
| **02 Projects** | Things with a finish line |
| **03 Areas** | Ongoing parts of life: health, money, work, learning, people |
| **04 Plans** | Bigger plans and roadmaps |
| **05 Decisions** | What you decided and why, so you don't re-decide |
| **06 Ideas** | Scored ideas (the Lock-in board) |
| **07 Reference** | Facts, how-tos, things to look up later |
| **08 Reviews** | Weekly reviews |
| **09 Records** | Summaries of Claude chats |
| [[Profile|About Me]] | Who you are, so Claude always has context |
| **99 Archive** | Finished or old stuff, kept but out of the way |
