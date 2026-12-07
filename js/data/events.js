// =============================================================
// DATOS: EVENTOS DEL CALENDARIO
// Forma de cada evento: { id, date: 'AAAA-MM-DD', time, text }
//   time es 'HH:MM' (24 horas) o null si es un evento de todo el día.
// =============================================================

const Events = {
    storageKey: 'vn-task-manager.events',

    all() {
        return Store.load(this.storageKey, []);
    },

    saveAll(events) {
        Store.save(this.storageKey, events);
    },

    /** Eventos de un día: primero los de todo el día, luego por hora. */
    on(dateKey) {
        return this.all()
            .filter(event => event.date === dateKey)
            .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    },

    add(dateKey, text, time = null) {
        const event = { id: createId(), date: dateKey, time: time || null, text };
        this.saveAll([...this.all(), event]);
        return event;
    },

    remove(id) {
        this.saveAll(this.all().filter(event => event.id !== id));
    },
};
