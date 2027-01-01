// On-device voice detection: reads the microphone's loudness only. Nothing is recorded, stored or sent.
export function watchVoice(ctx: AudioContext, stream: MediaStream, onVoice: () => void): () => void {
  let stopped = false;
  try {
    void ctx.resume?.();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);
    let noise = 0.01, last = 0;
    const tick = () => {
      if (stopped || ctx.state === 'closed') return;
      analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {const v = (buf[i]! - 128) / 128; sum += v * v;}
      const rms = Math.sqrt(sum / buf.length);
      noise = noise * 0.997 + rms * 0.003; // slow noise floor
      const now = performance.now();
      if (rms > Math.max(0.02, noise * 1.9) && now - last > 190) {last = now; onVoice();}
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  } catch {/* voice detection is optional */}
  return () => {stopped = true;};
}

// Create the audio context inside the tap (mobile starts a later one suspended), then ask for the mic.
export function startVoiceWatch(onVoice: () => void): {ready: Promise<boolean>; stop: () => void} {
  let ctx: AudioContext | undefined, stream: MediaStream | undefined, unwatch = () => {}, stopped = false;
  const stop = () => {stopped = true; unwatch(); stream?.getTracks().forEach(t => t.stop()); const c = ctx; ctx = undefined; try {void c?.close()?.catch(() => {});} catch {/* ignore */}};
  try {
    const AC = window.AudioContext ?? (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (AC) {ctx = new AC(); void ctx.resume?.();}
  } catch {/* no audio context */}
  if (!ctx || !navigator.mediaDevices?.getUserMedia) {stop(); return {ready: Promise.resolve(false), stop};}
  const ready = navigator.mediaDevices.getUserMedia({audio: true}).then(s => {
    stream = s;
    if (stopped || !ctx) {stop(); return false;}
    unwatch = watchVoice(ctx, s, onVoice);
    return true;
  }, () => {stop(); return false;});
  return {ready, stop};
}
