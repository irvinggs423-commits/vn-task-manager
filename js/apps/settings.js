// =============================================================
// MENÚ DE AJUSTES (se abre con el botón ⚙️)
// Secciones: caja de diálogo, fondo, sonido, velocidad del
// texto y respaldo de datos. Los valores viven en js/settings.js.
// =============================================================

const SettingsApp = {
    title: 'Ajustes',
    greeting: '¿Quieres cambiar algo? Los cambios se guardan al instante.',

    container: null,
    backupMessage: '', // resultado del último respaldo/restauración

    // ---------- Ciclo de vida ----------

    mount(container) {
        this.container = container;
        this.backupMessage = '';
        // Si el navegador habilita la instalación mientras esta pantalla está abierta, se redibuja
        Pwa.onChange = () => this.render();
        this.render();
    },

    unmount() {
        Pwa.onChange = null;
        this.container = null;
    },

    // ---------- Acciones ----------

    choose(key, value) {
        Sound.select();
        Settings.set(key, value);
        this.render();
    },

    chooseTextSpeed(speed) {
        this.choose('textSpeed', speed);
        Dialogue.say(Companion.textSpeedDemo());
    },

    exportBackup() {
        Backup.exportToFile();
        this.showBackupMessage('Respaldo descargado. Guárdalo en un lugar seguro.');
    },

    async importBackup(file) {
        if (!file) return;
        if (!confirm('Esto reemplazará TODOS tus datos actuales con los del respaldo. ¿Continuar?')) return;

        try {
            await Backup.importFromFile(file);
            // Los ajustes también vienen en el respaldo: se recargan y se aplican
            Settings.load();
            Settings.apply();
            this.showBackupMessage('¡Datos restaurados!');
            Dialogue.say(Companion.backupRestored());
        } catch (error) {
            this.showBackupMessage(error.message);
        }
    },

    showBackupMessage(message) {
        this.backupMessage = message;
        this.render();
    },

    async installApp() {
        const accepted = await Pwa.install();
        if (accepted) Dialogue.say(Companion.appInstalled());
    },

    // ---------- Vistas ----------

    render() {
        if (!this.container) return;

        this.container.replaceChildren(
            h('div', { className: 'settings' },
                this.renderInstallSection(),
                this.renderDialogueBoxSection(),
                this.renderBackgroundSection(),
                this.renderSoundSection(),
                this.renderTextSpeedSection(),
                this.renderBackupSection(),
                this.renderCreditsSection()
            )
        );
    },

    renderCreditsSection() {
        return this.renderSection('Créditos',
            h('p', { className: 'settings__hint' }, 'Autores y licencias de los fondos, cajas de diálogo y personaje.'),
            h('div', { className: 'settings__buttons' },
                h('button', { className: 'app-button', onClick: () => openApp('credits') }, '📜 Ver créditos')
            )
        );
    },

    renderSection(title, ...content) {
        return h('section', { className: 'settings__section' },
            h('h2', { className: 'panel-subtitle' }, title),
            content
        );
    },

    /** Tarjeta con vista previa de una imagen (para cajas de diálogo y fondos). */
    renderChoiceCard({ label, image, color, isSelected, onClick, variant }) {
        const card = h('button', {
            className: `choice-card choice-card--${variant}${isSelected ? ' choice-card--selected' : ''}`,
            'aria-pressed': String(isSelected),
            onClick,
        },
            h('span', { className: 'choice-card__label' }, label)
        );
        if (image) card.style.backgroundImage = Settings.cssUrl(image);
        if (color) card.style.backgroundColor = color;
        return card;
    },

    /** Instalar la app: el contenido depende del navegador y de cómo se abrió la página. */
    renderInstallSection() {
        let content;

        if (Pwa.isInstalled()) {
            content = h('p', { className: 'settings__hint' }, '✅ Ya estás usando la app instalada.');
        } else if (Pwa.canInstall()) {
            content = [
                h('p', { className: 'settings__hint' }, 'Instálala para abrirla desde tu pantalla de inicio y usarla sin internet.'),
                h('div', { className: 'settings__buttons' },
                    h('button', { className: 'app-button app-button--primary', onClick: () => this.installApp() }, '📲 Instalar app')
                ),
            ];
        } else if (Pwa.isOpenedAsFile()) {
            content = h('p', { className: 'settings__hint' },
                'Para instalarla, la página tiene que estar publicada en internet (https). Abierta como archivo no se puede instalar.');
        } else if (Pwa.isIos()) {
            content = h('p', { className: 'settings__hint' },
                'En iPhone o iPad: toca el botón Compartir de Safari y elige "Agregar a inicio".');
        } else {
            content = h('p', { className: 'settings__hint' },
                'Abre el menú de tu navegador y elige "Instalar app" o "Agregar a la pantalla de inicio".');
        }

        return this.renderSection('Aplicación', content);
    },

    renderDialogueBoxSection() {
        const current = Settings.get('dialogueBox');
        const cards = Object.entries(Settings.dialogueBoxes).map(([key, box]) => this.renderChoiceCard({
            label: box.label,
            image: box.texture,
            color: box.color,
            isSelected: key === current,
            onClick: () => this.choose('dialogueBox', key),
            variant: 'box',
        }));

        return this.renderSection('Caja de diálogo', h('div', { className: 'choice-grid' }, cards));
    },

    renderBackgroundSection() {
        const current = Settings.get('background');
        const cards = Object.entries(Settings.backgrounds).map(([key, background]) => this.renderChoiceCard({
            label: background.label,
            image: background.image,
            isSelected: key === current,
            onClick: () => this.choose('background', key),
            variant: 'background',
        }));

        return this.renderSection('Fondo',
            h('div', { className: 'choice-grid choice-grid--three' }, cards),
            h('p', { className: 'settings__hint' },
                `"Según la hora" muestra la habitación de ${Settings.dayStartHour}:00 a ${Settings.eveningStartHour}:00 y el salón por la tarde y noche.`)
        );
    },

    renderSoundSection() {
        const toPercent = (volume) => Math.round(volume * 100);
        const describe = (percent) => (percent === 0 ? 'Silencio' : `${percent}%`);

        const valueLabel = h('span', { className: 'settings__value' }, describe(toPercent(Settings.get('volume'))));
        const slider = h('input', {
            className: 'settings__slider',
            type: 'range',
            min: 0,
            max: 100,
            step: 5,
            value: toPercent(Settings.get('volume')),
            'aria-label': 'Volumen',
            // Mientras se arrastra: solo se actualiza el número (sin redibujar, para no soltar el control)
            onInput: (event) => {
                valueLabel.textContent = describe(Number(event.target.value));
            },
            // Al soltar: se guarda y se reproduce un sonido de prueba
            onChange: (event) => {
                Settings.set('volume', Number(event.target.value) / 100);
                Sound.select();
            },
        });

        return this.renderSection('Volumen',
            h('div', { className: 'settings__row' }, '🔈', slider, valueLabel)
        );
    },

    renderTextSpeedSection() {
        const current = Settings.get('textSpeed');
        const buttons = Object.entries(Settings.textSpeeds).map(([key, speed]) =>
            h('button', {
                className: key === current ? 'segmented__option segmented__option--selected' : 'segmented__option',
                'aria-pressed': String(key === current),
                onClick: () => this.chooseTextSpeed(key),
            }, speed.label)
        );

        return this.renderSection('Velocidad del texto', h('div', { className: 'segmented' }, buttons));
    },

    renderBackupSection() {
        const fileInput = h('input', {
            type: 'file',
            accept: '.json,application/json',
            hidden: true,
            onChange: (event) => {
                const file = event.target.files[0];
                event.target.value = ''; // permite volver a elegir el mismo archivo después
                this.importBackup(file);
            },
        });

        return this.renderSection('Respaldo de datos',
            h('p', { className: 'settings__hint' },
                'Tus datos solo existen en este navegador. Descarga un respaldo de vez en cuando para no perderlos.'),
            h('div', { className: 'settings__buttons' },
                h('button', { className: 'app-button app-button--primary', onClick: () => this.exportBackup() }, '⬇ Descargar respaldo'),
                h('button', { className: 'app-button', onClick: () => fileInput.click() }, '⬆ Restaurar'),
                fileInput
            ),
            this.backupMessage && h('p', { className: 'settings__status' }, this.backupMessage)
        );
    },
};
