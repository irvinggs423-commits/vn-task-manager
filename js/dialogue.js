// =============================================================
// DIÁLOGO
// Escribe el texto del personaje letra por letra.
// Tocar la caja de diálogo mientras escribe muestra el texto completo.
// =============================================================

const Dialogue = {
    speed: 40, // milisegundos por letra (0 = el texto aparece completo de inmediato)

    textElement: null,
    timer: null,
    text: '',
    index: 0,
    onDone: null,

    init(textElement, boxElement) {
        this.textElement = textElement;

        boxElement.addEventListener('click', (event) => {
            const clickedControl = event.target.closest('button, input, textarea');
            if (this.isTyping() && !clickedControl) this.skip();
        });
    },

    /** Muestra un mensaje nuevo. onDone se ejecuta cuando termina de escribirse. */
    say(text, onDone = null) {
        clearTimeout(this.timer);

        // Si un mensaje anterior se interrumpe, su acción final se ejecuta de todos modos
        // (por ejemplo, mostrar el menú), para que la interfaz no se quede a medias.
        const interruptedCallback = this.onDone;
        this.onDone = null;
        if (interruptedCallback) interruptedCallback();

        this.text = text;
        this.index = 0;
        this.onDone = onDone;
        this.textElement.textContent = '';

        if (this.speed === 0) {
            this.finish();
        } else {
            this.typeNextChar();
        }
    },

    typeNextChar() {
        if (this.index >= this.text.length) {
            this.finish();
            return;
        }

        const char = this.text.charAt(this.index);
        this.textElement.textContent += char;
        if (char !== ' ') Sound.blip();
        this.index++;
        this.timer = setTimeout(() => this.typeNextChar(), this.speed);
    },

    /** Muestra el texto completo de inmediato. */
    skip() {
        this.finish();
    },

    finish() {
        clearTimeout(this.timer);
        this.timer = null;
        this.textElement.textContent = this.text;
        this.index = this.text.length;

        const callback = this.onDone;
        this.onDone = null;
        if (callback) callback();
    },

    isTyping() {
        return this.timer !== null;
    },
};
