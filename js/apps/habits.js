// =============================================================
// HÁBITOS DIARIOS
// Cada hábito muestra su racha y los últimos 7 días.
// Tocar un día lo marca o desmarca como cumplido.
// Los datos viven en js/data/habits.js.
// =============================================================

const HabitsApp = {
    title: 'Hábitos',
    greeting: 'Marca cada día que cumplas tus hábitos. ¡Vamos por una buena racha!',
    visibleDays: 7,

    container: null,

    // ---------- Ciclo de vida ----------

    mount(container) {
        this.container = container;
        this.render();
    },

    // ---------- Acciones ----------

    addHabit(name) {
        const cleanName = name.trim();
        if (!cleanName) return;

        Habits.add(cleanName);
        this.render();
        Dialogue.say(Companion.habitAdded(cleanName));
    },

    deleteHabit(habit) {
        if (!confirm(`¿Borrar el hábito "${habit.name}" y todo su historial?`)) return;
        Habits.remove(habit.id);
        this.render();
    },

    toggleDay(habitId, dateKey) {
        const habit = Habits.toggleDay(habitId, dateKey);
        this.render();

        // Solo se celebra cuando se marca el día de hoy
        const isToday = dateKey === toDateKey(new Date());
        if (habit && isToday && Habits.isDoneOn(habit, dateKey)) {
            Sound.success();
            const allDoneToday = Habits.pendingToday().length === 0;
            Dialogue.say(Companion.habitDone(Habits.currentStreak(habit), allDoneToday));
        }
    },

    // ---------- Vistas ----------

    render() {
        const habits = Habits.all();

        this.container.replaceChildren(
            h('div', { className: 'habits' },
                this.renderForm(),
                habits.length === 0
                    ? h('p', { className: 'empty-state' }, 'Todavía no tienes hábitos. Prueba con "Tomar agua" o "Leer 10 minutos".')
                    : h('ul', { className: 'item-list' }, habits.map(habit => this.renderHabit(habit)))
            )
        );
    },

    renderForm() {
        const input = h('input', { className: 'app-input', type: 'text', placeholder: 'Nuevo hábito...' });

        return h('form', {
            className: 'inline-form habits__form',
            onSubmit: (event) => {
                event.preventDefault();
                this.addHabit(input.value);
            },
        },
            input,
            h('button', { className: 'app-button app-button--primary', type: 'submit' }, 'Agregar')
        );
    },

    renderHabit(habit) {
        const streak = Habits.currentStreak(habit);
        const streakText = streak > 0 ? `🔥 ${plural(streak, 'día seguido', 'días seguidos')}` : 'Sin racha todavía';

        return h('li', { className: 'habit-card' },
            h('div', { className: 'habit-card__header' },
                h('div', { className: 'habit-card__info' },
                    h('strong', { className: 'habit-card__name' }, habit.name),
                    h('span', { className: 'habit-card__streak' }, streakText)
                ),
                h('button', {
                    className: 'icon-button',
                    'aria-label': `Borrar hábito ${habit.name}`,
                    onClick: () => this.deleteHabit(habit),
                }, '✕')
            ),
            this.renderWeek(habit)
        );
    },

    /** Fila con los últimos 7 días (el último es hoy). */
    renderWeek(habit) {
        const todayKey = toDateKey(new Date());
        const days = [];

        for (let offset = this.visibleDays - 1; offset >= 0; offset--) {
            const dateKey = addDays(todayKey, -offset);
            const isDone = Habits.isDoneOn(habit, dateKey);
            const isToday = dateKey === todayKey;

            const classes = ['habit-day'];
            if (isDone) classes.push('habit-day--done');
            if (isToday) classes.push('habit-day--today');

            days.push(h('button', {
                className: classes.join(' '),
                'aria-pressed': String(isDone),
                'aria-label': `${isToday ? 'Hoy' : shortWeekday(dateKey)}: ${isDone ? 'cumplido' : 'sin cumplir'}`,
                onClick: () => this.toggleDay(habit.id, dateKey),
            },
                h('span', { className: 'habit-day__label' }, isToday ? 'Hoy' : shortWeekday(dateKey)),
                h('span', { className: 'habit-day__mark' }, isDone ? '✓' : '')
            ));
        }

        return h('div', { className: 'habit-week' }, days);
    },
};
