const { LEVEL_ORDER, commandData, createLevelsConfig, generateFlag } = window.LinuxAcademyData;

const STORAGE_KEY = 'linuxTerminalProgress';
const SIGNING_KEY_STORAGE = 'linuxTerminalSigningKey';
const LEVELS_CONFIG = createLevelsConfig();
const textEncoder = new TextEncoder();

const state = {
    currentLevel: 'basic',
    currentCommandIndex: 0,
    commandHistory: [],
    historyIndex: -1,
    completedCommands: {
        basic: [],
        intermediate: [],
        advanced: []
    },
    unlockedLevels: ['basic'],
    earnedFlags: []
};

const elements = {};

document.addEventListener('DOMContentLoaded', () => {
    cacheDom();
    bindEvents();
    loadProgress();

    setTimeout(() => {
        elements.instructionsModal.classList.remove('hide');
    }, 400);
});

function cacheDom() {
    [
        'intro-screen', 'app-container', 'start-btn', 'open-instructions-btn', 'terminal-input', 'terminal-output',
        'command-title', 'command-description', 'task-description', 'hint-btn', 'hint-text', 'hint-container',
        'command-counter', 'level-selector', 'progress-text', 'flags-container', 'submit-flag-btn', 'flag-modal',
        'flag-input', 'verify-flag-btn', 'close-flag-btn', 'flag-message', 'show-commands-list', 'commands-list-modal',
        'close-commands-list', 'command-list-content', 'instructions-modal', 'close-instructions', 'prompt',
        'level-badge', 'completed-count', 'pending-count', 'progress-fill', 'progress-percent', 'next-unlock-text',
        'command-chip', 'command-example', 'lesson-level-tag', 'feedback-panel', 'reset-progress-btn', 'cancel-reset-btn',
        'confirm-reset-btn', 'reset-modal', 'reset-message', 'export-progress-btn', 'import-progress-btn',
        'import-progress-input'
    ].forEach((id) => {
        const key = id.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
        elements[key] = document.getElementById(id);
    });
}

function bindEvents() {
    elements.startBtn.addEventListener('click', startApp);
    elements.openInstructionsBtn.addEventListener('click', () => elements.instructionsModal.classList.remove('hide'));
    elements.terminalInput.addEventListener('keydown', handleTerminalInput);
    elements.hintBtn.addEventListener('click', toggleHint);
    elements.submitFlagBtn.addEventListener('click', showFlagModal);
    elements.verifyFlagBtn.addEventListener('click', verifyFlag);
    elements.closeFlagBtn.addEventListener('click', hideFlagModal);
    elements.showCommandsList.addEventListener('click', showCommandsList);
    elements.closeCommandsList.addEventListener('click', hideCommandsList);
    elements.closeInstructions.addEventListener('click', hideInstructions);
    elements.resetProgressBtn.addEventListener('click', showResetModal);
    elements.cancelResetBtn.addEventListener('click', hideResetModal);
    elements.confirmResetBtn.addEventListener('click', confirmReset);
    elements.exportProgressBtn.addEventListener('click', exportProgress);
    elements.importProgressBtn.addEventListener('click', () => elements.importProgressInput.click());
    elements.importProgressInput.addEventListener('change', importProgress);
}

function startApp() {
    elements.introScreen.classList.add('hide');
    elements.appContainer.classList.remove('hide');
    clearTerminal();

    if (!state.unlockedLevels.includes(state.currentLevel)) {
        state.currentLevel = 'basic';
    }

    initializeLevel(state.currentLevel);
}

function initializeLevel(level) {
    const previousLevel = state.currentLevel;
    state.currentLevel = level;
    state.currentCommandIndex = getNextCommandIndex(level);
    resetPromptForLevel(level);
    updateLevelSelector();
    showCurrentCommand();
    updateProgress();
    setFeedback('info', 'Escribe el comando en la terminal para completar el reto actual.');

    if (!elements.terminalOutput.textContent.trim()) {
        showTerminalIntro(level);
    } else if (previousLevel !== level) {
        addToTerminalOutput(`Nivel ${LEVELS_CONFIG[level].name}. Escribe el comando del reto.`);
    }

    elements.terminalInput.focus();
}

