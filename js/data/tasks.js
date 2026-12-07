// =============================================================
// DATOS: TAREAS
// Única fuente de verdad para las tareas. La usan la lista de
// tareas, el calendario y el resumen del día del personaje.
//
// Forma de cada tarea: { id, text, done, dueDate, priority, completedOn }
//   completedOn es el día en que se completó (solo si done es true).
//   dueDate  es 'AAAA-MM-DD' o null si la tarea no tiene fecha.
//   priority es 'high', 'medium' o 'low' (las tareas antiguas sin
//            prioridad se tratan como 'medium').
// =============================================================

const Tasks = {
    storageKey: 'vn-task-manager.todos',

    // El orden de este objeto es el orden al ordenar y al cambiar de prioridad
    priorities: {
        high:   { label: 'Alta',  order: 0 },
        medium: { label: 'Media', order: 1 },
        low:    { label: 'Baja',  order: 2 },
    },
    defaultPriority: 'medium',

    priorityOf(task) {
        return this.priorities[task.priority] ? task.priority : this.defaultPriority;
    },

    all() {
        return Store.load(this.storageKey, []);
    },

    saveAll(tasks) {
        Store.save(this.storageKey, tasks);
    },

    add(text, dueDate = null, priority = this.defaultPriority) {
        const task = { id: createId(), text, done: false, dueDate: dueDate || null, priority };
        this.saveAll([...this.all(), task]);
        return task;
    },

    /** Pasa a la siguiente prioridad: Alta → Media → Baja → Alta... */
    cyclePriority(id) {
        const tasks = this.all();
        const task = tasks.find(t => t.id === id);
        if (!task) return null;

        const keys = Object.keys(this.priorities);
        const nextIndex = (keys.indexOf(this.priorityOf(task)) + 1) % keys.length;
        task.priority = keys[nextIndex];
        this.saveAll(tasks);
        return task;
    },

    /**
     * Cambia el estado hecha/pendiente y devuelve la tarea actualizada.
     * También actualiza el historial de actividad (para las estadísticas):
     * se guarda el día en que se completó para poder restarlo si se desmarca.
     */
    toggle(id) {
        const tasks = this.all();
        const task = tasks.find(t => t.id === id);
        if (!task) return null;

        task.done = !task.done;
        if (task.done) {
            task.completedOn = toDateKey(new Date());
            ActivityLog.add(task.completedOn, 'tasks', 1);
        } else {
            if (task.completedOn) ActivityLog.add(task.completedOn, 'tasks', -1);
            delete task.completedOn;
        }

        this.saveAll(tasks);
        return task;
    },

    remove(id) {
        this.saveAll(this.all().filter(task => task.id !== id));
    },

    clearCompleted() {
        this.saveAll(this.all().filter(task => !task.done));
    },

    // ---------- Consultas ----------

    pending() {
        return this.all().filter(task => !task.done);
    },

    dueOn(dateKey) {
        return this.all().filter(task => task.dueDate === dateKey);
    },

    /** Tareas pendientes cuya fecha ya pasó. */
    overdue(todayKey) {
        // Las claves 'AAAA-MM-DD' se pueden comparar como texto
        return this.pending().filter(task => task.dueDate && task.dueDate < todayKey);
    },
};
