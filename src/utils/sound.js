// ==============================================================================
// NAVIKA AUDIO SYNTHESIZER (Web Audio API)
// Efek suara taktil POS & Navigasi tanpa perlu file eksternal (Ringan, Cepat, Zero Dependency)
// ==============================================================================

class SoundEngine {
  constructor() {
    this.ctx = null
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
  }

  // Suara Beep saat Menambahkan Produk ke Keranjang POS
  playBeep() {
    try {
      this.init()
      if (!this.ctx) return
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(880, this.ctx.currentTime) // A5 note
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08)
      osc.connect(gain)
      gain.connect(this.ctx.destination)
      osc.start()
      osc.stop(this.ctx.currentTime + 0.08)
    } catch (e) {}
  }

  // Suara Kasir Register "Cha-Ching" saat Checkout Selesai!
  playCashChime() {
    try {
      this.init()
      if (!this.ctx) return
      const now = this.ctx.currentTime
      // Nada 1
      const osc1 = this.ctx.createOscillator()
      const gain1 = this.ctx.createGain()
      osc1.type = 'triangle'
      osc1.frequency.setValueAtTime(587.33, now) // D5
      gain1.gain.setValueAtTime(0.12, now)
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25)
      osc1.connect(gain1)
      gain1.connect(this.ctx.destination)
      osc1.start(now)
      osc1.stop(now + 0.25)

      // Nada 2 (Harmoni Tingkat Tinggi)
      const osc2 = this.ctx.createOscillator()
      const gain2 = this.ctx.createGain()
      osc2.type = 'sine'
      osc2.frequency.setValueAtTime(1174.66, now + 0.08) // D6
      gain2.gain.setValueAtTime(0.14, now + 0.08)
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45)
      osc2.connect(gain2)
      gain2.connect(this.ctx.destination)
      osc2.start(now + 0.08)
      osc2.stop(now + 0.45)
    } catch (e) {}
  }

  // Suara Melodi Splash Screen Halaman Depan (Startup Tone / Mesin Kendaraan Navika)
  playSplashSound() {
    try {
      this.init()
      if (!this.ctx) return
      const now = this.ctx.currentTime

      // Nada Naik Navigasi: C4 -> E4 -> G4 -> C5
      const notes = [261.63, 329.63, 392.00, 523.25]
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        const startTime = now + idx * 0.12
        const dur = 0.28

        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, startTime)
        gain.gain.setValueAtTime(0.09, startTime)
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur)

        osc.connect(gain)
        gain.connect(this.ctx.destination)
        osc.start(startTime)
        osc.stop(startTime + dur)
      })
    } catch (e) {}
  }

  // Suara Berhasil Login Akun (Chord Sukses Elegan: G4 -> C5 -> E5)
  playLoginSuccess() {
    try {
      this.init()
      if (!this.ctx) return
      const now = this.ctx.currentTime

      const chords = [392.00, 523.25, 659.25, 783.99] // G4, C5, E5, G5
      chords.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        const startTime = now + idx * 0.07
        const dur = 0.35

        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, startTime)
        gain.gain.setValueAtTime(0.1, startTime)
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur)

        osc.connect(gain)
        gain.connect(this.ctx.destination)
        osc.start(startTime)
        osc.stop(startTime + dur)
      })
    } catch (e) {}
  }

  // Suara Sukses Pembayaran Versi "Tinggg" Kristal Bersih & Elegan (Non-Intrusive)
  playSuccessTing() {
    try {
      this.init()
      if (!this.ctx) return
      const now = this.ctx.currentTime

      // Nada Utama Lonceng Kristal Tinggi (A6 ~1760 Hz) dengan Decay Lembut
      const osc1 = this.ctx.createOscillator()
      const gain1 = this.ctx.createGain()
      osc1.type = 'sine'
      osc1.frequency.setValueAtTime(1760, now)
      gain1.gain.setValueAtTime(0.14, now)
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.8)
      osc1.connect(gain1)
      gain1.connect(this.ctx.destination)
      osc1.start(now)
      osc1.stop(now + 0.8)

      // Harmoni Shimmer Tambahan (E7 ~2637 Hz)
      const osc2 = this.ctx.createOscillator()
      const gain2 = this.ctx.createGain()
      osc2.type = 'triangle'
      osc2.frequency.setValueAtTime(2637, now)
      gain2.gain.setValueAtTime(0.07, now)
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.5)
      osc2.connect(gain2)
      gain2.connect(this.ctx.destination)
      osc2.start(now)
      osc2.stop(now + 0.5)
    } catch (e) {}
  }

  // Suara Klik Navigasi Menu Halus (Subtle UI Pop)
  playNavClick() {
    try {
      this.init()
      if (!this.ctx) return
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(520, now)
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.04)
      gain.gain.setValueAtTime(0.04, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04)
      osc.connect(gain)
      gain.connect(this.ctx.destination)
      osc.start(now)
      osc.stop(now + 0.04)
    } catch (e) {}
  }

  // Suara Peringatan / Stok Habis
  playWarning() {
    try {
      this.init()
      if (!this.ctx) return
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(220, this.ctx.currentTime)
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15)
      osc.connect(gain)
      gain.connect(this.ctx.destination)
      osc.start()
      osc.stop(this.ctx.currentTime + 0.15)
    } catch (e) {}
  }
}

export const sound = new SoundEngine()
