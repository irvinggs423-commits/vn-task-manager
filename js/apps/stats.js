// =============================================================
// ESTADÍSTICAS
// Resumen de los últimos 7 días:
//   - Tarjetas con los totales (tareas, pomodoros, tiempo concentrado)
//   - Un gráfico de barras para tareas y otro para pomodoros
//     (gráficos separados porque son medidas distintas)
//   - Cumplimiento de cada hábito
// Los datos vienen de js/data/activity-log.js y js/data/habits.js.
// =============================================================

const StatsApp = {
    title: 'Estadísticas',
    periodDays: 7,

    container: null,

    /** El saludo depende de los datos, por eso es una función. */
    greeting() {
        const days = ActivityLog.lastDays(this.periodDays);
        return Companion.weeklyStats(this.sum(days, 'tasks'), this.sum(days, 'pomodoros'));
    },

    // ---------- Ciclo de vida ----------

    mount(container) {
        this.container = container;
        this.render();
    },

    // ---------- Cálculos ----------

    sum(days, field) {
        return days.reduce((total, day) => total + day[field], 0);
    },

    // ---------- Vistas ----------

    render() {
        const days = ActivityLog.lastDays(this.periodDays);
        const totalTasks = this.sum(days, 'tasks');
        const totalPomodoros = this.sum(days, 'pomodoros');
        const focusMinutes = totalPomodoros * PomodoroApp.modes.work.minutes;

        this.container.replaceChildren(
            h('div', { className: 'stats' },
                h('p', { className: 'stats__period' }, 'Últimos 7 días'),
                h('div', { className: 'stat-tiles' },
                    this.renderTile('Tareas completadas', String(totalTasks)),
                    this.renderTile('Pomodoros', String(totalPomodoros)),
                    this.renderTile('Concentración', formatDuration(focusMinutes))
                ),
                this.renderBarChart('Tareas completadas por día', days, 'tasks', ['tarea', 'tareas']),
                this.renderBarChart('Pomodoros por día', days, 'pomodoros', ['pomodoro', 'pomodoros']),
                this.renderHabitsSection()
            )
        );
    },

    renderTile(label, value) {
        return h('div', { className: 'stat-tile' },
            h('span', { className: 'stat-tile__value' }, value),
            h('span', { className: 'stat-tile__label' }, label)
        );
    },

    /**
     * Gráfico de barras simple (una sola serie, sin leyenda: el título la nombra).
     * Cada barra muestra su valor al pasar el cursor o al tocarla.
     */
    renderBarChart(title, days, field, [singular, pluralForm]) {
        const max = Math.max(...days.map(day => day[field]));
        const todayKey = toDateKey(new Date());

        const columns = days.map(day => {
            const value = day[field];
            const isToday = day.dateKey === todayKey;
            const dayLabel = isToday ? 'Hoy' : shortWeekday(day.dateKey);
            const tooltip = `${capitalize(dayLabel)}: ${plural(value, singular, pluralForm)}`;
            const heightPercent = max > 0 ? (value / max) * 100 : 0;

            const bar = h('span', { className: 'bar-chart__bar' });
            bar.style.height = `${heightPercent}%`;

            return h('div', {
                className: isToday ? 'bar-chart__column bar-chart__column--today' : 'bar-chart__column',
                tabIndex: 0, // permite tocar/enfocar la barra para ver su valor
                'data-tooltip': tooltip,
                'aria-label': tooltip,
            },
                h('div', { className: 'bar-chart__track' }, bar),
                h('span', { className: 'bar-chart__label' }, dayLabel)
            );
        });

        return h('section', { className: 'stats__section' },
            h('h2', { className: 'panel-subtitle' }, title),
            max === 0
                ? h('p', { className: 'stats__empty' }, 'Sin actividad estos días.')
                : h('div', { className: 'bar-chart', role: 'img', 'aria-label': title }, columns)
        );
    },

    renderHabitsSection() {
        const habits = Habits.all();
        if (habits.length === 0) return null;

        const rows = habits.map(habit => {
            const done = Habits.doneInLastDays(habit, this.periodDays);
            const fill = h('span', { className: 'progress__fill' });
            fill.style.width = `${(done / this.periodDays) * 100}%`;

            return h('li', { className: 'habit-stat' },
                h('div', { className: 'habit-stat__header' },
                    h('strong', {}, habit.name),
                    h('span', { className: 'habit-stat__count' }, `${done}/${this.periodDays} días`)
                ),
                h('div', { className: 'progress' }, fill),
                h('span', { className: 'habit-stat__best' }, `Mejor racha: ${plural(Habits.bestStreak(habit), 'día', 'días')}`)
            );
        });

        return h('section', { className: 'stats__section' },
            h('h2', { className: 'panel-subtitle' }, 'Hábitos'),
            h('ul', { className: 'habit-stats' }, rows)
        );
    },
};
