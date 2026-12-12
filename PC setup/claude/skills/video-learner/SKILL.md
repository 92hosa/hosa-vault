---
name: video-learner
description: Free, local way to "watch" TikTok and YouTube videos (transcripts + captions + post text) and to turn a video, playlist or whole YouTube channel into a reusable Claude skill. Use when Dylan sends video links to learn from, asks Claude to learn a creator's knowledge, or wants a skill made from tutorials. Saves vidIQ credits.
---

# Video learner (Hosa)

Tools live in `C:\Users\dylan\Tools\hosa-video` (outside the vault, so git backups stay small):
- `yt-dlp.exe`: gets captions, post text and video info from TikTok and YouTube.
- `whisper\Release\whisper-cli.exe` + `ggml-base.en.bin`: turns speech into text on the PC. Needs a 16 kHz WAV, so it needs ffmpeg (not installed yet, ask Dylan before downloading it).

## 1. Read one or many videos (free)
```bash
cd /c/Users/dylan/Tools/hosa-video && mkdir -p subs
./yt-dlp.exe -q --no-warnings --skip-download --write-subs --write-auto-subs --sub-langs "eng.*,en.*" --write-info-json -o "subs/%(uploader)s_%(id)s.%(ext)s" "<URL>"
```
Then read the text without timestamps:
```bash
grep -v -- '-->' subs/<name>.*.vtt | grep -v '^WEBVTT\|^[0-9]*$\|^$' | awk '!s[$0]++' | tr '\n' ' '
grep -o '"description": "[^"]*"' subs/<name>.info.json | head -1
```
- TikTok photo posts (`/photo/`) don't work with yt-dlp: use vidIQ `vidiq_watch_shortform_content` (1 credit).
- If you need what's on screen (a design, a UI), vidIQ watch costs 10 credits: use it only for visual references.
- Comments: TikTok needs a login to show them. Read them only from a page Dylan is logged into (built-in browser, page text). Never scrape TikTok's internal API.

## 2. Turn a channel or playlist into a skill
1. Ask which creator/topic, or find the best channel for the topic (most views, still active, teaches rather than hypes).
2. List videos: `./yt-dlp.exe --flat-playlist --print "%(id)s %(title)s" "https://www.youtube.com/@<channel>/videos"`. Pick the 20-60 most useful (tutorials over vlogs).
3. Pull captions for those (step 1, YouTube auto-subs work the same way) into `subs/<topic>/`.
4. Read them in batches, keep only rules, steps, numbers, mistakes and fixes. Drop hype and intros.
5. Write the skill with skill-creator at `C:\Users\dylan\.claude\skills\<topic>\SKILL.md`: when to use, the steps, rules, a "done looks like" checklist, and the creator and videos it came from.
6. Log it in `07 Reference/Skill library.md` (Installed table).

## 3. After reviewing links Dylan sent
File every link in `07 Reference/Skill library.md`: install clear wins, ask about the few that cost money or change settings (caveman explanation + score), park the rest with what wakes them up, skip junk with one line why.

## Read on-screen text (free, local)
Captions miss tool names that are only shown on screen. Download the video, then OCR its frames with Windows' built-in media and OCR APIs:
```bash
cd /c/Users/dylan/Tools/hosa-video
./yt-dlp.exe -q -f "b[ext=mp4]/b" -o "vids/%(uploader_id)s_%(id)s.%(ext)s" "<url>"
powershell -NoProfile -ExecutionPolicy Bypass -File ./ocr-video.ps1 vids/<file>.mp4 1.5 > ocr/<name>.txt
grep -iE 'github|npx|skill|plugin|mcp|install|\.com|\.ai' ocr/<name>.txt
```
One line per new piece of text, with its timestamp. Fast, and needs no ffmpeg.
