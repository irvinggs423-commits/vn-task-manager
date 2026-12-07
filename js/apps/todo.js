// =============================================================
// LISTA DE TAREAS (TO-DO)
// Agregar (con fecha límite y prioridad), marcar como hecha, borrar
// y limpiar las completadas. Los datos viven en js/data/tasks.js,
// así que las tareas con fecha también aparecen en el calendario.
// =============================================================

const TodoApp = {
    title: 'To-Do List',
    greeting: 'Estas son tus tareas. ¡Vamos a tacharlas una por una!',

    container: null,

    // ---------- Ciclo de vida ----------

    mount(container) {
        this.container = container;
        this.render();
    },

    // ---------- Acciones ----------

    addTask(text, dueDate, priority) {
        const cleanText = text.trim();
        if (!cleanText) return;

        Tasks.add(cleanText, dueDate, priority);
        this.render();
        this.focusInput();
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

    deleteTask(id) {
        Tasks.remove(id);
        this.render();
    },

    clearCompleted() {
        Tasks.clearCompleted();
        this.render();
    },

    focusInput() {
        const input = this.container.querySelector('.todo__form input[type="text"]');
        if (input) input.focus();
    },

    /**
     * Orden de la lista:
     * 1. Pendientes antes que completadas.
     * 2. Prioridad: alta → media → baja.
     * 3. Las de fecha más cercana primero; las que no tienen fecha, al final.
     */
    sortTasks(tasks) {
        const NO_DATE = '9999-99-99';
        const priorityOrder = (task) => Tasks.priorities[Tasks.priorityOf(task)].order;

        return [...tasks].sort((a, b) =>
            (a.done - b.done) ||
            (priorityOrder(a) - priorityOrder(b)) ||
            (a.dueDate || NO_DATE).localeCompare(b.dueDate || NO_DATE)
        );
    },

    // ---------- Vistas ----------

    render() {
        const tasks = Tasks.all();

        this.container.replaceChildren(
            h('div', { className: 'todo' },
                this.renderForm(),
                this.renderList(tasks),
                this.renderFooter(tasks)
            )
        );
    },

    renderForm() {
        const textInput = h('input', { className: 'app-input todo__text-input', type: 'text', placeholder: 'Nueva tarea...' });
        const dateInput = h('input', { className: 'app-input todo__date-input', type: 'date', 'aria-label': 'Fecha límite (opcional)' });
        const prioritySelect = h('select', { className: 'app-input todo__priority-select', 'aria-label': 'Prioridad' },
            Object.entries(Tasks.priorities).map(([key, priority]) =>
                h('option', { value: key, selected: key === Tasks.defaultPriority }, priority.label)
            )
        );

        return h('form', {
            className: 'inline-form todo__form',
            onSubmit: (event) => {
                event.preventDefault();
                this.addTask(textInput.value, dateInput.value, prioritySelect.value);
            },
        },
            textInput,
            dateInput,
            prioritySelect,
            h('button', { className: 'app-button app-button--primary', type: 'submit' }, 'Agregar')
        );
    },

    renderList(tasks) {
        if (tasks.length === 0) {
            return h('p', { className: 'empty-state' }, 'No tienes tareas. ¡Agrega la primera!');
        }
        return h('ul', { className: 'item-list' }, this.sortTasks(tasks).map(task => renderTaskRow(task, {
            onToggle: () => this.toggleTask(task.id),
            onDelete: () => this.deleteTask(task.id),
            onCyclePriority: () => this.cyclePriority(task.id),
        })));
    },

    renderFooter(tasks) {
        if (tasks.length === 0) return null;

        const pending = tasks.filter(task => !task.done).length;
        const hasCompleted = pending < tasks.length;

        return h('div', { className: 'toolbar todo__footer' },
            h('span', {}, plural(pending, 'pendiente', 'pendientes')),
            hasCompleted && h('button', { className: 'app-button', onClick: () => this.clearCompleted() }, 'Borrar completadas')
        );
    },
};

/**
 * Fila de una tarea (prioridad + casilla + texto + fecha + botón borrar).
 * Está fuera de TodoApp porque el calendario también la usa.
 *   options.onToggle        → al marcar/desmarcar
 *   options.onDelete        → al borrar (si no se pasa, no se muestra el botón)
 *   options.onCyclePriority → al tocar el punto de prioridad
 *   options.showDate        → mostrar la etiqueta de fecha (por defecto sí)
 */
function renderTaskRow(task, { onToggle, onDelete = null, onCyclePriority, showDate = true }) {
    const priority = Tasks.priorityOf(task);
    const priorityLabel = `Prioridad ${Tasks.priorities[priority].label.toLowerCase()}. Toca para cambiarla.`;
    const priorityDot = h('button', {
        className: `priority-dot priority-dot--${priority}`,
        title: priorityLabel,
        'aria-label': priorityLabel,
        onClick: onCyclePriority,
    });

    let dueBadge = null;
    if (showDate && task.dueDate) {
        const days = daysFromToday(task.dueDate);
        const classes = ['due-badge'];
        if (!task.done && days < 0) classes.push('due-badge--overdue');
        if (!task.done && days === 0) classes.push('due-badge--today');
        dueBadge = h('span', { className: classes.join(' ') }, describeDueDate(task.dueDate));
    }

    const rowClasses = ['list-row', `list-row--priority-${priority}`];
    if (task.done) rowClasses.push('list-row--done');

    return h('li', { className: rowClasses.join(' ') },
        priorityDot,
        h('label', { className: 'list-row__text todo__label' },
            h('input', { type: 'checkbox', checked: task.done, onChange: onToggle }),
            h('span', { className: 'todo__text' }, task.text)
        ),
        dueBadge,
        onDelete && h('button', { className: 'icon-button', 'aria-label': 'Borrar tarea', onClick: onDelete }, '✕')
    );
}
