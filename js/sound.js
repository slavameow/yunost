// 8-битные звуки на WebAudio, без файлов. Контекст создаётся только после первого касания.
export function createSound({ muted = false, onMute } = {}) {
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  let ac = null;
  let master = null;
  let isMuted = !!muted;

  function unlock() {
    if (!Ctx) return;
    try {
      if (!ac) {
        ac = new Ctx();
        master = ac.createGain();
        master.gain.value = 0.8;
        master.connect(ac.destination);
      }
      if (ac.state === 'suspended') ac.resume().catch(() => {});
    } catch {
      ac = null;
    }
  }

  // Звук ставится в очередь даже если контекст ещё просыпается: заиграет, как только проснётся.
  const live = () => (!isMuted && ac && ac.state !== 'closed' ? ac : null);

  function tone(a, { type = 'square', f, f2, t0 = 0, dur, vol = 0.06, attack = 0.005, release = dur }) {
    const t = a.currentTime + t0;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + Math.min(dur, 0.08));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol, t + Math.max(attack, dur - release));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  function noise(a, { t0 = 0, dur, vol, freq }) {
    const len = Math.max(1, Math.floor(a.sampleRate * dur));
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource();
    const bp = a.createBiquadFilter();
    const g = a.createGain();
    src.buffer = buf;
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    g.gain.value = vol;
    src.connect(bp).connect(g).connect(master);
    src.start(a.currentTime + t0);
  }

  return {
    unlock,
    blip() {
      const a = live();
      if (a) tone(a, { f: 880, f2: 1320, dur: 0.07, vol: 0.04 });
    },
    punch() {
      const a = live();
      if (!a) return;
      noise(a, { dur: 0.07, vol: 0.5, freq: 2600 });
      tone(a, { f: 240, f2: 80, dur: 0.1, vol: 0.09 });
      noise(a, { t0: 0.09, dur: 0.04, vol: 0.25, freq: 4200 });
    },
    whistle() {
      const a = live();
      if (!a) return;
      for (const [t0, dur] of [[0, 0.3], [0.4, 0.8]]) {
        for (const f of [523.25, 659.25, 783.99]) {
          tone(a, { type: 'triangle', f: f * 0.96, f2: f, t0, dur, vol: 0.05, attack: 0.03, release: 0.14 });
        }
      }
    },
    get muted() {
      return isMuted;
    },
    setMuted(m) {
      isMuted = !!m;
      if (onMute) onMute(isMuted);
    },
  };
}
