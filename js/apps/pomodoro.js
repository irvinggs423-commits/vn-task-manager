// =============================================================
// POMODORO
// Bloques de concentración y descanso:
//   25 min trabajo → 5 min descanso (× 4) → 15 min descanso largo
//
// El temporizador sigue corriendo aunque salgas de esta pantalla:
// el tiempo restante aparece en el botón del menú y en la pestaña,
// y el personaje te avisa cuando termina cada bloque.
// =============================================================

const PomodoroApp = {
    title: 'Pomodoro',
    greeting: 'Trabajemos 25 minutos sin distracciones y luego descansas. ¡Yo llevo el tiempo!',

    modes: {
        work:       { label: 'Concentración',  minutes: 25 },
        shortBreak: { label: 'Descanso corto', minutes: 5 },
        longBreak:  { label: 'Descanso largo', minutes: 15 },
    },
    sessionsPerCycle: 4, // pomodoros antes del descanso largo

    mode: 'work',
    remainingMs: 25 * 60 * 1000,
    endTime: null,       // momento exacto en que termina el bloque (null = en pausa)
    intervalId: null,
    sessionsInCycle: 0,  // pomodoros completados en el ciclo actual
    container: null,
    baseTitle: document.title,

    // ---------- Ciclo de vida ----------

    mount(container) {
        this.container = container;
        this.render();
    },

    unmount() {
        // No se detiene el temporizador: solo deja de dibujarse en el panel
        this.container = null;
    },

    // ---------- Control del temporizador ----------

    isRunning() {
        return this.endTime !== null;
    },

    durationOf(mode) {
        return this.modes[mode].minutes * 60 * 1000;
    },

    start() {
        if (this.isRunning()) return;
        Sound.select();
        // Se guarda la hora de fin (no un contador) para que el tiempo sea exacto
        // aunque el navegador ralentice la pestaña en segundo plano.
        this.endTime = Date.now() + this.remainingMs;
        this.intervalId = setInterval(() => this.tick(), 250);
        this.render();
    },

    pause() {
        if (!this.isRunning()) return;
        this.remainingMs = Math.max(0, this.endTime - Date.now());
        this.stopTimer();
        this.render();
    },

    reset() {
        this.stopTimer();
        this.remainingMs = this.durationOf(this.mode);
        this.render();
    },

    /** Pasa al siguiente bloque sin contar el actual como completado. */
    skip() {
        this.stopTimer();
        this.goToNextMode();
    },

    stopTimer() {
        clearInterval(this.intervalId);
        this.intervalId = null;
        this.endTime = null;
    },

    tick() {
        this.remainingMs = Math.max(0, this.endTime - Date.now());
        if (this.remainingMs === 0) {
            this.finishBlock();
        } else {
            this.updateDisplay();
        }
    },

    finishBlock() {
        const finishedMode = this.mode;
        this.stopTimer();
        Sound.alarm();

        if (finishedMode === 'work') {
            this.sessionsInCycle++;
            this.addToTodayCount();
        }

        this.goToNextMode();
        Dialogue.say(Companion.pomodoroFinished(finishedMode, this.mode, this.modes[this.mode].minutes));
    },

    goToNextMode() {
        if (this.mode === 'work') {
            this.mode = this.sessionsInCycle >= this.sessionsPerCycle ? 'longBreak' : 'shortBreak';
        } else {
            if (this.mode === 'longBreak') this.sessionsInCycle = 0; // empieza un ciclo nuevo
            this.mode = 'work';
        }
        this.remainingMs = this.durationOf(this.mode);
        this.render();
    },

    // ---------- Contador diario (vive en el historial de actividad) ----------

    todayCount() {
        return ActivityLog.get(toDateKey(new Date())).pomodoros;
    },

    addToTodayCount() {
        ActivityLog.add(toDateKey(new Date()), 'pomodoros', 1);
    },

    // ---------- Vistas ----------

    /** Actualiza solo lo que cambia cada segundo (sin redibujar todo). */
    updateDisplay() {
        const time = formatTimer(this.remainingMs);
        const label = this.modes[this.mode].label;

        // Pestaña del navegador y botón del menú principal
        document.title = this.isRunning() ? `${time} · ${label}` : this.baseTitle;
        const menuBadge = document.getElementById('pomodoro-badge');
        if (menuBadge) menuBadge.textContent = this.isRunning() ? time : '';

        if (!this.container) return;
        const progress = 1 - this.remainingMs / this.durationOf(this.mode);
        this.container.querySelector('.pomodoro__time').textContent = time;
        this.container.querySelector('.pomodoro__ring').style.setProperty('--progress', progress);
    },

    render() {
        if (this.container) {
            const isWork = this.mode === 'work';

            this.container.replaceChildren(
                h('div', { className: isWork ? 'pomodoro' : 'pomodoro pomodoro--break' },
                    h('span', { className: 'pomodoro__mode' }, this.modes[this.mode].label),
                    h('div', { className: 'pomodoro__ring' },
                        h('span', { className: 'pomodoro__time' })
                    ),
                    this.renderCycleDots(),
                    this.renderControls(),
                    h('p', { className: 'pomodoro__stats' }, `Pomodoros completados hoy: ${this.todayCount()}`)
                )
            );
        }
        this.updateDisplay();
    },

    /** Puntitos que muestran cuántos pomodoros faltan para el descanso largo. */
    renderCycleDots() {
        const dots = [];
        for (let i = 0; i < this.sessionsPerCycle; i++) {
            const isDone = i < this.sessionsInCycle;
            dots.push(h('span', { className: isDone ? 'pomodoro__dot pomodoro__dot--done' : 'pomodoro__dot' }));
        }
        return h('div', { className: 'pomodoro__dots', 'aria-label': `${this.sessionsInCycle} de ${this.sessionsPerCycle} pomodoros del ciclo` }, dots);
    },

    renderControls() {
        return h('div', { className: 'pomodoro__controls' },
            h('button', { className: 'app-button', onClick: () => this.reset() }, 'Reiniciar'),
            h('button', {
                className: 'app-button app-button--primary pomodoro__main-button',
                onClick: () => (this.isRunning() ? this.pause() : this.start()),
            }, this.isRunning() ? 'Pausar' : 'Iniciar'),
            h('button', { className: 'app-button', onClick: () => this.skip() }, 'Saltar')
        );
    },
};
