// Pruebas de los ejercicios y del progreso guardado. Solo necesitan Node 18 o superior:
//
//   node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
require('../commands-data.js');
require('../progress.js');

const { LEVEL_ORDER, commandData, checkAnswer } = globalThis.LinuxAcademyData;
const { normalizeProgress, parseBackup } = globalThis.LinuxAcademyProgress;

const find = (level, name) => commandData[level].find((command) => command.command === name);
const accepts = (level, name, input) => checkAnswer(find(level, name), input).correct;
const allIndexes = (level) => commandData[level].map((_, index) => index);

test('cada ejercicio está completo y acepta la solución de su propia pista', () => {
    LEVEL_ORDER.forEach((level) => commandData[level].forEach((command) => {
        ['command', 'title', 'description', 'task', 'hint'].forEach((key) => assert.ok(command[key], `${command.command}: ${key}`));
        assert.equal(typeof command.output, 'string');
        const [, solution] = command.hint.match(/^Escribe '(.+)' y presiona Enter/);
        assert.ok(checkAnswer(command, solution).correct, `${level}: ${solution}`);
    }));
});

test('acepta otras formas correctas de escribir lo mismo', () => {
    const answers = {
        basic: [
            ['ls', 'ls -la'], ['echo', "echo 'Hola Mundo'"], ['echo', 'echo Hola Mundo'], ['ps', 'ps aux'], ['ps', 'ps -aux'],
            ['du', 'du -sh documentos/']
        ],
        intermediate: [
            ['chmod', 'chmod u+x script.sh'], ['chmod', 'chmod 755 script.sh'], ['grep', 'grep error log.txt'],
            ['grep', 'grep -i "error" log.txt'], ['find', "find . -type f -name '*.txt'"], ['tar', 'tar cvf backup.tar documentos/'],
            ['head', 'head log.txt'], ['tail', 'tail -5 log.txt'], ['kill', 'kill -9 1234'], ['alias', 'alias ll="ls -la"'],
            ['xargs', 'xargs rm < archivos_a_borrar.txt'], ['systemctl', 'sudo systemctl status nginx.service']
        ],
        advanced: [
            ['ss', 'ss -lntu'], ['ip', 'ip addr show'], ['nc', 'nc -lvnp 8080'], ['nc', 'nc -l 8080'],
            ['journalctl', 'journalctl --since "today" -u nginx'], ['su', 'su -'], ['mkfs', 'sudo mkfs -t ext4 /dev/sdb1'],
            ['dmesg', 'sudo dmesg']
        ]
    };
    Object.entries(answers).forEach(([level, list]) => list.forEach(([name, input]) => {
        assert.ok(accepts(level, name, input), input);
    }));
});

test('rechaza lo que no funcionaría en Linux', () => {
    [
        ['intermediate', 'chmod', 'chmod x script.sh'],
        ['intermediate', 'find', 'find . -name *.txt'],
        ['intermediate', 'alias', "alias ll = 'ls -la'"],
        ['intermediate', 'grep', 'grep "error log.txt'],
        ['basic', 'echo', 'echo "Hola Mundo'],
        ['basic', 'cd', 'sudo cd documentos'],
        ['advanced', 'nc', 'nc 8080'],
        ['advanced', 'ss', 'ss -t']
    ].forEach(([level, name, input]) => assert.equal(accepts(level, name, input), false, input));
});

test('avisa cuando solo falta sudo', () => {
    assert.deepEqual(checkAnswer(find('advanced', 'useradd'), 'useradd -m nuevousuario'), { correct: false, needsSudo: true });
    assert.deepEqual(checkAnswer(find('basic', 'ls'), 'lss'), { correct: false, needsSudo: false });
});

test('la salida de pwd corresponde a la carpeta en la que está el alumno', () => {
    const [cd, pwd] = [find('basic', 'cd'), find('basic', 'pwd')];
    assert.equal(cd.promptAfter, pwd.prompt);
    assert.equal(pwd.output, '/home/usuario/documentos');
});

test('recupera un progreso válido', () => {
    const progress = {
        currentLevel: 'intermediate',
        completedCommands: { basic: allIndexes('basic'), intermediate: [1, 0], advanced: [] },
        unlockedLevels: ['basic', 'intermediate'],
        levelFlags: { basic: 'FLAG_aB3dE' }
    };
    const result = normalizeProgress(progress);
    assert.equal(result.currentLevel, 'intermediate');
    assert.deepEqual(result.completedCommands.intermediate, [0, 1]);
    assert.deepEqual(result.earnedFlags, ['FLAG_aB3dE']);
    // Lo mismo desde un archivo, también con el formato firmado de la 2.0.
    assert.deepEqual(parseBackup(JSON.stringify(progress)), result);
    assert.deepEqual(parseBackup(JSON.stringify({ payload: progress, signature: 'xxxx' })), result);
});

test('corrige un progreso dañado en lugar de romperse', () => {
    const result = normalizeProgress({
        currentLevel: 'inventado',
        completedCommands: { basic: [0, 0, -1, 999, '2', null], intermediate: 'no' },
        unlockedLevels: ['advanced', 'intermediate'],
        levelFlags: { basic: '<img src=x>' }
    });
    assert.deepEqual(result, {
        currentLevel: 'basic',
        completedCommands: { basic: [0], intermediate: [], advanced: [] },
        unlockedLevels: ['basic'],
        earnedFlags: [],
        levelFlags: {}
    });
    assert.deepEqual(normalizeProgress(null).unlockedLevels, ['basic']);
});

test('rechaza archivos que no son una copia de progreso', () => {
    assert.throws(() => parseBackup('hola'), /JSON/);
    assert.throws(() => parseBackup('{"otro": 1}'), /copia de progreso/);
    assert.throws(() => parseBackup('null'), /copia de progreso/);
});
