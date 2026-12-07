// =============================================================
// CALENDARIO
// Muestra un mes, permite cambiar de mes y elegir un día.
// Cada día muestra sus tareas con fecha límite y sus eventos,
// y desde aquí se pueden agregar ambos.
// =============================================================

const CalendarApp = {
    title: 'Calendario',
    greeting: 'Elige un día para ver tus tareas y eventos, o para agregar nuevos.',
    weekdays: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], // la semana empieza en lunes

    viewYear: 0,        // año del mes que se está viendo
    viewMonth: 0,       // mes que se está viendo (0 = enero)
    selectedDate: '',   // día elegido, como 'AAAA-MM-DD'
    container: null,

    // ---------- Ciclo de vida ----------

    mount(container) {
        const today = new Date();
        this.container = container;
        this.viewYear = today.getFullYear();
        this.viewMonth = today.getMonth();
        this.selectedDate = toDateKey(today);
        this.render();
    },

    // ---------- Acciones ----------

    /** kind es 'event' o 'task'. La hora solo se usa para eventos. */
    addItem(kind, text, time) {
        const cleanText = text.trim();
        if (!cleanText) return;

        if (kind === 'task') {
            Tasks.add(cleanText, this.selectedDate);
            Dialogue.say(Companion.taskAddedForDay());
        } else {
            Events.add(this.selectedDate, cleanText, time);
            Dialogue.say(Companion.eventAdded());
        }

        this.render();
        this.focusInput();
    },

    deleteEvent(id) {
        Events.remove(id);
        this.render();
    },

    cyclePriority(id) {
        Tasks.cyclePriority(id);
        this.render();
    },

    toggleTask(id) {
        const task = Tasks.toggle(id);
        this.render();

        if (task && task.done) {
            Sound.success();
            Dialogue.say(Companion.taskCompleted());
        }
    },

    changeMonth(offset) {
        // new Date se encarga de pasar de diciembre a enero (y al revés)
        const date = new Date(this.viewYear, this.viewMonth + offset, 1);
        this.viewYear = date.getFullYear();
        this.viewMonth = date.getMonth();
        this.render();
    },

    selectDate(dateKey) {
        this.selectedDate = dateKey;
        this.render();
    },

    focusInput() {
        const input = this.container.querySelector('.calendar__form input');
        if (input) input.focus();
    },

    /** Días que tienen eventos o tareas pendientes (para dibujar el puntito). */
    getBusyDays() {
        const eventDays = Events.all().map(event => event.date);
        const taskDays = Tasks.pending().map(task => task.dueDate).filter(Boolean);
        return new Set([...eventDays, ...taskDays]);
    },

    // ---------- Vistas ----------

    render() {
        this.container.replaceChildren(
            h('div', { className: 'calendar' },
                this.renderMonthHeader(),
                this.renderGrid(),
                this.renderDayDetail()
            )
        );
    },

    renderMonthHeader() {
        const monthDate = new Date(this.viewYear, this.viewMonth, 1);
        const label = capitalize(monthDate.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }));

        return h('div', { className: 'calendar__header' },
            h('button', { className: 'app-button', 'aria-label': 'Mes anterior', onClick: () => this.changeMonth(-1) }, '‹'),
            h('strong', { className: 'calendar__month' }, label),
            h('button', { className: 'app-button', 'aria-label': 'Mes siguiente', onClick: () => this.changeMonth(1) }, '›')
        );
    },

    renderGrid() {
        const cells = this.weekdays.map(day => h('span', { className: 'calendar__weekday' }, day));

        // Espacios vacíos antes del día 1 (getDay: 0 = domingo, lo ajustamos para empezar en lunes)
        const firstWeekday = (new Date(this.viewYear, this.viewMonth, 1).getDay() + 6) % 7;
        for (let i = 0; i < firstWeekday; i++) {
            cells.push(h('span', { className: 'calendar__day calendar__day--empty' }));
        }

        const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
        const todayKey = toDateKey(new Date());
        const busyDays = this.getBusyDays();

        for (let day = 1; day <= daysInMonth; day++) {
            const dateKey = toDateKey(new Date(this.viewYear, this.viewMonth, day));
            cells.push(this.renderDay(day, dateKey, todayKey, busyDays.has(dateKey)));
        }

        return h('div', { className: 'calendar__grid' }, cells);
    },

    renderDay(day, dateKey, todayKey, isBusy) {
        const classes = ['calendar__day'];
        if (dateKey === todayKey) classes.push('calendar__day--today');
        if (dateKey === this.selectedDate) classes.push('calendar__day--selected');
        if (isBusy) classes.push('calendar__day--has-events');

        return h('button', { className: classes.join(' '), onClick: () => this.selectDate(dateKey) }, String(day));
    },

    renderDayDetail() {
        const dayTasks = Tasks.dueOn(this.selectedDate);
        const dayEvents = Events.on(this.selectedDate);
        const label = capitalize(parseDateKey(this.selectedDate).toLocaleDateString('es-MX', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        }));

        const isEmpty = dayTasks.length === 0 && dayEvents.length === 0;

        return h('div', { className: 'calendar__detail' },
            h('h2', { className: 'panel-subtitle' }, label),
            isEmpty && h('p', { className: 'empty-state' }, 'Nada para este día.'),
            dayTasks.length > 0 && this.renderTaskSection(dayTasks),
            dayEvents.length > 0 && this.renderEventSection(dayEvents),
            this.renderForm()
        );
    },

    renderTaskSection(tasks) {
        return h('section', { className: 'calendar__section' },
            h('h3', { className: 'calendar__section-title' }, 'Tareas'),
            h('ul', { className: 'item-list' }, tasks.map(task => renderTaskRow(task, {
                onToggle: () => this.toggleTask(task.id),
                onCyclePriority: () => this.cyclePriority(task.id),
                showDate: false, // ya estamos viendo ese día
            })))
        );
    },

    renderEventSection(events) {
        return h('section', { className: 'calendar__section' },
            h('h3', { className: 'calendar__section-title' }, 'Eventos'),
            h('ul', { className: 'item-list' }, events.map(event =>
                h('li', { className: 'list-row' },
                    h('span', { className: 'event-time' }, event.time || 'Todo el día'),
                    h('span', { className: 'list-row__text' }, event.text),
                    h('button', {
                        className: 'icon-button',
                        'aria-label': 'Borrar evento',
                        onClick: () => this.deleteEvent(event.id),
                    }, '✕')
                )
            ))
        );
    },

    /**
     * Un campo de texto, una hora opcional y dos botones: agregar como evento o como tarea.
     * La hora solo aplica a los eventos.
     */
    renderForm() {
        const input = h('input', { className: 'app-input', type: 'text', placeholder: 'Escribe algo para este día...' });
        const timeInput = h('input', { className: 'app-input calendar__time-input', type: 'time', 'aria-label': 'Hora del evento (opcional)' });

        return h('form', {
            className: 'inline-form calendar__form',
            onSubmit: (event) => {
                event.preventDefault();
                // event.submitter es el botón que se presionó (con Enter, el primero: "Evento")
                const kind = event.submitter ? event.submitter.value : 'event';
                this.addItem(kind, input.value, timeInput.value);
            },
        },
            input,
            h('div', { className: 'calendar__form-buttons' },
                timeInput,
                h('button', { className: 'app-button app-button--primary', type: 'submit', value: 'event' }, '+ Evento'),
                h('button', { className: 'app-button', type: 'submit', value: 'task' }, '+ Tarea')
            )
        );
    },
};
