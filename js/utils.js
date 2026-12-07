// =============================================================
// UTILIDADES GENERALES
// Funciones pequeñas que usan todas las herramientas.
// =============================================================

/**
 * Crea un elemento HTML de forma legible.
 *   h('button', { className: 'x', onClick: fn }, 'Texto')
 * - Las propiedades que empiezan con "on" se registran como eventos.
 * - Los hijos de texto se insertan como texto (nunca como HTML), así que es seguro.
 */
function h(tag, props = {}, ...children) {
    const element = document.createElement(tag);

    for (const [key, value] of Object.entries(props)) {
        if (value === null || value === undefined) continue; // propiedad opcional no indicada

        if (key.startsWith('on') && typeof value === 'function') {
            element.addEventListener(key.slice(2).toLowerCase(), value);
        } else if (key in element) {
            element[key] = value;
        } else {
            element.setAttribute(key, value);
        }
    }

    const validChildren = children
        .flat(Infinity)
        .filter(child => child !== null && child !== undefined && child !== false);
    element.append(...validChildren);

    return element;
}

/** Genera un identificador único corto. */
function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/** Convierte una fecha en una clave "AAAA-MM-DD" usando la hora local. */
function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/** Convierte una clave "AAAA-MM-DD" de vuelta en fecha local. */
function parseDateKey(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day);
}

/** Suma (o resta) días a una clave de fecha: addDays('2026-12-31', 1) → '2027-01-01'. */
function addDays(dateKey, amount) {
    const date = parseDateKey(dateKey);
    date.setDate(date.getDate() + amount);
    return toDateKey(date);
}

/** Nombre corto del día de la semana: "lun", "mar"... */
function shortWeekday(dateKey) {
    return parseDateKey(dateKey)
        .toLocaleDateString('es-MX', { weekday: 'short' })
        .replace('.', '');
}

/** Minutos → "25 min", "2 h" o "1 h 40 min". */
function formatDuration(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours === 0) return `${minutes} min`;
    if (minutes === 0) return `${hours} h`;
    return `${hours} h ${minutes} min`;
}

/** Días entre hoy y una fecha (0 = hoy, 1 = mañana, -1 = ayer). */
function daysFromToday(dateKey) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((parseDateKey(dateKey) - today) / msPerDay);
}

/** Describe una fecha límite de forma amigable: "Hoy", "Mañana", "Ayer" o "6 dic". */
function describeDueDate(dateKey) {
    const days = daysFromToday(dateKey);
    if (days === 0) return 'Hoy';
    if (days === 1) return 'Mañana';
    if (days === -1) return 'Ayer';
    return parseDateKey(dateKey).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
}

/** Convierte milisegundos en "mm:ss" (para el temporizador). */
function formatTimer(ms) {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const seconds = String(totalSeconds % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
}

/** "1 tarea" / "3 tareas" */
function plural(count, singular, pluralForm) {
    return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** Prepara texto para buscar: minúsculas y sin acentos ("Canción" → "cancion"). */
function normalizeText(text) {
    return text
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase();
}

/** Pone la primera letra en mayúscula ("diciembre" → "Diciembre"). */
function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Formatea una marca de tiempo como "6 dic, 22:41". */
function formatDateTime(timestamp) {
    return new Date(timestamp).toLocaleString('es-MX', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}
