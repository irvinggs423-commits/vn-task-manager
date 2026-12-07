// =============================================================
// SONIDO
// Efectos generados con Web Audio (no necesitan archivos de audio).
// El navegador solo permite sonido después de que el usuario toca
// la pantalla, por eso existe Sound.unlock().
// =============================================================

const Sound = {
    context: new (window.AudioContext || window.webkitAudioContext)(),
    volume: 1, // volumen general de 0 a 1 (lo cambia el menú de ajustes)

    unlock() {
        if (this.context.state === 'suspended') this.context.resume();
    },

    isReady() {
        return this.context.state !== 'suspended';
    },

    /** Reproduce un tono simple. */
    tone({ type = 'sine', frequency, endFrequency, volume, duration, delay = 0 }) {
        if (!this.isReady() || this.volume === 0) return;

        const start = this.context.currentTime + delay;
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, start);
        if (endFrequency) {
            oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
        }
        gain.gain.setValueAtTime(volume * this.volume, start);

        oscillator.connect(gain);
        gain.connect(this.context.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
    },

    /** Sonido de cada letra del diálogo. */
    blip() {
        this.tone({ type: 'square', frequency: 600 + Math.random() * 50, volume: 0.02, duration: 0.03 });
    },

    /** Sonido al elegir una opción o un botón importante. */
    select() {
        this.tone({ frequency: 800, endFrequency: 1200, volume: 0.1, duration: 0.1 });
    },

    /** Sonido alegre al completar una tarea. */
    success() {
        this.tone({ frequency: 660, volume: 0.08, duration: 0.08 });
        this.tone({ frequency: 990, volume: 0.08, duration: 0.12, delay: 0.08 });
    },

    /** Alarma cuando termina un bloque del Pomodoro (tres "ding"). */
    alarm() {
        [0, 0.35, 0.7].forEach(delay => {
            this.tone({ frequency: 880, volume: 0.12, duration: 0.25, delay });
        });
    },
};
