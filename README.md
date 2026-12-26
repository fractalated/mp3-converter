# MP3 converter

A web page that converts M4A, voice memos, WAV, FLAC, OGG, WMA, AIFF and the sound from MP4, MOV, MKV, AVI and WebM video to MP3. Files are converted on the device and never uploaded. Cover art embedded in the original is kept.

## Run it

There is no build step. The page must be served over HTTP, because opening `index.html` directly from disk won't load the engine:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html`: the page, its styles and the file list
- `worker.js`: converts one file at a time in the background
- `ffmpeg-core.js`, `ffmpeg-core.wasm`: the conversion engine, copied unmodified from the `@ffmpeg/core` 0.12.10 npm package

## Hosting

Any static host that accepts a 32 MB file works, including GitHub Pages. Cloudflare Pages and Workers static assets limit each file to 25 MiB, so there `ffmpeg-core.wasm` has to be split or served from R2.

## Engine licence

`@ffmpeg/core` is licensed GPL-2.0-or-later. Its source is at https://github.com/ffmpegwasm/ffmpeg.wasm.
