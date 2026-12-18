#!/usr/bin/env python3
"""Turn a raw Zoom recording into a branded Kingdom School replay.

    python3 scripts/replay/make_replay.py --week 1 --input zoom.mp4 --start 00:03:10 --end 01:34:00

Result (next to the input, e.g. "Kingdom School Session 01 - Dr Gospel Obele.mp4"):
  1. title card (6 s)
  2. the recording from --start to --end, 1920x1080, with the academy badge in the top-right corner and the
     speaker's name strip for 10 s from --name-at (default: 5 s in); sound evened out to a steady level
  3. closing card (8 s)

Needs ffmpeg (Mac: brew install ffmpeg · Windows: winget install ffmpeg). Graphics come from graphics/
(re-make them with render-graphics.cjs after editing sessions.json).
"""
import argparse, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
GFX = os.path.join(HERE, 'graphics')
TITLE_SECS, END_SECS, NAME_SECS, FADE = 6, 8, 10, 0.6
BG = '0x1E3A1B'  # green-deep, used to fill the edges of recordings that aren't 16:9


def seconds(t):
    """'1:02:03', '62:03', '3723' or '3723.5' -> seconds."""
    if t is None:
        return None
    if not re.fullmatch(r'\d+(:\d{1,2}){0,2}(\.\d+)?', t):
        sys.exit(f'Times look like 00:03:10 or 190, not "{t}".')
    total = 0.0
    for part in t.split(':'):
        total = total * 60 + float(part)
    return total


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', path],
                         capture_output=True, text=True)
    try:
        return float(out.stdout.strip())
    except ValueError:
        sys.exit(f'Could not read "{path}". Is it a video file?\n{out.stderr}')


def main():
    ap = argparse.ArgumentParser(description='Make a branded Kingdom School replay from a Zoom recording.')
    ap.add_argument('--week', type=int, required=True, help='session number, 1-15')
    ap.add_argument('--input', required=True, help='the Zoom recording (.mp4)')
    ap.add_argument('--start', help='where the replay begins in the recording, e.g. 00:03:10 (default: the beginning)')
    ap.add_argument('--end', help='where it ends, e.g. 01:34:00 (default: the end)')
    ap.add_argument('--name-at', default='5', help='when to show the speaker\'s name, counted from --start (default: 5 seconds)')
    ap.add_argument('--output', help='output file (default: next to the input)')
    ap.add_argument('--small', action='store_true', help='make a 720p file instead of 1080p (smaller and quicker)')
    a = ap.parse_args()

    if not shutil.which('ffmpeg') or not shutil.which('ffprobe'):
        sys.exit('ffmpeg is not installed. Mac: brew install ffmpeg   Windows: winget install ffmpeg')
    sessions = {s['week']: s for s in json.load(open(os.path.join(HERE, 'sessions.json'), encoding='utf-8'))['sessions']}
    s = sessions.get(a.week) or sys.exit('--week must be between 1 and 15.')
    n = f'{a.week:02d}'
    title, end, bug, name = (os.path.join(GFX, f) for f in (f'week{n}-title.png', f'week{n}-end.png', 'bug.png', f'week{n}-name.png'))
    for f in (title, end, bug):
        if not os.path.exists(f):
            sys.exit(f'Missing graphic {f}. Run: node scripts/replay/render-graphics.cjs')
    has_name = bool(s.get('speaker')) and os.path.exists(name)

    total = duration(a.input)
    start = seconds(a.start) or 0.0
    stop = seconds(a.end) or total
    if not 0 <= start < stop <= total + 1:
        sys.exit(f'--start/--end must fall inside the recording (it is {total / 60:.1f} minutes long).')
    length = stop - start
    name_at = min(seconds(a.name_at), max(length - NAME_SECS, 0))

    W, H = (1280, 720) if a.small else (1920, 1080)
    out = a.output or os.path.join(os.path.dirname(os.path.abspath(a.input)),
                                   f"Kingdom School Session {n}{' - ' + s['speaker'] if s.get('speaker') else ''}.mp4")

    fit = f'scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:color={BG},setsar=1,fps=30'
    card = f'scale={W}:{H},setsar=1,fps=30,format=yuv420p'
    overlay_scale = f'scale={W}:{H}'
    parts = [
        f'[0:v]{card},fade=in:st=0:d={FADE},fade=out:st={TITLE_SECS - FADE}:d={FADE}[tv]',
        f'[1:v]{fit}[rec]',
        f'[2:v]{overlay_scale},format=rgba,colorchannelmixer=aa=0.9[bug]',
        '[rec][bug]overlay=0:0[r1]',
    ]
    last = 'r1'
    if has_name:
        parts += [f'[4:v]{overlay_scale},format=rgba,fade=in:st={name_at}:d={FADE}:alpha=1,'
                  f'fade=out:st={name_at + NAME_SECS - FADE}:d={FADE}:alpha=1[name]',
                  f'[r1][name]overlay=0:0:enable=\'between(t,{name_at},{name_at + NAME_SECS})\'[r2]']
        last = 'r2'
    parts += [
        f'[{last}]format=yuv420p,fade=in:st=0:d={FADE},fade=out:st={length - FADE:.3f}:d={FADE}[mv]',
        f'[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,'
        f'afade=in:st=0:d={FADE},afade=out:st={length - FADE:.3f}:d={FADE}[ma]',
        f'[3:v]{card},fade=in:st=0:d={FADE},fade=out:st={END_SECS - FADE}:d={FADE}[ev]',
        f'anullsrc=r=48000:cl=stereo,atrim=0:{TITLE_SECS}[ta]',
        f'anullsrc=r=48000:cl=stereo,atrim=0:{END_SECS}[ea]',
        '[tv][ta][mv][ma][ev][ea]concat=n=3:v=1:a=1[v][a]',
    ]

    cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-stats', '-y',
           '-loop', '1', '-t', str(TITLE_SECS), '-i', title,
           '-ss', f'{start:.3f}', '-t', f'{length:.3f}', '-i', a.input,
           '-loop', '1', '-t', f'{length:.3f}', '-i', bug,
           '-loop', '1', '-t', str(END_SECS), '-i', end]
    if has_name:
        cmd += ['-loop', '1', '-t', f'{length:.3f}', '-i', name]
    cmd += ['-filter_complex', ';'.join(parts), '-map', '[v]', '-map', '[a]',
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]

    print(f'Session {n}: {s.get("speaker") or "speaker TBC"} · {length / 60:.1f} min of recording -> {out}')
    print('This takes a while for a full session (roughly a quarter to a half of the recording\'s length).')
    if subprocess.run(cmd).returncode != 0:
        sys.exit('ffmpeg stopped with an error (see above).')
    print(f'\nDone: {out}')


if __name__ == '__main__':
    main()
