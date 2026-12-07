// =============================================================
// BLOC DE NOTAS
// Dos vistas: la lista de notas (con buscador) y el editor de una nota.
// Las notas se guardan automáticamente mientras se escribe.
// =============================================================

const NotesApp = {
    title: 'Bloc de notas',
    greeting: 'Aquí puedes anotar tus ideas. Se guardan solas mientras escribes.',
    storageKey: 'vn-task-manager.notes',

    notes: [],          // [{ id, title, body, updatedAt }]
    editingId: null,    // id de la nota abierta en el editor (null = vista de lista)
    searchQuery: '',    // texto del buscador (se conserva al entrar y salir del editor)
    container: null,

    // ---------- Ciclo de vida ----------

    mount(container) {
        this.container = container;
        this.notes = Store.load(this.storageKey, []);
        this.editingId = null;
        this.searchQuery = '';
        this.render();
    },

    unmount() {
        this.removeIfEmpty(this.editingId);
        this.editingId = null;
    },

    // ---------- Datos ----------

    save() {
        Store.save(this.storageKey, this.notes);
    },

    findNote(id) {
        return this.notes.find(note => note.id === id);
    },

    createNote() {
        const note = { id: createId(), title: '', body: '', updatedAt: Date.now() };
        this.notes.unshift(note);
        this.save();
        this.openEditor(note.id);
    },

    updateNote(id, changes) {
        const note = this.findNote(id);
        if (!note) return;
        Object.assign(note, changes, { updatedAt: Date.now() });
        this.save();
    },

    deleteNote(id) {
        if (!confirm('¿Borrar esta nota?')) return;
        this.notes = this.notes.filter(note => note.id !== id);
        this.save();
        this.editingId = null;
        this.render();
        Dialogue.say(Companion.noteDeleted());
    },

    /** Evita que se acumulen notas vacías al salir del editor sin escribir. */
    removeIfEmpty(id) {
        const note = this.findNote(id);
        if (note && !note.title.trim() && !note.body.trim()) {
            this.notes = this.notes.filter(n => n.id !== id);
            this.save();
        }
    },

    // ---------- Navegación ----------

    openEditor(id) {
        this.editingId = id;
        this.render();
    },

    closeEditor() {
        this.removeIfEmpty(this.editingId);
        this.editingId = null;
        this.render();
    },

    // ---------- Vistas ----------

    render() {
        const view = this.editingId ? this.renderEditor() : this.renderList();
        this.container.replaceChildren(view);
    },

    renderList() {
        const sortedNotes = [...this.notes].sort((a, b) => b.updatedAt - a.updatedAt);

        // Los resultados viven en su propio contenedor: al escribir en el buscador
        // solo se redibuja esta parte, así el campo de búsqueda no pierde el foco.
        const results = h('div', { className: 'notes__results' });
        const searchInput = h('input', {
            className: 'app-input notes__search',
            type: 'search',
            placeholder: '🔍 Buscar en tus notas...',
            value: this.searchQuery,
            onInput: (event) => {
                this.searchQuery = event.target.value;
                this.renderResults(results, sortedNotes);
            },
        });

        this.renderResults(results, sortedNotes);

        return h('div', { className: 'notes' },
            h('button', {
                className: 'app-button app-button--primary app-button--full',
                onClick: () => this.createNote(),
            }, '+ Nueva nota'),
            sortedNotes.length > 0 && searchInput,
            results
        );
    },

    renderResults(container, notes) {
        const matches = this.filterNotes(notes, this.searchQuery);
        let content;

        if (notes.length === 0) {
            content = h('p', { className: 'empty-state' }, 'Todavía no tienes notas.');
        } else if (matches.length === 0) {
            content = h('p', { className: 'empty-state' }, `No encontré notas con "${this.searchQuery.trim()}".`);
        } else {
            content = h('ul', { className: 'item-list' }, matches.map(note => this.renderNoteCard(note)));
        }

        container.replaceChildren(content);
    },

    /** Busca en título y contenido, sin importar mayúsculas ni acentos. */
    filterNotes(notes, query) {
        const cleanQuery = normalizeText(query.trim());
        if (!cleanQuery) return notes;

        return notes.filter(note =>
            normalizeText(`${note.title} ${note.body}`).includes(cleanQuery)
        );
    },

    renderNoteCard(note) {
        const firstLine = note.body.trim().split('\n')[0];

        return h('li', {},
            h('button', { className: 'note-card', onClick: () => this.openEditor(note.id) },
                h('strong', { className: 'note-card__title' }, note.title.trim() || 'Sin título'),
                h('span', { className: 'note-card__preview' }, firstLine || 'Nota vacía'),
                h('span', { className: 'note-card__date' }, formatDateTime(note.updatedAt))
            )
        );
    },

    renderEditor() {
        const note = this.findNote(this.editingId);

        const titleInput = h('input', {
            className: 'app-input note-editor__title',
            type: 'text',
            placeholder: 'Título',
            value: note.title,
            onInput: (event) => this.updateNote(note.id, { title: event.target.value }),
        });

        const bodyInput = h('textarea', {
            className: 'app-input note-editor__body',
            placeholder: 'Escribe aquí...',
            value: note.body,
            onInput: (event) => this.updateNote(note.id, { body: event.target.value }),
        });

        // Si la nota es nueva, el cursor empieza en el título
        if (!note.title && !note.body) setTimeout(() => titleInput.focus(), 0);

        return h('div', { className: 'note-editor' },
            h('div', { className: 'toolbar' },
                h('button', { className: 'app-button', onClick: () => this.closeEditor() }, '← Notas'),
                h('button', { className: 'app-button app-button--danger', onClick: () => this.deleteNote(note.id) }, 'Borrar')
            ),
            titleInput,
            bodyInput
        );
    },
};
