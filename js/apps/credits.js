// =============================================================
// CRÉDITOS
// Autores y fuentes de los recursos gráficos que usa la app.
// Se abre desde Ajustes → Créditos.
//
// Para completar o corregir un crédito, edita la lista CREDITS.
// Los campos que valen null se muestran como "Por confirmar".
//   name       → qué recurso es
//   author     → quién lo hizo
//   source     → { label, url } de dónde se descargó
//   license    → (opcional) { label, url } solo si el recurso tiene una
//                licencia formal; si no se indica, no se muestra "Uso"
//   notes      → aclaraciones (por ejemplo, cambios que se le hicieron)
// =============================================================

const CREDITS = [
    {
        category: 'Fondos',
        items: [
            {
                name: 'Habitación (FREE_BG_2)',
                author: 'dicortesia',
                source: { label: 'Free Backgrounds Set — itch.io', url: 'https://dicortesia.itch.io/free-backgrounds' },
                license: { label: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/deed.es' },
                notes: 'Convertida de PNG a JPEG para reducir su peso.',
            },
            {
                name: 'Salón al atardecer (Classroom_05_evening)',
                author: 'Uncle Mugen (Studio Mugenjohncel)',
                source: { label: "Uncle Mugen's Free VN Resources — Lemma Soft Forums", url: 'https://lemmasoft.renai.us/forums/viewtopic.php?t=17302' },
                notes: 'Recomprimida en JPEG para reducir su peso.',
            },
        ],
    },
    {
        category: 'Cajas de diálogo',
        items: [
            {
                name: 'Nature-themed Dialogue Boxes (Naturaleza, Floreciente, Victoriano, Verano-Otoño, Invierno)',
                author: 'ppppantsu',
                source: { label: 'ppppantsu: Dialogue Boxes', url: 'https://ppppantsu.blogspot.com/p/dialogue-boxes.html' },
                notes: 'La app usa texturas generadas a partir del patrón central de cada diseño.',
            },
        ],
    },
    {
        category: 'Personaje',
        items: [
            {
                name: 'Eileen (Eileen Sprite Template)',
                author: 'Uncle Mugen (Studio Mugenjohncel)',
                source: { label: "Uncle Mugen's Free Resources — Character Sprite", url: 'https://studiomugenjohncel.wordpress.com/2011/02/10/uncle-mugens-free-resources-character-sprite/' },
                notes: 'También se usa, recortado sobre un fondo rosa, como ícono de la app.',
            },
        ],
    },
];

const CreditsApp = {
    title: 'Créditos',
    greeting: 'Estas son las personas que hicieron posibles mis gráficos. ¡Gracias a todas!',
    repositoryUrl: 'https://github.com/irvinggs423-commits/vn-task-manager',

    container: null,

    mount(container) {
        this.container = container;
        this.render();
    },

    // ---------- Vistas ----------

    render() {
        this.container.replaceChildren(
            h('div', { className: 'credits' },
                CREDITS.map(group =>
                    h('section', { className: 'credits__section' },
                        h('h2', { className: 'panel-subtitle' }, group.category),
                        h('ul', { className: 'credits__list' }, group.items.map(item => this.renderItem(item)))
                    )
                ),
                h('p', { className: 'credits__footer' },
                    '¿Eres autor de alguno de estos recursos y quieres corregir tu crédito? Escríbenos en ',
                    this.renderLink({ label: 'el repositorio del proyecto', url: this.repositoryUrl }),
                    '.'
                )
            )
        );
    },

    renderItem(item) {
        return h('li', { className: 'credit-card' },
            h('strong', { className: 'credit-card__name' }, item.name),
            h('dl', { className: 'credit-card__details' },
                this.renderDetail('Autor', item.author),
                this.renderDetail('Fuente', item.source && this.renderLink(item.source)),
                // "Uso" solo aparece si el recurso tiene una licencia formal
                item.license && this.renderDetail('Uso', this.renderLink(item.license))
            ),
            item.notes && h('p', { className: 'credit-card__notes' }, item.notes)
        );
    },

    /** Una fila "Etiqueta: valor"; si no hay valor, muestra "Por confirmar". */
    renderDetail(label, value) {
        return [
            h('dt', {}, label),
            value
                ? h('dd', {}, value)
                : h('dd', { className: 'credit-card__missing' }, 'Por confirmar'),
        ];
    },

    /** Enlace que se abre en otra pestaña; si no hay url, solo el texto. */
    renderLink({ label, url }) {
        if (!url) return label;
        return h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, label);
    },
};
