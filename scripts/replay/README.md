# Branded session replays

Every Kingdom School replay gets the same look instead of a raw Zoom recording:

1. **Title card** (6 s): The Arimathea Academy · Kingdom School of Business & Ministry · Session number · speaker · date
2. **The session**, trimmed to where the teaching starts and ends, with:
   - the academy badge in the top-right corner throughout
   - the speaker's name strip (bottom left) for 10 seconds when they start
   - the sound evened out to a steady level, with gentle fades in and out
3. **Closing card** (8 s): Thank you for watching · Reflect. Apply. Build. · the next session's date

`graphics/` also has a **YouTube thumbnail** for each week (`weekNN-thumbnail.jpg`, with the speaker's photo).

## Each week

1. **Download the Zoom recording.** In Zoom (web) go to Recordings, then Cloud recordings. Download the
   "Shared screen with speaker view" MP4.
2. **Note two times** while skimming it: where the teaching should start (skip waiting-room chatter) and where
   it should end. If the speaker is introduced first, note when they start speaking too.
3. **Run the script** in a terminal, from the `landingpage` folder:

   ```bash
   python3 scripts/replay/make_replay.py --week 1 --input ~/Downloads/zoom_0.mp4 --start 00:03:10 --end 01:34:00 --name-at 00:02:00
   ```

   - `--start` and `--end`: times in the Zoom recording. Leave out either to keep the beginning or end.
   - `--name-at`: when the name strip appears, counted from `--start` (default: 5 seconds in).
   - `--small`: makes a 720p file, which is quicker to make and upload.

   The finished file is saved next to the recording, e.g. `Kingdom School Session 01 - Dr Gospel Obele.mp4`.
   A 90-minute session usually takes 20 to 45 minutes on a laptop.
4. **Upload to YouTube** as **Unlisted**, using that week's thumbnail from `graphics/`.
   - Title: `Kingdom School Session 01: Dr Gospel Obele`
   - Audience: "No, it's not made for kids"
5. **Add the link to the portal:** in the dashboard, open the session and paste the YouTube link as its recording.

## First time only

You need **ffmpeg**:

- Mac: `brew install ffmpeg`
- Windows: `winget install ffmpeg`

Python 3 is all the script itself needs.

## Changing speakers or dates

Weeks 12 and 13 have no speaker yet, so their title card shows only the session number and date, and they have
no name strip. When a speaker is confirmed, or anything else changes:

1. Edit `sessions.json`.
2. Re-make the graphics: `node scripts/replay/render-graphics.cjs` (needs Playwright and an internet connection
   for the fonts). Or ask Claude to do it.

Thumbnail photos come from `scripts/replay/photos/<name>.jpg` if there is one (e.g. `gospel.jpg`), otherwise from
`public/assets/img/speakers/`.

## Using a video editor instead

If you prefer an editor (CapCut, iMovie, Canva), the graphics work on their own:

- `weekNN-title.png` and `weekNN-end.png`: full-screen cards (1920×1080) for the start and end
- `bug.png` (the corner badge) and `weekNN-name.png` (the name strip): transparent overlays, placed full-frame
  on top of the recording
