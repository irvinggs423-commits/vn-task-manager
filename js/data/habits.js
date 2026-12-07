// =============================================================
// DATOS: HÁBITOS DIARIOS
// Forma de cada hábito: { id, name, createdAt, log }
//   log es la lista de días cumplidos: ['AAAA-MM-DD', ...]
// =============================================================

const Habits = {
    storageKey: 'vn-task-manager.habits',

    all() {
        return Store.load(this.storageKey, []);
    },

    saveAll(habits) {
        Store.save(this.storageKey, habits);
    },

    add(name) {
        const habit = { id: createId(), name, createdAt: toDateKey(new Date()), log: [] };
        this.saveAll([...this.all(), habit]);
        return habit;
    },

    remove(id) {
        this.saveAll(this.all().filter(habit => habit.id !== id));
    },

    /** Marca o desmarca un día y devuelve el hábito actualizado. */
    toggleDay(id, dateKey) {
        const habits = this.all();
        const habit = habits.find(h => h.id === id);
        if (!habit) return null;

        habit.log = this.isDoneOn(habit, dateKey)
            ? habit.log.filter(day => day !== dateKey)
            : [...habit.log, dateKey];
        this.saveAll(habits);
        return habit;
    },

    // ---------- Consultas ----------

    isDoneOn(habit, dateKey) {
        return habit.log.includes(dateKey);
    },

    /** Hábitos que todavía no se marcan hoy. */
    pendingToday() {
        const todayKey = toDateKey(new Date());
        return this.all().filter(habit => !this.isDoneOn(habit, todayKey));
    },

    /**
     * Días seguidos cumplidos hasta hoy.
     * Si hoy todavía no se marca, la racha cuenta hasta ayer (aún no se ha roto).
     */
    currentStreak(habit) {
        let day = toDateKey(new Date());
        if (!this.isDoneOn(habit, day)) day = addDays(day, -1);

        let streak = 0;
        while (this.isDoneOn(habit, day)) {
            streak++;
            day = addDays(day, -1);
        }
        return streak;
    },

    /** La racha más larga de toda la historia del hábito. */
    bestStreak(habit) {
        const days = [...new Set(habit.log)].sort();
        let best = 0;
        let current = 0;

        days.forEach((day, index) => {
            const continuesStreak = index > 0 && addDays(days[index - 1], 1) === day;
            current = continuesStreak ? current + 1 : 1;
            best = Math.max(best, current);
        });
        return best;
    },

    /** Cuántos de los últimos N días se cumplió. */
    doneInLastDays(habit, count) {
        const todayKey = toDateKey(new Date());
        let done = 0;
        for (let offset = 0; offset < count; offset++) {
            if (this.isDoneOn(habit, addDays(todayKey, -offset))) done++;
        }
        return done;
    },
};
