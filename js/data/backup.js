// =============================================================
// RESPALDO DE DATOS
// Exporta todos los datos de la app (notas, tareas, eventos,
// pomodoros y ajustes) a un archivo .json, y los restaura desde él.
//
// Formato del archivo:
//   { format, version, exportedAt, data: { "<clave>": <valor>, ... } }
// =============================================================

const Backup = {
    keyPrefix: 'vn-task-manager.', // todas las claves de la app empiezan así
    format: 'vn-task-manager-backup',
    version: 1,

    /** Reúne todos los datos guardados de la app. */
    collect() {
        const data = {};
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.startsWith(this.keyPrefix)) data[key] = Store.load(key, null);
            }
        } catch (error) {
            console.warn('No se pudieron leer los datos para el respaldo:', error);
        }
        return data;
    },

    /** Descarga un archivo .json con todos los datos. */
    exportToFile() {
        const backup = {
            format: this.format,
            version: this.version,
            exportedAt: new Date().toISOString(),
            data: this.collect(),
        };

        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = h('a', { href: url, download: `respaldo-vn-task-manager-${toDateKey(new Date())}.json` });

        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    },

    /**
     * Lee un archivo de respaldo y REEMPLAZA los datos actuales con los del archivo.
     * Lanza un error con un mensaje claro si el archivo no es válido.
     * Devuelve cuántos grupos de datos se restauraron.
     */
    async importFromFile(file) {
        let backup;
        try {
            backup = JSON.parse(await file.text());
        } catch {
            throw new Error('El archivo no es un respaldo válido.');
        }

        const isValid = backup
            && backup.format === this.format
            && backup.data
            && typeof backup.data === 'object';
        if (!isValid) {
            throw new Error('Este archivo no es un respaldo de esta app.');
        }

        // Solo se aceptan claves de esta app (por seguridad, se ignora cualquier otra)
        const entries = Object.entries(backup.data).filter(([key]) => key.startsWith(this.keyPrefix));

        this.clearAll();
        entries.forEach(([key, value]) => Store.save(key, value));
        return entries.length;
    },

    /** Borra todos los datos de la app (se usa antes de restaurar). */
    clearAll() {
        try {
            Object.keys(this.collect()).forEach(key => localStorage.removeItem(key));
        } catch (error) {
            console.warn('No se pudieron borrar los datos:', error);
        }
    },
};
