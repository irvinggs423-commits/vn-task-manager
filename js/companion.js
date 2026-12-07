// =============================================================
// PERSONAJE (COMPAÑERA)
// Todo lo que dice el personaje según lo que pasa en la app.
//
// - PHRASES guarda varias versiones de cada mensaje; Companion.pick()
//   elige una al azar sin repetir la anterior.
// - Las frases pueden ser texto fijo o funciones que reciben datos
//   (por ejemplo, la racha de un hábito).
// - Para agregar frases nuevas, basta con añadirlas a la lista.
// =============================================================

const PHRASES = {
    // ---------- Saludo inicial (según la hora) ----------
    greetingMorning: [
        '¡Buenos días!',
        '¡Buenos días! ¿Ya desayunaste?',
        '¡Buen día! Hoy puede ser un gran día.',
    ],
    greetingAfternoon: [
        '¡Buenas tardes!',
        '¡Buenas tardes! ¿Cómo va tu día?',
        '¡Hola de nuevo! Ya es por la tarde.',
    ],
    greetingEvening: [
        '¡Buenas noches!',
        '¡Buenas noches! ¿Qué tal estuvo tu día?',
        'Ya es de noche. ¡Qué bueno verte!',
    ],
    greetingLateNight: [
        '¿Todavía despierto? Ya es muy tarde...',
        'Son altas horas de la noche. No te desveles mucho, ¿sí?',
        'Ya es de madrugada... ¿todavía trabajando?',
    ],

    askHelp: [
        '¿En qué te ayudo?',
        '¿Qué hacemos ahora?',
        '¿Por dónde empezamos?',
    ],
    askHelpLateNight: [
        '¿Qué necesitas antes de ir a dormir?',
        'Hagamos algo rápido y a descansar, ¿va?',
    ],

    // ---------- Volver al menú ----------
    back: [
        '¿Algo más en lo que te pueda ayudar?',
        '¿Qué más hacemos?',
        'Aquí sigo. ¿Qué sigue?',
        '¿Necesitas algo más?',
    ],
    backLateNight: [
        '¿Algo más? Recuerda que dormir también es productivo.',
        '¿Ya terminaste? Deberías descansar un poco.',
    ],

    // ---------- Tareas ----------
    taskCompleted: [
        '¡Bien hecho! Una tarea menos.',
        '¡Tachada! Vas muy bien.',
        '¡Eso es! Sigue así.',
        'Una menos en la lista. ¡Excelente!',
        '¡Listo! Me encanta verte avanzar.',
    ],
    allTasksCompleted: [
        '¡Terminaste todas tus tareas! Excelente trabajo.',
        '¡Lista vacía! Te mereces un descanso.',
        '¡No queda ninguna tarea pendiente! Eres increíble.',
    ],
    taskAddedForDay: [
        'Agregué la tarea para ese día. También la verás en tu To-Do List.',
        'Tarea anotada para ese día. Ya aparece en tu lista.',
    ],

    // ---------- Calendario ----------
    eventAdded: [
        '¡Anotado! No dejaré que se te olvide.',
        'Listo, ya está en el calendario.',
        'Guardado. Yo te lo recuerdo.',
    ],

    // ---------- Notas ----------
    noteDeleted: [
        'Listo, borré la nota.',
        'Nota eliminada.',
    ],

    // ---------- Hábitos ----------
    habitAdded: [
        (name) => `¡Nuevo hábito: "${name}"! Yo te ayudo a no olvidarlo.`,
        (name) => `"${name}" agregado. ¡A construir esa racha!`,
    ],
    habitDone: [
        '¡Bien! Hoy cuenta para tu hábito.',
        '¡Marcado! Un día más.',
        '¡Así se hace! Constancia es la clave.',
    ],
    habitStreak: [
        (streak) => `¡Llevas ${streak} días seguidos! No rompas la racha.`,
        (streak) => `¡${streak} días seguidos! Vas increíble.`,
        (streak) => `Racha de ${streak} días. ¡Sigue así!`,
    ],
    allHabitsDone: [
        '¡Cumpliste todos tus hábitos de hoy! Así se hace.',
        '¡Todos los hábitos del día listos! Estoy muy orgullosa.',
    ],

    // ---------- Pomodoro ----------
    pomodoroShortBreak: [
        (minutes) => `¡Terminaste un pomodoro! Toma un descanso de ${minutes} minutos.`,
        (minutes) => `¡Tiempo! Estira las piernas ${minutes} minutos.`,
        (minutes) => `¡Buen trabajo! Descansa ${minutes} minutos, te lo ganaste.`,
    ],
    pomodoroLongBreak: [
        (minutes) => `¡Completaste un ciclo entero! Te ganaste un descanso largo de ${minutes} minutos.`,
        (minutes) => `¡Cuatro pomodoros! Descansa ${minutes} minutos, de verdad.`,
    ],
    pomodoroBreakOver: [
        'Se acabó el descanso. ¿Listo para otra ronda?',
        '¡De vuelta al trabajo! Tú puedes.',
        'Descanso terminado. ¡Vamos por otro pomodoro!',
    ],

    // ---------- Ajustes ----------
    textSpeedDemo: [
        'Así es como escribiré con esta velocidad. ¿Te gusta?',
        '¿Qué tal esta velocidad? Puedes cambiarla cuando quieras.',
    ],
    backupRestored: [
        '¡Listo! Recuperé todos tus datos del respaldo.',
    ],
    // ---------- Batería ----------
    batteryLow: [
        (percent) => `Tu teléfono tiene ${percent}% de batería. ¡Conéctalo antes de que se apague!`,
        (percent) => `Ojo: solo queda ${percent}% de batería. ¿Tienes el cargador cerca?`,
        (percent) => `La batería está en ${percent}%... no quiero desaparecer, ¡conéctame pronto!`,
    ],
    batteryCritical: [
        (percent) => `¡Solo ${percent}% de batería! Conéctalo ya o nos quedaremos a oscuras.`,
        (percent) => `¡${percent}%! Esto es una emergencia: ¡el cargador, rápido!`,
    ],
    batteryWelcomeNote: [
        (percent) => `Por cierto, tu batería está en ${percent}%; no olvides cargarla.`,
        (percent) => `Ah, y tu teléfono tiene ${percent}% de batería. ¡Conéctalo cuando puedas!`,
    ],
    batteryCharging: [
        '¡Gracias por conectar el cargador! Ya me siento con más energía.',
        '¡Cargando! Así seguimos trabajando sin preocupaciones.',
    ],

    appInstalled: [
        '¡Ya estoy en tu pantalla de inicio! Ahí te espero.',
        '¡App instalada! Ahora puedes abrirme cuando quieras, incluso sin internet.',
    ],
};