function getNextCommandIndex(level) {
    const completedSet = new Set(state.completedCommands[level]);
    const nextIndex = commandData[level].findIndex((_, index) => !completedSet.has(index));
    return nextIndex === -1 ? commandData[level].length - 1 : nextIndex;
}

function getCurrentCommand() {
    return commandData[state.currentLevel][state.currentCommandIndex];
}

function showCurrentCommand() {
    const command = getCurrentCommand();
    if (!command) {
        return;
    }

    elements.commandTitle.textContent = command.title;
    elements.commandDescription.textContent = command.description;
    elements.taskDescription.textContent = command.task;
    elements.hintText.textContent = command.hint;
    elements.commandCounter.textContent = `Comando ${state.currentCommandIndex + 1} de ${commandData[state.currentLevel].length}`;
    elements.commandChip.textContent = command.command;
    elements.commandExample.textContent = extractExampleFromHint(command.hint) || command.command;
    elements.levelBadge.textContent = `Nivel ${LEVELS_CONFIG[state.currentLevel].name}`;
    elements.lessonLevelTag.textContent = `Nivel ${LEVELS_CONFIG[state.currentLevel].name}`;
    elements.hintContainer.classList.add('hide');
}

function extractExampleFromHint(hint) {
    const match = hint.match(/Escribe '(.+)' y presiona Enter\./);
    return match ? match[1] : '';
}

function handleTerminalInput(event) {
    if (event.key === 'ArrowUp') {
        event.preventDefault();
        navigateHistory(-1);
        return;
    }

    if (event.key === 'ArrowDown') {
        event.preventDefault();
        navigateHistory(1);
        return;
    }

    if (event.key !== 'Enter') {
        return;
    }

    const input = elements.terminalInput.value.trim();
    elements.terminalInput.value = '';

    if (!input) {
        return;
    }

    pushCommandToHistory(input);
    addToTerminalOutput(`${elements.prompt.textContent} ${input}`);

    if (input.toLowerCase() === 'help') {
        showHelp();
        return;
    }

    if (input.toLowerCase() === 'clear') {
        clearTerminal();
        setFeedback('info', 'Terminal limpiada. Continúa con el reto actual.');
        return;
    }

    checkCommand(input);
}

function pushCommandToHistory(input) {
    if (!input) {
        return;
    }

    const lastCommand = state.commandHistory[state.commandHistory.length - 1];
    if (lastCommand !== input) {
        state.commandHistory.push(input);
    }

    state.historyIndex = state.commandHistory.length;
}

function navigateHistory(direction) {
    if (!state.commandHistory.length) {
        return;
    }

    const nextIndex = state.historyIndex + direction;

    if (nextIndex < 0) {
        state.historyIndex = 0;
    } else if (nextIndex >= state.commandHistory.length) {
        state.historyIndex = state.commandHistory.length;
        elements.terminalInput.value = '';
        return;
    } else {
        state.historyIndex = nextIndex;
    }

    elements.terminalInput.value = state.commandHistory[state.historyIndex] || '';
}

function checkCommand(input) {
    const currentCommand = getCurrentCommand();
    if (!currentCommand) {
        return;
    }

    if (!currentCommand.expectedCmd.test(input)) {
        addToTerminalOutput(`Error: comando incorrecto.\n${currentCommand.hint}`);
        setFeedback('error', 'Ese comando no coincide con el reto actual. Revisa la sintaxis sugerida o muestra la pista.');
        return;
    }

    if (currentCommand.output) {
        addToTerminalOutput(currentCommand.output);
    }

    if (currentCommand.onSuccess) {
        currentCommand.onSuccess();
    }

    markCommandAsCompleted();

    const completedCount = state.completedCommands[state.currentLevel].length;
    const totalCount = commandData[state.currentLevel].length;
    setFeedback('success', `Correcto. Has completado ${completedCount} de ${totalCount} comandos del nivel ${LEVELS_CONFIG[state.currentLevel].name}.`);

    window.setTimeout(() => {
        if (isLevelFinished(state.currentLevel)) {
            levelCompleted();
            return;
        }

        state.currentCommandIndex = getNextCommandIndex(state.currentLevel);
        showCurrentCommand();
        updateProgress();
    }, 700);
}

function markCommandAsCompleted() {
    const list = state.completedCommands[state.currentLevel];
    if (!list.includes(state.currentCommandIndex)) {
        list.push(state.currentCommandIndex);
        list.sort((a, b) => a - b);
        saveProgress();
    }
}

