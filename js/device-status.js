// =============================================================
// ESTADO DEL DISPOSITIVO: HORA Y BATERÍA
// Como la app instalada se abre en pantalla completa (sin la barra
// de estado del teléfono), el encabezado muestra la hora y la batería.
//
// La batería usa la Battery Status API (navigator.getBattery), que
// existe en Chrome/Edge/Samsung Internet. En iPhone y Firefox no está:
// ahí solo se muestra la hora.
//
// Eileen avisa cuando la batería baja de 20%, 10% y 5% (una vez por
// cada nivel) y agradece cuando se conecta el cargador.
// =============================================================

const DeviceStatus = {
    lowThresholds: [20, 10, 5], // porcentajes en los que Eileen avisa

    battery: null,     // objeto BatteryManager (null si el navegador no lo permite)
    warnedAt: null,    // último umbral avisado (para no repetir el aviso)
    canSpeak: false,   // false hasta que el usuario toca la pantalla de inicio
    timeElement: null,
    batteryElement: null,

    init(timeElement, batteryElement) {
        this.timeElement = timeElement;
        this.batteryElement = batteryElement;

        this.updateClock();
        this.scheduleNextMinute();
        this.initBattery();
    },

    // ---------- Reloj ----------

    /** Formato 24 h sin cero inicial en la hora, como en la barra del teléfono: "0:15", "13:40". */
    updateClock() {
        const now = new Date();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        this.timeElement.textContent = `${now.getHours()}:${minutes}`;
    },

    /** Actualiza justo al cambiar el minuto (en vez de revisar cada segundo). */
    scheduleNextMinute() {
        const msToNextMinute = 60000 - (Date.now() % 60000);
        setTimeout(() => {
            this.updateClock();
            this.scheduleNextMinute();
        }, msToNextMinute + 50);
    },

    // ---------- Batería ----------

    async initBattery() {
        if (!('getBattery' in navigator)) return; // iPhone, Firefox...

        try {
            this.battery = await navigator.getBattery();
        } catch (error) {
            console.warn('No se pudo leer la batería:', error);
            return;
        }

        this.battery.addEventListener('levelchange', () => this.onLevelChange());
        this.battery.addEventListener('chargingchange', () => this.onChargingChange());
        this.renderBattery();
        this.checkLowBattery();
    },

    percent() {
        return Math.round(this.battery.level * 100);
    },

    isCharging() {
        return Boolean(this.battery && this.battery.charging);
    },

    /** Umbral de batería baja alcanzado ahora mismo (20, 10 o 5), o null si no aplica. */
    currentThreshold() {
        if (!this.battery || this.isCharging()) return null;
        const reached = this.lowThresholds.filter(threshold => this.percent() <= threshold);
        return reached.length > 0 ? Math.min(...reached) : null;
    },

    isLow() {
        return this.currentThreshold() !== null;
    },

    renderBattery() {
        const icon = this.isCharging() ? '⚡' : '🔋';
        this.batteryElement.textContent = `${icon} ${this.percent()}%`;
        this.batteryElement.classList.toggle('status-battery--low', this.isLow());
        this.batteryElement.hidden = false;
    },

    onLevelChange() {
        this.renderBattery();
        this.checkLowBattery();
    },

    onChargingChange() {
        this.renderBattery();

        if (this.isCharging()) {
            // Solo agradece si antes había avisado de batería baja
            if (this.warnedAt !== null && this.canSpeak) Dialogue.say(Companion.batteryCharging());
            this.warnedAt = null;
        } else {
            this.checkLowBattery();
        }
    },

    /**
     * Avisa una vez por cada umbral nuevo (20% → 10% → 5%).
     * Antes de que el usuario toque la pantalla de inicio no habla: el aviso
     * va incluido en el saludo inicial (ver Companion.welcome).
     */
    checkLowBattery() {
        const threshold = this.currentThreshold();
        if (threshold === null) return;
        if (this.warnedAt !== null && threshold >= this.warnedAt) return; // ya avisó este nivel

        this.warnedAt = threshold;
        if (this.canSpeak) Dialogue.say(Companion.batteryLow(this.percent()));
    },
};
