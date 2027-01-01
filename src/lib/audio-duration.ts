// Reads the length of a recording from its container, so the server can refuse long audio
// whatever its file size. Handles the two formats the recorder sends: WebM (Chrome, Edge,
// Safari) and Ogg (Firefox), both carrying Opus. Returns undefined when it cannot tell.

// WebM: the time of the last audio block (cluster time + block offset), in seconds.
function webmSeconds(b: Uint8Array): number | undefined {
  const vint = (p: number, keepMarker: boolean): [number, number] | undefined => {
    const first = b[p];
    if (first === undefined || first === 0) return undefined;
    const len = Math.clz32(first) - 23; // 1..8 bytes
    if (p + len > b.length) return undefined;
    let v = keepMarker ? first : first & (0xff >> len);
    let allOnes = v === (0xff >> len);
    for (let i = 1; i < len; i++) {v = v * 256 + b[p + i]!; allOnes &&= b[p + i] === 0xff;}
    return [keepMarker ? v : allOnes ? -1 : v, len]; // -1: unknown size
  };
  const uint = (p: number, n: number) => {let v = 0; for (let i = 0; i < n; i++) v = v * 256 + b[p + i]!; return v;};
  // Containers are walked into; every other element is skipped by its size.
  const containers = new Set([0x18538067, 0x1549a966, 0x1f43b675, 0xa0]); // Segment, Info, Cluster, BlockGroup
  let p = 0, scale = 1_000_000, cluster = 0, last = -1;
  while (p < b.length) {
    const id = vint(p, true); if (!id) return undefined;
    const size = vint(p + id[1], false); if (!size) return undefined;
    const body = p + id[1] + size[1];
    if (containers.has(id[0])) {p = body; continue;}
    if (size[0] < 0) return undefined;
    if (id[0] === 0x2ad7b1) scale = uint(body, size[0]); // TimecodeScale, ns per tick
    else if (id[0] === 0xe7) cluster = uint(body, size[0]); // Cluster Timecode
    else if (id[0] === 0xa3 || id[0] === 0xa1) { // SimpleBlock / Block: track, int16 offset
      const track = vint(body, false); if (!track) return undefined;
      const hi = b[body + track[1]], lo = b[body + track[1] + 1];
      if (hi === undefined || lo === undefined) return undefined;
      last = Math.max(last, cluster + ((hi << 24 >> 16) | lo));
    }
    p = body + size[0];
  }
  return last < 0 ? undefined : last * scale / 1e9;
}

// Ogg Opus: the last page's granule position counts 48 kHz samples.
function oggSeconds(b: Uint8Array): number | undefined {
  for (let p = b.length - 27; p >= 0; p--) {
    if (b[p] === 0x4f && b[p + 1] === 0x67 && b[p + 2] === 0x67 && b[p + 3] === 0x53) {
      let g = 0; for (let i = 7; i >= 0; i--) g = g * 256 + b[p + 6 + i]!;
      return g / 48000;
    }
  }
  return undefined;
}

// Ogg Opus: Google reads no sample rate from an Ogg file (it reports 0), so the server sends one.
// The OpusHead header holds the recorder's input rate; Opus decodes at any supported rate, so an
// unsupported input rate (for example 44100) falls back to Opus's native 48 kHz. Undefined: not Ogg Opus.
const googleOpusRates = [8000, 12000, 16000, 24000, 48000];
export function oggOpusRate(b: Uint8Array): number | undefined {
  if (String.fromCharCode(...b.subarray(0, 4)) !== 'OggS') return undefined; // WebM also embeds an OpusHead
  for (let p = 0; p + 16 <= Math.min(b.length, 4096); p++) {
    if (String.fromCharCode(...b.subarray(p, p + 8)) !== 'OpusHead') continue;
    const rate = (b[p + 12]! | b[p + 13]! << 8 | b[p + 14]! << 16 | b[p + 15]! << 24) >>> 0;
    return googleOpusRates.includes(rate) ? rate : 48000;
  }
  return undefined;
}

export function audioSeconds(bytes: Uint8Array): number | undefined {
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return webmSeconds(bytes);
  if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) return oggSeconds(bytes);
  return undefined;
}
