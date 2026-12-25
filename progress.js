// Lectura y validación del progreso guardado. No usa el DOM para poder probarlo con Node.
globalThis.LinuxAcademyProgress = (() => {
    const { LEVEL_ORDER, commandData } = globalThis.LinuxAcademyData;

    // Solo índices que existen, sin repetir y en orden.
    function normalizeCompleted(completed) {
        return Object.fromEntries(LEVEL_ORDER.map((level) => {
            const list = Array.isArray(completed?.[level]) ? completed[level] : [];
            const valid = list.filter((index) => Number.isInteger(index) && index >= 0 && index < commandData[level].length);
            return [level, [...new Set(valid)].sort((a, b) => a - b)];
        }));
    }

    function normalizeFlags(flags) {
        const isFlag = (flag) => typeof flag === 'string' && /^FLAG_[A-Za-z0-9]{5}$/.test(flag);
        return Object.fromEntries(LEVEL_ORDER.filter((level) => isFlag(flags?.[level])).map((level) => [level, flags[level]]));
    }

    // Deja un progreso coherente aunque el archivo esté incompleto o modificado a mano.
    function normalizeProgress(progress) {
        const completedCommands = normalizeCompleted(progress?.completedCommands);
        const isFinished = (level) => completedCommands[level].length === commandData[level].length;
        const levelFlags = normalizeFlags(progress?.levelFlags);
        const saved = Array.isArray(progress?.unlockedLevels) ? progress.unlockedLevels : [];

        // Un nivel solo puede estar abierto si el anterior está terminado.
        const unlockedLevels = ['basic'];
        for (let i = 1; i < LEVEL_ORDER.length; i++) {
            if (!saved.includes(LEVEL_ORDER[i]) || !isFinished(LEVEL_ORDER[i - 1])) {
                break;
            }
            unlockedLevels.push(LEVEL_ORDER[i]);
        }

        return {
            completedCommands,
            levelFlags,
            unlockedLevels,
            earnedFlags: LEVEL_ORDER.filter((level) => isFinished(level) && levelFlags[level]).map((level) => levelFlags[level]),
            currentLevel: unlockedLevels.includes(progress?.currentLevel) ? progress.currentLevel : 'basic'
        };
    }

    // Admite las copias actuales y las firmadas de la versión 2.0.
    function parseBackup(text) {
        let parsed;
        try {
            parsed = JSON.parse(text);
        } catch {
            throw new Error('El archivo no es un JSON válido.');
        }

        const progress = parsed?.payload ?? parsed;
        if (!progress?.completedCommands || typeof progress.completedCommands !== 'object') {
            throw new Error('El archivo no es una copia de progreso de Linux Academy.');
        }

        return normalizeProgress(progress);
    }

    return { normalizeProgress, parseBackup };
})();
