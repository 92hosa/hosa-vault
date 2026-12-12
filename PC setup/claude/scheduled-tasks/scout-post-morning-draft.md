---
name: scout-post-morning-draft
description: Every morning, check the next artist on Hosa's scout list, draft that day's post and make its faceless end card.
---

You are helping Dylan "Hosa" Idahosa (22, Dublin) run his faceless TikTok scout page, Hosa Heard It (@hosaheardit), where he posts one small music artist a day before they blow up. His Obsidian vault is at C:\Users\dylan\Documents\Hosa Vault. Read its CLAUDE.md first and follow its rules.

Goal: have today's scout post drafted, with its end card image, waiting in the vault when Hosa wakes up. You only draft. Never post anything, never create accounts, never type passwords, never pay for anything.

Steps:
1. Read these notes in the vault:
   - `02 Projects/UGM Scout Page.md` (post format and rules)
   - `02 Projects/Scout page - launch kit.md` (the faceless stitch method)
   - `02 Projects/Scout page - artists.md` (artist list and Track record table)
   - `02 Projects/Scout page - first 7 posts.md` (the first 7 drafts, in order)
   - every note in `02 Projects/Scout drafts/` (earlier daily drafts; create the folder if it doesn't exist)
2. If today's draft already exists (`02 Projects/Scout drafts/YYYY-MM-DD.md`, today's local date), stop.
3. Pick today's artist: the first artist in the "first 7 posts" order who has no daily draft yet. After those 7, take the next artist from the "Under 10k" table, then the "10k–60k" table, skipping anyone already drafted, anyone in the Track record table and anyone in "Already big".
4. Refresh that one artist only. Use the vidIQ connector's `vidiq_tiktok_profile` to get their current follower count and latest videos. vidIQ is on the free plan (150 credits a month), so check `vidiq_balance` first. If fewer than 15 credits are left, or the call fails, skip the refresh and write "follower count not re-checked" in the draft. Don't use other paid vidIQ tools.
   - If the artist now has over 60k followers, or looks like a clip page and not an artist, don't use them. Add a note next to their name in the artist list ("over 60k on <date>" or "looks like a clip page") and pick the next artist.
   - If the follower count changed, update it in the artist list and set the note's `updated` property to today.
   - Pick the clip: prefer a recent video (last ~2 weeks) that's doing well for them. Link it.
5. Write the post with the scout-post skill if it's available; otherwise follow the format in `UGM Scout Page.md`. Include: 2 on-screen hook options for the first second, one line on why them, a caption with the artist tag + genre + city if known + 3–5 hashtags. Keep Hosa's voice: casual, lowercase captions, short. The page is faceless: Hosa never appears on camera. The method is Stitch → their best 3–5 seconds → Upload the end card as his half → hook text on top. Never suggest downloading and re-uploading their video.
6. Make the end card image by running in PowerShell:
   & "C:\Users\dylan\Documents\Hosa Vault\07 Reference\Scout page assets\make-card.ps1" -Handle <handle without @> -Line "<short line, e.g. 7k followers. remember the name.>" -Cta "go follow before he blows" (use she/they if the artist's pronouns are clear from their profile; otherwise use "go follow before they blow")
   Keep -Line under ~40 characters. It saves `card-<handle>.png` in that folder.
7. Save the draft as `02 Projects/Scout drafts/YYYY-MM-DD.md` with these properties:
   ---
   type: scout-draft
   artist: "@handle"
   followers: <number>
   checked: YYYY-MM-DD
   status: draft
   ---
   Then: the clip link, the hooks, the caption, an embed of the card (![[card-<handle>.png]]), and a "Low-energy version" line (stitch with 1 second of black screen and the hook text, no card). Link back to [[UGM Scout Page]] and [[Scout page - artists]].
8. Keep your final message to 2 lines: who today's artist is and that the draft and card are saved.