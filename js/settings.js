// =============================================================
// AJUSTES
// Guarda las preferencias del usuario y las aplica a la página:
// caja de diálogo, fondo, volumen y velocidad del texto.
//
// Para agregar una caja de diálogo o un fondo nuevo, basta con
// añadirlo a la lista correspondiente: el menú de ajustes lo
// mostrará automáticamente.
// =============================================================

const Settings = {
    storageKey: 'vn-task-manager.settings',

    // Cada caja usa una textura que se repite (generada con tools/make-dialogue-textures.ps1
    // a partir de los diseños de ppppantsu) y un color sólido de fondo con su tono promedio.
    dialogueBoxes: {
        motherNature: { label: 'Naturaleza',   texture: 'assets/dialogue-textures/motherNature.png', color: '#a5dc8c' },
        blooming:     { label: 'Floreciente',  texture: 'assets/dialogue-textures/blooming.png',     color: '#ffc1d2' },
        victorian:    { label: 'Victoriano',   texture: 'assets/dialogue-textures/victorian.png',    color: '#c2a9b0' },
        summerFall:   { label: 'Verano-Otoño', texture: 'assets/dialogue-textures/summerFall.png',   color: '#ffe1c1' },
        winter:       { label: 'Invierno',     texture: 'assets/dialogue-textures/winter.png',       color: '#b7e0fa' },
    },

    backgrounds: {
        auto:      { label: 'Según la hora',      image: null }, // se resuelve en resolveBackground()
        bedroom:   { label: 'Habitación',         image: 'assets/Background/FREE_BG_2.jpg' },
        classroom: { label: 'Salón al atardecer', image: 'assets/Background/Classroom_05_evening.jpg' },
    },
    dayStartHour: 7,    // en modo "Según la hora": de 7:00 a 16:59 → habitación
    eveningStartHour: 17, // de 17:00 en adelante (y de madrugada) → salón al atardecer

    textSpeeds: {
        slow:    { label: 'Lenta',       ms: 60 },
        normal:  { label: 'Normal',      ms: 40 },
        fast:    { label: 'Rápida',      ms: 20 },
        instant: { label: 'Instantánea', ms: 0 },
    },

    defaults: {
        dialogueBox: 'blooming',
        background: 'bedroom',
        textSpeed: 'normal',
        volume: 1, // de 0 (silencio) a 1 (máximo)
    },

    values: {},

    // ---------- Leer y guardar ----------

    load() {
        this.values = { ...this.defaults, ...Store.load(this.storageKey, {}) };
    },

    get(key) {
        return this.values[key];
    },

    set(key, value) {
        this.values[key] = value;
        Store.save(this.storageKey, this.values);
        this.apply();
    },

    // ---------- Aplicar a la página ----------

    /** Devuelve el fondo que se debe mostrar ahora (resuelve el modo "Según la hora"). */
    resolveBackground() {
        const chosen = this.values.background;

        if (chosen === 'auto') {
            const hour = new Date().getHours();
            const isDaytime = hour >= this.dayStartHour && hour < this.eveningStartHour;
            return isDaytime ? 'bedroom' : 'classroom';
        }
        return this.backgrounds[chosen] ? chosen : this.defaults.background;
    },

    apply() {
        // Si un valor guardado ya no existe (por ejemplo, de un respaldo viejo), se usa el predeterminado
        const box = this.dialogueBoxes[this.values.dialogueBox] || this.dialogueBoxes[this.defaults.dialogueBox];
        const background = this.backgrounds[this.resolveBackground()];
        const speed = this.textSpeeds[this.values.textSpeed] || this.textSpeeds[this.defaults.textSpeed];

        const dialogueBox = document.querySelector('.dialogue-box');
        dialogueBox.style.backgroundImage = this.cssUrl(box.texture);
        dialogueBox.style.backgroundColor = box.color;
        document.getElementById('app-container').style.backgroundImage = this.cssUrl(background.image);
        Sound.volume = Number(this.values.volume);
        Dialogue.speed = speed.ms;
    },

    /** Convierte una ruta en url("...") para CSS (codifica los espacios del nombre). */
    cssUrl(path) {
        return `url("${encodeURI(path)}")`;
    },
};
