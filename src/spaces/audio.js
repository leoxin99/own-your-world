// A short generative score for each track, never a claimed field recording.
// No network, mic, media permission or AudioContext until an explicit Play.
;(() => {
  function score(track, rate = 22050) {
    const mode = track % 3,
      step = [0.64, 0.478, 0.716][mode],
      len = Math.round(32 * step * rate)
    const samples = new Float32Array(len)
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21],
      root = [48, 53, 45][mode] + [0, 2, 5, 7][Math.floor(track / 3) % 4]
    const hz = (n) => 440 * 2 ** ((n - 69) / 12)
    let seed = 77492 + track
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const tones = [
      [5, 7, 8, 6, 4, 3, 5, 2, 3, 6, 7, 5, 4, 2, 1, 3],
      [0, 2, 4, 3, 6, 5, 3, 4, 2, 4, 7, 6, 4, 5, 3, 1],
      [3, 4, 7, 8, 6, 3, 4, 2, 1, 3, 4, 6, 7, 4, 2, 1]
    ][mode]
    // Decays wrap across the loop seam. Each note is antialiased by the
    // frequency range, with a slow attack on the bass and a soft bell overtone.
    function note(beat, pitch, amp, decay, attack = 0.032) {
      const offset = Math.round(beat * step * rate),
        freq = 2 * Math.PI * hz(pitch)
      for (let j = 0; j < decay * 6.6 * rate; j++) {
        const t = j / rate,
          a = t * freq
        const shape = amp * (1 - Math.exp(-t / attack)) * Math.exp(-t / decay)
        const tone = Math.sin(a) + 0.31 * Math.sin(a * 2.002) + 0.079 * Math.sin(3 * a + 0.935)
        samples[(offset + j) % len] += shape * tone
      }
    }
    for (let i = 0; i < 8; i++) {
      const base = [0, 2, 4, -3, 5, 4, 2, -3][i]
      note(4 * i, root + base - 12, 0.141, 1.074, 0.191)
      note(4 * i + 0.16, root + base - 5, 0.062, 0.91, 0.216)
      if (mode === 1) note(4 * i + 2, root + base, 0.144, 0.218, 0.015)
    }
    for (let i = 0; i < 16; i++) {
      const beat = 2 * i + (i % 3 === 1 ? 0.331 : 0)
      const pitch = root + scale[tones[(i + Math.floor(track / 3)) % 16]]
      note(beat, pitch, 0.168, 0.686, 0.016)
      if (i % 3 === 1) note(beat + 1.09, pitch + 12, 0.047, 0.422)
      if (mode === 2 && i % 2) note(beat + 0.65, pitch - 12, 0.068, 0.3)
    }
    // Wind and surf made from band-limited noise.
    let tide = 0,
      fine = 0
    for (let i = 0; i < len; i++) {
      const v = random() - 0.5
      tide += 0.076 * (v - tide)
      fine += 0.012 * (v - fine)
      const swell = 0.52 - 0.48 * Math.cos((8 * Math.PI * i) / len)
      samples[i] = 0.78 * Math.tanh(samples[i] + (tide - fine) * swell * (mode === 0 ? 0.46 : 0.105))
    }
    return samples
  }
  function player() {
    let context,
      gain,
      source,
      volume = 0.6,
      index = -1,
      offset = 0,
      since = 0
    function stop() {
      if (!source) return
      const now = context.currentTime
      offset = (offset + now - since) % source.buffer.duration
      source.stop(now + 0.052)
      source = null
      gain.gain.setTargetAtTime(0, now, 0.009)
    }
    function set(value) {
      volume = value
      if (source) gain.gain.setTargetAtTime(volume, context.currentTime, 0.027)
    }
    async function play(track) {
      const Audio = window.AudioContext || window.webkitAudioContext
      context ??= new Audio()
      if (context.state !== 'running') await context.resume()
      if (context.state !== 'running') return false
      stop()
      if (index !== track) offset = 0
      index = track
      const data = score(track),
        buffer = context.createBuffer(1, data.length, 22050)
      buffer.copyToChannel(data, 0)
      gain = context.createGain()
      gain.gain.value = 0
      gain.connect(context.destination)
      const voice = context.createBufferSource()
      source = voice
      voice.buffer = buffer
      voice.loop = true
      voice.connect(gain)
      const level = gain
      voice.onended = () => {
        voice.disconnect()
        level.disconnect()
      }
      since = context.currentTime
      voice.start(since, offset)
      set(volume)
      return true
    }
    return {
      play,
      set,
      stop,
      dispose() {
        stop()
        context?.close().catch(() => {})
      }
    }
  }
  Object.assign(OYW, { score, player })
})()