function isLevelFinished(level) {
    return state.completedCommands[level].length >= commandData[level].length;
}

function levelCompleted() {
    const levelConfig = LEVELS_CONFIG[state.currentLevel];

    if (!state.earnedFlags.includes(levelConfig.flag)) {
        state.earnedFlags.push(levelConfig.flag);
        saveProgress();
        showLevelCompleteModal(levelConfig);
    }

    updateProgress();
    showCurrentCommand();
}

function showLevelCompleteModal(levelConfig) {
    const modal = document.createElement('div');
    modal.className = 'level-complete-modal';
    modal.innerHTML = `
        <div class="level-complete-card">
            <h3>Nivel ${levelConfig.name} completado</h3>
            <p>Has terminado todos los retos del nivel. Esta es tu FLAG para desbloquear el siguiente:</p>
            <div class="flag-display">${levelConfig.flag}</div>
            <button class="modal-btn" id="continue-level-btn">Continuar</button>
        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('continue-level-btn').addEventListener('click', () => {
        modal.remove();
        showFlagModal();
    });
}

function updateLevelSelector() {
    elements.levelSelector.innerHTML = '';

    LEVEL_ORDER.forEach((level) => {
        const button = document.createElement('button');
        button.className = 'level-btn';
        button.textContent = LEVELS_CONFIG[level].name;

        if (level === state.currentLevel) {
            button.classList.add('active');
        }

        if (!state.unlockedLevels.includes(level)) {
            button.classList.add('locked');
        }

        button.addEventListener('click', () => {
            if (!state.unlockedLevels.includes(level)) {
                return;
            }

            initializeLevel(level);
        });

        elements.levelSelector.appendChild(button);
    });
}

function updateProgress() {
    const total = commandData[state.currentLevel].length;
    const completed = state.completedCommands[state.currentLevel].length;
    const pending = Math.max(total - completed, 0);
    const percent = Math.round((completed / total) * 100) || 0;

    elements.progressText.textContent = `Nivel ${LEVELS_CONFIG[state.currentLevel].name}: ${completed}/${total} comandos`;
    elements.completedCount.textContent = String(completed);
    elements.pendingCount.textContent = String(pending);
    elements.progressPercent.textContent = `${percent}%`;
    elements.progressFill.style.width = `${percent}%`;

    renderFlags();
    updateNextUnlockMessage();
}

function renderFlags() {
    elements.flagsContainer.innerHTML = '';

    LEVEL_ORDER.forEach((level) => {
        const flag = LEVELS_CONFIG[level].flag;
        const flagElement = document.createElement('span');
        flagElement.className = 'flag';
        const isEarned = state.earnedFlags.includes(flag);

        if (isEarned) {
            flagElement.classList.add('earned');
            flagElement.textContent = flag;
        } else {
            flagElement.classList.add('locked-flag');
            flagElement.textContent = 'FLAG pendiente';
        }

        elements.flagsContainer.appendChild(flagElement);
    });
}

function updateNextUnlockMessage() {
    const currentIndex = LEVEL_ORDER.indexOf(state.currentLevel);
    const currentProgress = state.completedCommands[state.currentLevel].length;
    const total = commandData[state.currentLevel].length;

    if (currentIndex === LEVEL_ORDER.length - 1) {
        elements.nextUnlockText.textContent = isLevelFinished(state.currentLevel)
            ? 'Has completado todos los niveles disponibles.'
            : 'Último nivel en curso. Completa todos los retos para cerrar la academia.';
        return;
    }

    const nextLevel = LEVEL_ORDER[currentIndex + 1];
    if (state.unlockedLevels.includes(nextLevel)) {
        elements.nextUnlockText.textContent = `El nivel ${LEVELS_CONFIG[nextLevel].name} ya está desbloqueado.`;
        return;
    }

    if (currentProgress >= total) {
        elements.nextUnlockText.textContent = `Nivel completado. Usa la FLAG para desbloquear el nivel ${LEVELS_CONFIG[nextLevel].name}.`;
        return;
    }

    elements.nextUnlockText.textContent = `Te faltan ${total - currentProgress} comandos para conseguir la FLAG de este nivel.`;
}

function toggleHint() {
    elements.hintContainer.classList.toggle('hide');
}

function setFeedback(type, message) {
    elements.feedbackPanel.className = `feedback-panel ${type}`;
    elements.feedbackPanel.textContent = message;
}

function addToTerminalOutput(text) {
    const currentText = elements.terminalOutput.textContent.trim();
    elements.terminalOutput.textContent = currentText ? `${currentText}\n${text}` : String(text);
    elements.terminalOutput.scrollTop = elements.terminalOutput.scrollHeight;
}

function clearTerminal() {
    elements.terminalOutput.textContent = '';
}

function showTerminalIntro(level) {
    if (level === 'basic' && state.completedCommands.basic.length === 0) {
        addToTerminalOutput('Terminal lista. Empieza con tu primer comando.');
        addToTerminalOutput("Consejo: mira la sintaxis sugerida y escribe la orden abajo.");
        return;
    }

    addToTerminalOutput(`Nivel ${LEVELS_CONFIG[level].name}. Terminal lista.`);
}

function showHelp() {
    addToTerminalOutput('Comandos disponibles: help, clear');
}

function toBase64(bytes) {
    let binary = '';

    bytes.forEach((byte) => {
        binary += String.fromCharCode(byte);
    });

    return btoa(binary);
}

function fromBase64(value) {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }

    return bytes;
}

function canonicalStringify(value) {
    if (Array.isArray(value)) {
        return `[${value.map(canonicalStringify).join(',')}]`;
    }

    if (value && typeof value === 'object') {
        return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalStringify(value[key])}`).join(',')}}`;
    }

    return JSON.stringify(value);
}

async function getSigningKey() {
    let storedKey = localStorage.getItem(SIGNING_KEY_STORAGE);

    if (!storedKey) {
        const rawKey = new Uint8Array(32);
        crypto.getRandomValues(rawKey);
        storedKey = toBase64(rawKey);
        localStorage.setItem(SIGNING_KEY_STORAGE, storedKey);
    }

    return crypto.subtle.importKey(
        'raw',
        fromBase64(storedKey),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify']
    );
}

async function signPayload(payload) {
    const signingKey = await getSigningKey();
    const payloadString = canonicalStringify(payload);
    const signature = await crypto.subtle.sign('HMAC', signingKey, textEncoder.encode(payloadString));

    return {
        payload,
        signature: toBase64(new Uint8Array(signature))
    };
}

async function verifySignedPayload(fileContent) {
    const parsed = JSON.parse(fileContent);

    if (!parsed || typeof parsed !== 'object' || !parsed.payload || !parsed.signature) {
        throw new Error('El archivo no tiene un formato de backup válido');
    }

    const signingKey = await getSigningKey();
    const payloadString = canonicalStringify(parsed.payload);
    const isValid = await crypto.subtle.verify(
        'HMAC',
        signingKey,
        fromBase64(parsed.signature),
        textEncoder.encode(payloadString)
    );

    if (!isValid) {
        throw new Error('El archivo ha sido modificado o no pertenece a este navegador');
    }

    return parsed.payload;
}

function getProgressSnapshot() {
    const earnedLevelFlags = {};

    LEVEL_ORDER.forEach((level) => {
        const flag = LEVELS_CONFIG[level].flag;
        if (state.earnedFlags.includes(flag)) {
            earnedLevelFlags[level] = flag;
        }
    });

    return {
        version: 2,
        currentLevel: state.currentLevel,
        completedCommands: state.completedCommands,
        unlockedLevels: state.unlockedLevels,
        earnedFlags: state.earnedFlags,
        levelFlags: earnedLevelFlags
    };
}

function deriveUnlockedLevelsFromProgress(earnedLevelFlags) {
    const unlockedLevels = ['basic'];

    if (earnedLevelFlags.basic) {
        unlockedLevels.push('intermediate');
    }

    if (earnedLevelFlags.intermediate) {
        unlockedLevels.push('advanced');
    }

    return unlockedLevels;
}

async function exportProgress() {
    const progress = getProgressSnapshot();
    const signedBackup = await signPayload(progress);
    const blob = new Blob([JSON.stringify(signedBackup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `linux-academy-progress-${date}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setFeedback('success', 'Progreso exportado correctamente. El archivo queda protegido frente a ediciones manuales y sirve para este navegador.');
}

