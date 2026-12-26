// Converts one file, then the page throws this worker away so its memory is freed.
importScripts('ffmpeg-core.js');
onmessage = async ({ data: { module, file, ext, args, cover } }) => {
  const log = [];
  let duration = 0, hasCover = false;
  try {
    const core = await createFFmpegCore({
      mainScriptUrlOrBlob: '#' + btoa(JSON.stringify({ wasmURL: '', workerURL: '' })),
      instantiateWasm(imports, done) {
        WebAssembly.instantiate(module, imports).then(done, e => postMessage({ error: String(e) }));
        return {};
      },
    });
    core.setLogger(({ message }) => {
      log.push(message);
      if (log.length > 60) log.shift();
      if (/attached pic/i.test(message)) hasCover = true;
      const d = !duration && /Duration: (\d+):(\d+):([\d.]+)/.exec(message);
      if (d) postMessage({ duration: duration = d[1] * 3600 + d[2] * 60 + +d[3] });
    });
    core.setProgress(({ time }) => {
      if (duration && time > 0) postMessage({ progress: Math.min(1, time / 1e6 / duration) });
    });
    // WORKERFS reads from the file as needed, so a long video is never copied into memory.
    core.FS.mkdir('/in');
    const name = 'input' + ext;
    core.FS.mount(core.FS.filesystems.WORKERFS, { blobs: [{ name, data: file }] }, '/in');
    let code = core.exec('-y', '-i', '/in/' + name, ...args, ...cover, '/out.mp3');
    if (code !== 0 && hasCover) { // a picture MP3 can't hold shouldn't cost the audio
      core.reset();
      code = core.exec('-y', '-i', '/in/' + name, ...args, '-vn', '/out.mp3');
    }
    if (code !== 0) throw new Error('ffmpeg exit ' + code);
    const out = core.FS.readFile('/out.mp3');
    if (!out.length) throw new Error('empty output');
    postMessage({ blob: new Blob([out], { type: 'audio/mpeg' }) });
  } catch (e) {
    postMessage({ error: String(e && e.message || e), log: log.join('\n') });
  }
};
