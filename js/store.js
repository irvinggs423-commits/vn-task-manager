// =============================================================
// ALMACENAMIENTO
// Guarda y lee datos del navegador (localStorage) en formato JSON.
// Si el navegador bloquea el almacenamiento, la app sigue funcionando
// (solo que los datos no se conservan al recargar).
// =============================================================

const Store = {
    load(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (error) {
            console.warn(`No se pudo leer "${key}":`, error);
            return fallback;
        }
    },

    save(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.warn(`No se pudo guardar "${key}":`, error);
        }
    },
};