function importProgress(event) {
    const [file] = event.target.files || [];
    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = async () => {
        try {
            const progress = await verifySignedPayload(reader.result);
            applyImportedProgress(progress);
            saveProgress();
            clearTerminal();
            initializeLevel(state.currentLevel);
            addToTerminalOutput('Progreso importado correctamente.');
            setFeedback('success', 'Progreso restaurado. Si el archivo hubiera sido editado, la importación se habría rechazado.');
        } catch (error) {
            console.error('Error importando progreso:', error);
            setFeedback('error', error.message || 'No se pudo importar el archivo de progreso.');
        } finally {
            elements.importProgressInput.value = '';
        }
    };

    reader.onerror = () => {
        setFeedback('error', 'No se pudo leer el archivo seleccionado.');
        elements.importProgressInput.value = '';
    };

    reader.readAsText(file);
}

function applyImportedProgress(progress) {
    if (!progress || typeof progress !== 'object') {
        throw new Error('Formato de progreso inválido');
    }

    const levelFlags = progress.levelFlags;
    if (!levelFlags || typeof levelFlags !== 'object') {
        throw new Error('Falta la estructura de flags del progreso');
    }

    state.completedCommands = normalizeCompleted(progress.completedCommands);

    LEVELS_CONFIG.basic.flag = levelFlags.basic || generateFlag();
    LEVELS_CONFIG.intermediate.flag = levelFlags.intermediate || generateFlag();
    LEVELS_CONFIG.advanced.flag = levelFlags.advanced || generateFlag();

    const trustedEarnedFlags = LEVEL_ORDER
        .filter((level) => state.completedCommands[level].length >= commandData[level].length && levelFlags[level])
        .map((level) => levelFlags[level]);

    state.earnedFlags = trustedEarnedFlags;
    state.unlockedLevels = deriveUnlockedLevelsFromProgress(levelFlags);
    state.currentLevel = LEVEL_ORDER.includes(progress.currentLevel) ? progress.currentLevel : 'basic';

    if (!state.unlockedLevels.includes(state.currentLevel)) {
        state.currentLevel = 'basic';
    }
}

