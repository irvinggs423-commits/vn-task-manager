// =============================================================
// APP INSTALABLE (PWA)
// - Registra el service worker (uso sin internet).
// - Guarda el aviso de "instalar" del navegador para mostrarlo
//   cuando el usuario toque el botón en Ajustes.
//
// Importante: los service workers solo funcionan si la página se
// abre desde un servidor (https:// o http://localhost), no al abrir
// index.html con doble clic (file://).
// =============================================================

const Pwa = {
    installPrompt: null, // aviso de instalación guardado (Chrome, Edge, Android)
    onChange: null,      // función que se llama cuando cambia la posibilidad de instalar

    init() {
        if ('serviceWorker' in navigator && !this.isOpenedAsFile()) {
            navigator.serviceWorker.register('service-worker.js')
                .catch(error => console.warn('No se pudo registrar el service worker:', error));
        }

        // El navegador avisa que la app se puede instalar: se guarda para usarlo después
        window.addEventListener('beforeinstallprompt', (event) => {
            event.preventDefault();
            this.installPrompt = event;
            this.notifyChange();
        });

        window.addEventListener('appinstalled', () => {
            this.installPrompt = null;
            this.notifyChange();
        });
    },

    notifyChange() {
        if (this.onChange) this.onChange();
    },

    // ---------- Estado ----------

    isOpenedAsFile() {
        return location.protocol === 'file:';
    },

    /**
     * ¿Se está usando la app ya instalada?
     * En Android se abre en pantalla completa ("fullscreen"); en iPhone, como "standalone"
     * (Safari no permite pantalla completa).
     */
    isInstalled() {
        const installedModes = ['(display-mode: fullscreen)', '(display-mode: standalone)'];
        return installedModes.some(mode => window.matchMedia(mode).matches) || navigator.standalone === true;
    },

    canInstall() {
        return this.installPrompt !== null;
    },

    isIos() {
        return /iphone|ipad|ipod/i.test(navigator.userAgent);
    },

    // ---------- Acciones ----------

    /** Muestra el aviso de instalación del navegador. Devuelve true si el usuario aceptó. */
    async install() {
        if (!this.installPrompt) return false;

        this.installPrompt.prompt();
        const { outcome } = await this.installPrompt.userChoice;
        this.installPrompt = null; // el aviso solo se puede usar una vez
        this.notifyChange();
        return outcome === 'accepted';
    },
};