const Companion = {
    lastPicked: {}, // última frase elegida de cada lista (para no repetirla)

    /**
     * Elige una frase al azar de PHRASES[key], distinta a la última vez.
     * Los argumentos extra se pasan a las frases que son funciones.
     */
    pick(key, ...args) {
        const options = PHRASES[key];
        let index = Math.floor(Math.random() * options.length);

        if (options.length > 1 && index === this.lastPicked[key]) {
            index = (index + 1) % options.length;
        }
        this.lastPicked[key] = index;

        const phrase = options[index];
        return typeof phrase === 'function' ? phrase(...args) : phrase;
    },

    /** 'morning' (5–11 h), 'afternoon' (12–18 h), 'evening' (19–23 h) o 'lateNight' (0–4 h). */
    timeOfDay() {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) return 'morning';
        if (hour >= 12 && hour < 19) return 'afternoon';
        if (hour >= 19) return 'evening';
        return 'lateNight';
    },

    isLateNight() {
        return this.timeOfDay() === 'lateNight';
    },

    // ---------- Saludo y menú ----------

    /** Saludo inicial: según la hora + resumen del día + pregunta. */
    welcome() {
        const greetingKeys = {
            morning: 'greetingMorning',
            afternoon: 'greetingAfternoon',
            evening: 'greetingEvening',
            lateNight: 'greetingLateNight',
        };
        const greeting = this.pick(greetingKeys[this.timeOfDay()]);
        const question = this.pick(this.isLateNight() ? 'askHelpLateNight' : 'askHelp');

        const batteryNote = DeviceStatus.isLow() ? this.pick('batteryWelcomeNote', DeviceStatus.percent()) : '';

        return [greeting, this.dailySummary(), batteryNote, question].filter(Boolean).join(' ');
    },

    /** Al volver al menú principal. */
    back() {
        return this.pick(this.isLateNight() ? 'backLateNight' : 'back');
    },

    // ---------- Resumen del día ----------

    /** Ej.: "Hoy tienes 2 tareas pendientes y 1 evento: Dentista. Te faltan 2 hábitos por marcar." */
    dailySummary() {
        const agenda = this.agendaSummary();
        const habits = this.habitsSummary();
        return [agenda, habits].filter(Boolean).join(' ');
    },

    /** Tareas, eventos y atrasos de hoy. */
    agendaSummary() {
        const todayKey = toDateKey(new Date());
        const tasksToday = Tasks.pending().filter(task => task.dueDate === todayKey);
        const overdueTasks = Tasks.overdue(todayKey);
        const eventsToday = Events.on(todayKey);

        if (tasksToday.length === 0 && overdueTasks.length === 0 && eventsToday.length === 0) {
            return 'Hoy tu agenda está libre.';
        }

        const parts = [];
        if (tasksToday.length > 0) {
            parts.push(plural(tasksToday.length, 'tarea pendiente', 'tareas pendientes'));
        }
        if (eventsToday.length > 0) {
            const count = plural(eventsToday.length, 'evento', 'eventos');
            // Si son pocos eventos, los nombra; si son muchos, solo los cuenta
            const describe = (event) => (event.time ? `${event.text} a las ${event.time}` : event.text);
            const names = eventsToday.length <= 2 ? `: ${eventsToday.map(describe).join(' y ')}` : '';
            parts.push(count + names);
        }

        let summary = parts.length > 0 ? `Hoy tienes ${parts.join(' y ')}.` : '';

        if (overdueTasks.length === 1) {
            summary += ' Ojo: tienes 1 tarea atrasada.';
        } else if (overdueTasks.length > 1) {
            summary += ` Ojo: tienes ${overdueTasks.length} tareas atrasadas.`;
        }

        return summary.trim();
    },

    /** Hábitos que faltan por marcar hoy (vacío si no hay hábitos o ya están todos). */
    habitsSummary() {
        const pending = Habits.pendingToday().length;
        if (pending === 0) return '';
        return pending === 1
            ? 'Te falta 1 hábito por marcar.'
            : `Te faltan ${pending} hábitos por marcar.`;
    },

    // ---------- Reacciones ----------

    /** Felicitación al completar una tarea. */
    taskCompleted() {
        return this.pick(Tasks.pending().length === 0 ? 'allTasksCompleted' : 'taskCompleted');
    },

    taskAddedForDay() {
        return this.pick('taskAddedForDay');
    },

    eventAdded() {
        return this.pick('eventAdded');
    },

    noteDeleted() {
        return this.pick('noteDeleted');
    },

    habitAdded(name) {
        return this.pick('habitAdded', name);
    },

    /** Al marcar un hábito del día de hoy. */
    habitDone(streak, allDoneToday) {
        if (allDoneToday) return this.pick('allHabitsDone');
        if (streak > 1) return this.pick('habitStreak', streak);
        return this.pick('habitDone');
    },

    /** Aviso cuando termina un bloque del Pomodoro. */
    pomodoroFinished(finishedMode, nextMode, nextMinutes) {
        if (finishedMode !== 'work') return this.pick('pomodoroBreakOver');
        if (nextMode === 'longBreak') return this.pick('pomodoroLongBreak', nextMinutes);
        return this.pick('pomodoroShortBreak', nextMinutes);
    },

    /** Saludo de la pantalla de estadísticas. */
    weeklyStats(tasks, pomodoros) {
        if (tasks === 0 && pomodoros === 0) {
            return 'Todavía no hay actividad esta semana. ¡Completa una tarea o un pomodoro para empezar!';
        }
        return `Esta semana completaste ${plural(tasks, 'tarea', 'tareas')} y ${plural(pomodoros, 'pomodoro', 'pomodoros')}. ¡Sigue así!`;
    },

    textSpeedDemo() {
        return this.pick('textSpeedDemo');
    },

    backupRestored() {
        return this.pick('backupRestored');
    },

    /** Aviso de batería baja (más urgente con 5% o menos). */
    batteryLow(percent) {
        return this.pick(percent <= 5 ? 'batteryCritical' : 'batteryLow', percent);
    },

    batteryCharging() {
        return this.pick('batteryCharging');
    },

    appInstalled() {
        return this.pick('appInstalled');
    },
};