function showFlagModal() {
    elements.flagModal.classList.remove('hide');
    elements.flagInput.focus();
}

function hideFlagModal() {
    elements.flagModal.classList.add('hide');
    elements.flagMessage.classList.add('hide');
    elements.flagInput.value = '';
    elements.terminalInput.focus();
}

function verifyFlag() {
    const inputFlag = elements.flagInput.value.trim();
    const currentIndex = LEVEL_ORDER.indexOf(state.currentLevel);

    if (currentIndex === LEVEL_ORDER.length - 1) {
        elements.flagMessage.textContent = 'Has completado todos los niveles. No hay más desbloqueos pendientes.';
        elements.flagMessage.className = 'flag-msg success';
        elements.flagMessage.classList.remove('hide');
        return;
    }

    const nextLevel = LEVEL_ORDER[currentIndex + 1];
    const expectedFlag = LEVELS_CONFIG[state.currentLevel].flag;

    if (inputFlag !== expectedFlag) {
        elements.flagMessage.textContent = 'Flag incorrecta. Revisa la que has obtenido al terminar el nivel.';
        elements.flagMessage.className = 'flag-msg error';
        elements.flagMessage.classList.remove('hide');
        return;
    }

    if (!state.unlockedLevels.includes(nextLevel)) {
        state.unlockedLevels.push(nextLevel);
    }

    saveProgress();
    elements.flagMessage.textContent = `Nivel ${LEVELS_CONFIG[nextLevel].name} desbloqueado correctamente.`;
    elements.flagMessage.className = 'flag-msg success';
    elements.flagMessage.classList.remove('hide');

    window.setTimeout(() => {
        hideFlagModal();
        clearTerminal();
        initializeLevel(nextLevel);
        addToTerminalOutput(`Bienvenido al nivel ${LEVELS_CONFIG[nextLevel].name}.`);
    }, 1100);
}

