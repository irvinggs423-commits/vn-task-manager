// =============================================================
// DATOS: HISTORIAL DE ACTIVIDAD
// Cuenta, por día, cuántas tareas se completaron y cuántos
// pomodoros se terminaron. Es la base de las estadísticas.
//
// Se guarda aparte de las tareas porque "Borrar completadas"
// elimina las tareas, pero el historial debe conservarse.
//
// Forma: { 'AAAA-MM-DD': { tasks: 3, pomodoros: 2 }, ... }
// =============================================================

const ActivityLog = {
    storageKey: 'vn-task-manager.activity',
    emptyDay: { tasks: 0, pomodoros: 0 },

    all() {
        return Store.load(this.storageKey, {});
    },

    /** Actividad de un día (con ceros si no hubo nada). */
    get(dateKey) {
        return { ...this.emptyDay, ...(this.all()[dateKey] || {}) };
    },

    /** Suma (o resta, con amount negativo) a un contador de un día. */
    add(dateKey, field, amount = 1) {
        const log = this.all();
        const day = { ...this.emptyDay, ...(log[dateKey] || {}) };
        day[field] = Math.max(0, day[field] + amount);
        log[dateKey] = day;
        Store.save(this.storageKey, log);
    },

    /**
     * Migración: antes el Pomodoro guardaba solo el contador de hoy en otra clave.
     * Si existe, se pasa al historial y se borra. Solo hace algo una vez.
     */
    migrateLegacyPomodoroCount() {
        const legacyKey = 'vn-task-manager.pomodoro';
        const legacy = Store.load(legacyKey, null);
        if (!legacy) return;

        if (legacy.date && legacy.count > 0 && this.get(legacy.date).pomodoros === 0) {
            this.add(legacy.date, 'pomodoros', legacy.count);
        }
        try {
            localStorage.removeItem(legacyKey);
        } catch (error) {
            console.warn('No se pudo borrar la clave antigua del Pomodoro:', error);
        }
    },

    /** Los últimos N días (incluido hoy), del más antiguo al más reciente. */
    lastDays(count) {
        const todayKey = toDateKey(new Date());
        const days = [];
        for (let offset = count - 1; offset >= 0; offset--) {
            const dateKey = addDays(todayKey, -offset);
            days.push({ dateKey, ...this.get(dateKey) });
        }
        return days;
    },
};
