// =============================================================
// MAIN
// Conecta todo: pantalla de inicio, menú principal y apertura
// y cierre de cada herramienta.
//
// Cada herramienta (en js/apps/) es un objeto con:
//   title     → texto del encabezado
//   greeting  → lo que dice el personaje al abrirla (texto o función que devuelve texto)
//   mount(el) → dibuja la herramienta dentro de "el"
//   unmount() → (opcional) limpieza al cerrarla
// =============================================================

const APPS = {
    notes: NotesApp,
    calendar: CalendarApp,
    todo: TodoApp,
    pomodoro: PomodoroApp,
    habits: HabitsApp,
    stats: StatsApp,
    settings: SettingsApp, // no está en el menú: se abre con el botón ⚙️
    credits: CreditsApp,   // se abre desde Ajustes
};

// Cada cuánto se revisa la hora (fondo "Según la hora" y fecha del encabezado)
const CLOCK_CHECK_MS = 5 * 60 * 1000;

const ui = {
    container: document.getElementById('app-container'),
    startScreen: document.getElementById('start-screen'),
    sectionTitle: document.getElementById('section-title'),
    settingsButton: document.getElementById('settings-btn'),
    backButton: document.getElementById('back-btn'),
    appPanel: document.getElementById('app-panel'),
    dialogueBox: document.querySelector('.dialogue-box'),
    dialogueText: document.getElementById('dialogue-text'),
    optionsMenu: document.getElementById('options-menu'),
};

let activeApp = null;

// === ENCABEZADO ===
/** En el inicio, el encabezado muestra la fecha: "Lunes, 7 dic" (corta, para que quepan la hora y la batería). */
function showHomeTitle() {
    const today = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'short' });
    ui.sectionTitle.textContent = capitalize(today);
}

// === MENÚ PRINCIPAL ===
function showMainMenu(message) {
    ui.optionsMenu.hidden = true;
    Dialogue.say(message, () => {
        ui.optionsMenu.hidden = false;
    });
}

// === ABRIR / CERRAR HERRAMIENTAS ===
function openApp(appId) {
    const app = APPS[appId];
    if (!app) return;

    Sound.select();
    // Si se abre una herramienta desde otra (por ejemplo, Créditos desde Ajustes), se cierra la anterior
    if (activeApp && activeApp.unmount) activeApp.unmount();
    activeApp = app;

    // Primero el diálogo: si interrumpe otro mensaje, este podría volver a mostrar el menú.
    // El saludo puede ser un texto fijo o una función (si depende de los datos).
    const greeting = typeof app.greeting === 'function' ? app.greeting() : app.greeting;
    Dialogue.say(greeting);

    ui.optionsMenu.hidden = true;
    ui.container.classList.add('app-open');
    ui.sectionTitle.textContent = app.title;
    ui.settingsButton.hidden = true;
    ui.backButton.hidden = false;
    ui.appPanel.hidden = false;

    app.mount(ui.appPanel);
}

function closeApp() {
    if (!activeApp) return;

    Sound.select();
    if (activeApp.unmount) activeApp.unmount();
    activeApp = null;

    ui.appPanel.replaceChildren();
    ui.appPanel.hidden = true;
    ui.container.classList.remove('app-open');
    showHomeTitle();
    ui.backButton.hidden = true;
    ui.settingsButton.hidden = false;

    showMainMenu(Companion.back());
}

// === EVENTOS ===
ui.startScreen.addEventListener('click', () => {
    Sound.unlock();
    ui.startScreen.hidden = true;
    showMainMenu(Companion.welcome()); // saludo según la hora + resumen del día (+ batería baja)
    DeviceStatus.canSpeak = true;      // desde ahora, Eileen puede avisar si la batería baja
});

ui.optionsMenu.addEventListener('click', (event) => {
    const button = event.target.closest('.vn-button');
    if (button) openApp(button.dataset.app);
});

ui.backButton.addEventListener('click', closeApp);

ui.settingsButton.addEventListener('click', () => openApp('settings'));

// === INICIO ===
Pwa.init();
Dialogue.init(ui.dialogueText, ui.dialogueBox);
DeviceStatus.init(document.getElementById('status-time'), document.getElementById('status-battery'));
ActivityLog.migrateLegacyPomodoroCount();
Settings.load();
Settings.apply();
showHomeTitle();

// Si la app queda abierta, el fondo y la fecha se actualizan solos (por ejemplo, al pasar la medianoche)
setInterval(() => {
    Settings.apply();
    if (!activeApp) showHomeTitle();
}, CLOCK_CHECK_MS);