function showCommandsList() {
    let content = '<div class="command-list-grid">';

    LEVEL_ORDER.forEach((level) => {
        if (!state.unlockedLevels.includes(level)) {
            return;
        }

        const completedSet = new Set(state.completedCommands[level]);
        const items = commandData[level]
            .map((command, index) => `
                <div class="command-list-item">
                    <span><strong>${command.command}</strong> · ${command.task}</span>
                    <span class="${completedSet.has(index) ? 'status-ok' : 'status-pending'}">${completedSet.has(index) ? 'Completado' : 'Pendiente'}</span>
                </div>
            `)
            .join('');

        content += `
            <article class="command-list-card">
                <h4>Nivel ${LEVELS_CONFIG[level].name}</h4>
                ${items}
            </article>
        `;
    });

    content += '</div>';
    elements.commandListContent.innerHTML = content;
    elements.commandsListModal.classList.remove('hide');
}

function hideCommandsList() {
    elements.commandsListModal.classList.add('hide');
    elements.terminalInput.focus();
}

function hideInstructions() {
    elements.instructionsModal.classList.add('hide');
}

function saveProgress() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(getProgressSnapshot()));
}

function loadProgress() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) {
            initializeDefaultProgress();
            return;
        }

        const progress = JSON.parse(saved);
        state.currentLevel = progress.currentLevel || 'basic';
        state.completedCommands = normalizeCompleted(progress.completedCommands);
        state.unlockedLevels = normalizeUnlocked(progress.unlockedLevels);
        state.earnedFlags = Array.isArray(progress.earnedFlags) ? progress.earnedFlags : [];

        LEVELS_CONFIG.basic.flag = progress.levelFlags?.basic || generateFlag();
        LEVELS_CONFIG.intermediate.flag = progress.levelFlags?.intermediate || generateFlag();
        LEVELS_CONFIG.advanced.flag = progress.levelFlags?.advanced || generateFlag();
    } catch (error) {
        console.error('Error cargando progreso:', error);
        initializeDefaultProgress();
    }
}

function normalizeCompleted(completed) {
    return {
        basic: Array.isArray(completed?.basic) ? completed.basic : [],
        intermediate: Array.isArray(completed?.intermediate) ? completed.intermediate : [],
        advanced: Array.isArray(completed?.advanced) ? completed.advanced : []
    };
}

function normalizeUnlocked(unlocked) {
    const base = Array.isArray(unlocked) && unlocked.length ? unlocked : ['basic'];
    return base.includes('basic') ? base : ['basic', ...base];
}

function initializeDefaultProgress() {
    state.currentLevel = 'basic';
    state.currentCommandIndex = 0;
    state.completedCommands = {
        basic: [],
        intermediate: [],
        advanced: []
    };
    state.unlockedLevels = ['basic'];
    state.earnedFlags = [];

    LEVELS_CONFIG.basic.flag = LEVELS_CONFIG.basic.flag || generateFlag();
    LEVELS_CONFIG.intermediate.flag = LEVELS_CONFIG.intermediate.flag || generateFlag();
    LEVELS_CONFIG.advanced.flag = LEVELS_CONFIG.advanced.flag || generateFlag();

    saveProgress();
}

function showResetModal() {
    elements.resetModal.classList.remove('hide');
    elements.resetMessage.classList.add('hide');
}

function hideResetModal() {
    elements.resetModal.classList.add('hide');
}

function confirmReset() {
    localStorage.removeItem(STORAGE_KEY);

    state.currentLevel = 'basic';
    state.currentCommandIndex = 0;
    state.completedCommands = {
        basic: [],
        intermediate: [],
        advanced: []
    };
    state.unlockedLevels = ['basic'];
    state.earnedFlags = [];

    LEVELS_CONFIG.basic.flag = generateFlag();
    LEVELS_CONFIG.intermediate.flag = generateFlag();
    LEVELS_CONFIG.advanced.flag = generateFlag();

    saveProgress();

    elements.resetMessage.textContent = 'Progreso reiniciado correctamente.';
    elements.resetMessage.className = 'flag-msg success';
    elements.resetMessage.classList.remove('hide');

    window.setTimeout(() => {
        hideResetModal();
        clearTerminal();
        updateLevelSelector();
        initializeLevel('basic');
    }, 900);
}

function resetPromptForLevel(level) {
    const prompts = {
        basic: 'usuario@linux:~$',
        intermediate: 'usuario@linux:~$',
        advanced: 'usuario@linux:~$'
    };

    elements.prompt.textContent = prompts[level] || 'usuario@linux:~$';
}
